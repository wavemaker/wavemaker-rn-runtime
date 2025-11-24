import { assign, isUndefined, isNil, isObject, isArray, isString, isEqual } from 'lodash';
import React, { ReactNode } from 'react';
import { AccessibilityInfo, Dimensions, InteractionManager, LayoutChangeEvent, LayoutRectangle, Platform, StyleSheet, TextStyle, View, ViewStyle } from 'react-native';
import { AnimatableProps } from 'react-native-animatable';
import * as Animatable from 'react-native-animatable';
import ThemeVariables from '@wavemaker/app-rn-runtime/styles/theme.variables';
import { CalcExpression } from '@wavemaker/app-rn-runtime/styles/calc';
import { StyleProps, getStyleName } from '@wavemaker/app-rn-runtime/styles/style-props';
import { BackgroundComponent } from '@wavemaker/app-rn-runtime/styles/background.component';
import injector from '@wavemaker/app-rn-runtime/core/injector';
import { ROOT_LOGGER } from '@wavemaker/app-rn-runtime/core/logger';
import { deepCopy, getPosition, setPosition } from '@wavemaker/app-rn-runtime/core/utils';
import BASE_THEME, { NamedStyles, AllStyle, ThemeEvent, Theme } from '../styles/theme';
import EventNotifier from './event-notifier';
import { PropsProvider } from './props.provider';
import { assignIn } from 'lodash-es';
import { HideMode } from './if.component';
import { FixedView } from './fixed-view.component';
import { isScreenReaderEnabled } from './accessibility';
import { Tappable, TappableContext } from './tappable.component';
import { WmComponentNode } from './wm-component-tree';

export const WIDGET_LOGGER = ROOT_LOGGER.extend('widget');

export const ParentContext = React.createContext(null as any);

export class BaseComponentState<T extends BaseProps> {
    public animationId?: number = 0;
    public animatableProps?: AnimatableProps<ViewStyle> = undefined;
    public props = {} as T;
    public hide? = false;
    public highlight? = false;
}

export type BaseStyles = NamedStyles<any> & {
    root: AllStyle,
    text: TextStyle & {userSelect?: 'none'| 'text'}
}

export function defineStyles<T>(styles: T): T {
    return deepCopy({
        text: {
            fontFamily: ThemeVariables.INSTANCE.baseFont,
            userSelect: 'text'
        }
    }, styles);
}

export interface LifecycleListener {
    onComponentChange?: (c: BaseComponent<any, any, any>) => void;
    onComponentInit?: (c: BaseComponent<any, any, any>) => void;
    onComponentDestroy?: (c: BaseComponent<any, any, any>) => void;
}

interface Layout {
    x: number;
    y: number;
    width: number;
    height: number;
    px: number;
    py: number;
}

export class BaseProps extends StyleProps {
    id?: string = null as any;
    name?: string = null as any;
    key?: any = null as any;
    disabled? = false;
    show? = true as Boolean | String | Number;
    styles?: any = null;
    classname?: string = null as any;
    listener?: LifecycleListener = null as any;
    showindevice?: ('xs'|'sm'|'md'|'lg'|'xl'|'xxl')[] = null as any;
    showskeleton?: boolean = undefined;
    deferload?: boolean = false;
    showskeletonchildren?: boolean = true;
    disabletoucheffect?:boolean = false;
    isdefault?: boolean = false;
}

export abstract class BaseComponent<T extends BaseProps, S extends BaseComponentState<T>, L extends BaseStyles> extends React.Component<T, S> {
    private calcStyles: L = null as any;
    public styles: L = null as any;
    public hideMode = HideMode.ADD_TO_DOM;
    private propertyProvider: PropsProvider<T>;
    public proxy: BaseComponent<T, S, L>;
    public _INSTANCE: BaseComponent<T, S, L>;
    public initialized = false;
    public cleanup = [] as Function[];
    public theme = BASE_THEME;
    public updateStateTimeouts= [] as NodeJS.Timeout[];
    public parent: BaseComponent<any, any, any> = null as any;
    public destroyed = false;
    public _showSkeleton = false;
    public isFixed = false;
    public isSticky = false;
    public notifier = new EventNotifier();
    private parentListenerDestroyers = [] as Function[];
    public _background = <></>;
    private styleOverrides = {} as any;
    public loadAsset: (path: string) => number | string = null as any;
    private i18nService = injector.I18nService.get();
    public testIdPrefix = '';
    private _showView = true;
    public closestTappable?: Tappable;   
    public componentNode: WmComponentNode;
    public layout: Layout = {
        x: 0, y:0, width:0, height:0, px:0, py:0
    };
    public insets?: any;
    public baseView: any = View;
    private vw = Dimensions.get('window').width;
    private vh = Dimensions.get('window').height;
    private hasStyleCalcExpression = false;
    private dimensions: {
        vw?: number,
        vh?: number,
        pw?: number,
        ph?: number,
        w?: number,
        h?: number
    } = {} as any;
    protected childComponentStyleKeys: string[] = [];
    private _parentSetupComplete = false;

    constructor(markupProps: T, public defaultClass: string, defaultProps?: T, defaultState?: S) {
        super(markupProps);
        this.state = (defaultState || {} as S);
        this.notifier.name = this.props.name || '';
        this.componentNode = new WmComponentNode({
            instance: this
        });
        this.propertyProvider = new PropsProvider<T>(
            assign({show: true}, defaultProps),
            assign({}, markupProps),
            (name: string, $new: any, $old: any) => {
                WIDGET_LOGGER.debug(() => `${this.props.name || this.constructor.name}: ${name} changed from ${$old} to ${$new}`);
                if (this.initialized) {
                    const styleName = getStyleName(name);
                    if (styleName) {
                        if ($new === undefined) {
                            delete this.styleOverrides[styleName];
                        } else {
                            this.styleOverrides[styleName] = $new;
                        }
                    }
                }
                if (name === 'showskeleton' && this.initialized) {
                    setTimeout(() => this.cleanRefresh(), 100);
                }
                this.onPropertyChange(name, $new, $old);
            });
        //@ts-ignore
        this.state.props =this.propertyProvider.get();
        this._INSTANCE = this;
        //@ts-ignore
        this._showView = !this.props.deferload;
        this.propertyProvider.check();
        //@ts-ignore
        this.proxy = (new Proxy(this, {
            get: (target, prop, receiver): any => {
                const propName = prop.toString();
                if (this.propertyProvider.has(propName)) {
                    //@ts-ignore
                    return this.state.props[propName];
                }
                return Reflect.get(target, prop, receiver);
            },
            set: (target: any, prop, value: any): any => {
                const propName = prop.toString();
                if (this.propertyProvider.has(propName)) {
                    // @ts-ignore
                    const props = {} as any;
                    this.propertyProvider.overrideProp(propName, value);
                    props[propName] = value;
                    this.updateState({
                        props: props
                    } as S);
                    return true;
                } else {
                    return Reflect.set(target, prop, value);
                }
            }
        }));
        this.cleanup.push(() => {
            this.updateStateTimeouts.forEach(v => clearTimeout(v));
        });
        this.cleanup.push(this.theme.subscribe(ThemeEvent.CHANGE, () => {
            this.vw = Dimensions.get('window').width;
            this.vh = Dimensions.get('window').height;
            if (this.reestimateDimensions) {
                this.reestimateDimensions();
            }
            if (this.initialized && !this.destroyed) {
                this.forceUpdate();
            }
        }));
        this.cleanup.push(AccessibilityInfo.addEventListener('screenReaderChanged',
            () => {
              setTimeout(() => {
                if (this.initialized && !this.destroyed) {
                    this.forceUpdate();
                }
              }, 100);
            },
        ).remove);
        this.cleanup.push(() => {
            this.destroyParentListeners();
        });
    }
    
    public reestimateDimensions() {
        const d = {
            vw: this.vw,
            vh: this.vh,
            pw: this.parent?.layout?.width,
            ph: this.parent?.layout?.height,
            w: this.layout?.width,
            h: this.layout?.height
        }
        if (!isEqual(this.dimensions, d)) {
            this.dimensions = d;
            this.notify('layoutChange', []);
            return true;
        }
        return false;
    }

    public subscribe(event: string, fn: Function) {
        return this.notifier.subscribe(event, fn);
    }

    public notify(event: string, args: any[], emitToParent = false) {
        return this.notifier.notify(event, args, emitToParent);
    }

    public get isRTL(){
        return this.i18nService.isRTLLocale();
    }

    public animate(props: AnimatableProps<ViewStyle>) {
        this.setState({
            animationId: Date.now(),
            animatableProps: props
        });
    }

    setProp(propName: string, value: any) {
        this.propertyProvider.set(propName, value);
        this.updateState({props: {}} as S);
    }

    setPropDefault(propName: string, value: any) {
        this.propertyProvider.setDefault(propName, value);
    }
    
    onPropertyChange(name: string, $new: any, $old: any) {        
    }
     
    getDefaultStyles() {
        return this.theme.getStyle(this.defaultClass);
    }

    reset() {

    }

    updateState(newPartialState: S, callback?: ()=>void) {
        if (this.destroyed) {
            return;
        }
        const stateFn = (oldState: S) => {
            const oldProps = oldState.props;
            const newState = this.initialized ? assignIn({}, oldState, newPartialState) : assignIn(oldState, newPartialState);
            if (newPartialState.props) {
                Object.keys(newPartialState.props).forEach((k) => {
                    //@ts-ignore
                    oldProps[k] = newState.props[k];
                });
            newState.props = oldProps;
            }
            return newState;
        };
        const onUpdateState = () => {
            callback && callback();
            this.props.listener?.onComponentChange
                && this.props.listener?.onComponentChange(this);
        }
        if (!this.initialized) {
            this.state = stateFn(this.state);
            onUpdateState();
        } else {
            const timeoutId = setTimeout(() => {
                this.setState(stateFn, onUpdateState);
                this.updateStateTimeouts.splice(this.updateStateTimeouts.indexOf(timeoutId), 1);
            });
            this.updateStateTimeouts.push(timeoutId);
        }
    }

    shouldComponentUpdate(nextProps: T, nextState: S, nextContext: any) {
        if (this.propertyProvider.check(nextProps)) {
            return true;
        }
        for(let key in nextState) {
            if(key !== 'props' && (!(key in this.state) || nextState[key] !== this.state[key])) {
                return true;
            }
        }

        for(let key in this.state) {
            if(key !== 'props' && (!(key in nextState) || this.state[key] !== nextState[key])) {
                return true;
            }
        }
        return false;
    }

    componentDidMount() {
        if (this.parent && !this._parentSetupComplete) {
            this.setupParentSubscriptions();
        }
        if (this.props.listener && this.props.listener.onComponentInit) {
            this.props.listener.onComponentInit(this.proxy);
        }
        this.initialized = true;
    }

    componentWillAttach() {
        if (this.isFixed || this.isSticky) {
            this.setState({hide: false});
        }
    }

    componentWillDetach() {
        if (this.isFixed || this.isSticky) {
            this.setState({hide: true});
        }
    }

    componentWillUnmount() {
        this.destroyed = true;
        if (this.props.listener && this.props.listener.onComponentDestroy) {
            this.props.listener.onComponentDestroy(this.proxy);
        }
        this.cleanup.forEach(f => f && f());
        this.parent?.componentNode?.remove(this.componentNode);
        this.notifier.destroy();
        this.notifier.notify('destroy', []);
    }
    
    componentDidUpdate(prevProps: Readonly<T>, prevState: Readonly<S>, snapshot?: any): void {
        if (this.parent && !this._parentSetupComplete) {
            this.setupParentSubscriptions();
            if (this.initialized && !this.destroyed) {
                this.forceUpdate();
            }
        }
        
        if (this.propertyProvider.check(this.props)) {
            if (this.initialized && !this.destroyed) {
                this.forceUpdate();
            }
        }
    }

    invokeEventCallback(eventName: string, args: any[]) {
        //@ts-ignore
        const callBack: Function = this.props[eventName];
        args = args && args.map(a => (a === this) ? this.proxy : a)
        if (callBack) {
            try {
              const result = callBack.apply(this.proxy, args);
              // After event callback executes, check watchers to detect any property changes
              // This ensures bind expressions that depend on App/Page properties are re-evaluated
              // We need to check parent watchers because bind expressions may be registered on the page's watcher
              // (which is the parent of a partial's watcher)
              const listener = this.props.listener as any;
              let watcher = listener?.watcher;
              // Traverse up the parent chain to check all watchers (page, partial, etc.)
              // This ensures page-level bind expressions are checked when partial scripts change App/Page properties
              while (watcher) {
                watcher.check();
                watcher = watcher.parent;
              }
              return result;
            } catch(e) {
                console.error(e);
            }
        }
    }

    showView() {
        return this.isVisible();
    }

    isVisible() {
        const show = this.state.props.show;
        return show !== false && show !== 'false' && show !== '0' && !isNil(show) && show !== "";
    }

    protected abstract renderWidget(props: T): ReactNode;

    public refresh() {
        this.forceUpdate();
    }

    public cleanRefresh() {
        this.forceUpdate(() => this.notifier.notify('forceUpdate', []));
    }
    
    public renderSkeleton (props: T): ReactNode {
        return null;
    }

    public destroyParentListeners() {
        this.parentListenerDestroyers.map(fn => fn());
    }

    private setupParentSubscriptions() {
        if (!this.parent) {
            return;
        }
        
        this.parent.componentNode.add(this.componentNode);
        this.notifier.setParent(this.parent.notifier);
        this.destroyParentListeners();
        this.parentListenerDestroyers = [
            this.parent.subscribe('forceUpdate', () => {
                if (this.initialized && !this.destroyed) {
                    this.forceUpdate();
                }
            }),
            this.parent.subscribe('layoutChange', () => {
                if (this.reestimateDimensions && this.reestimateDimensions() && this.hasStyleCalcExpression) {
                    if (this.initialized && !this.destroyed) {
                        this.forceUpdate();
                    }
                }
                return false;
            }),
            this.parent.subscribe('destroy', () => {
                this.destroyParentListeners();
            })
        ];
        this._parentSetupComplete = true;
    }

    protected setParent(parent: BaseComponent<any, any, any>) {
        if (parent && this.parent !== parent)  {
            this.parent = parent;
            this.setupParentSubscriptions();
        }
    }

    protected getName() {
        return this.props.name;
    }

    public handleLayout(event: LayoutChangeEvent, ref: React.RefObject<View> | null = null) {
        const key = this?.getName?.();
        if(key){
            const newLayoutPosition = {
                [key as string]: {
                    y: event.nativeEvent.layout.y,
                    x: event.nativeEvent.layout.x
                }
            }
            setPosition(newLayoutPosition);
            const componentRef = ref !== null ? ref : this.baseView 
            // Layout values by measure
            if(componentRef?.measure){
                const updateLayout = ()=>{
                    componentRef.measure((x = 0, y = 0, width = 0, height = 0, px = 0, py = 0) => {
                        this.layout = { x, y, width, height, px, py }
                        if (this.reestimateDimensions && this.reestimateDimensions() && this.hasStyleCalcExpression) {
                            if (this.initialized && !this.destroyed) {
                                this.forceUpdate();
                            }
                        }
                    }); 
                }
                updateLayout();
                InteractionManager.runAfterInteractions(() => {
                    requestAnimationFrame(updateLayout); 
                })
            }
        } else {
            this.layout = event.nativeEvent?.layout as any;
            if (this.reestimateDimensions && this.reestimateDimensions() && this.hasStyleCalcExpression) {
                if (this.initialized && !this.destroyed) {
                    this.forceUpdate();
                }
            }
        }
    }
    
    copyStyles(property: string, from: any, to: any) {
        if (!isUndefined(from[property])) {
        to[property] = from[property];
        }
    }

    renderFixedContainer(props: T) {
        const style = {} as ViewStyle;
        const rootStyle = {
            left: 0,
            top: 0,
            bottom: 0,
            right: 0,
            width: "100%",
            height: "100%"
        } as ViewStyle;
        this.copyStyles('left', this.styles.root, style);
        this.copyStyles('top', this.styles.root, style);
        this.copyStyles('right', this.styles.root, style);
        this.copyStyles('bottom', this.styles.root, style);
        this.copyStyles('width', this.styles.root, style);
        this.copyStyles('height', this.styles.root, style);
        this.styles = this.theme.mergeStyle(this.styles, {root: rootStyle});
        return (<FixedView style={style} theme={this.theme}>{this.addAnimation(this.renderWidget(props))}</FixedView>);
    }

    private addAnimation(n: ReactNode) {
        if (!this.state.animatableProps) {
            return (
                <>
                    {n}
                </>
            )
        }
        return (
            <Animatable.View 
                key={this.state.animationId} 
                {...this.state.animatableProps}
            >
                {n}
            </Animatable.View>);
    }
    
    private setBackground() {
        const bgStyle = this.styles.root as any;
        this._background = (
            <>
            <BackgroundComponent 
                image={bgStyle.backgroundImage}
                position={bgStyle.backgroundPosition}
                size={bgStyle.backgroundSize}
                repeat={bgStyle.backgroundRepeat}
                resizeMode={bgStyle.backgroundResizeMode}
                style={{borderRadius: this.styles.root.borderRadius}}>
            </BackgroundComponent>
            {this.state.highlight ? (<View onTouchStart={() => {
                this.setState({
                    highlight: false
                })
            }} style={[{
                borderWidth: 2,
                overflow: 'hidden',
                backgroundColor: '#FFFF0033', 
                borderColor: 'orange',
                borderStyle: 'dashed',
                zIndex: 1000,
                borderRadius: 0,
            }, StyleSheet.absoluteFill]}></View>) : null}
            </>
        );
        delete (this.styles.root as any)['backgroundImage'];
        delete (this.styles.root as any)['backgroundPosition'];
        delete (this.styles.root as any)['backgroundResizeMode'];
        delete (this.styles.root as any)['backgroundSize'];
        delete (this.styles.root as any)['backgroundRepeat'];
    }

    public getTestId(suffix?: string) {
        let id = this.props.id || this.props.name;
        if (this.testIdPrefix) {
            id = this.testIdPrefix + '_' + id;
        }
        if (suffix) {
            id = id + '_' + suffix;
        }
        return id;
    }

    public getTestProps(suffix?: string) {
        let id = this.getTestId(suffix);
        if (isScreenReaderEnabled()) {
            return {};
        }
        if (Platform.OS === 'android' || Platform.OS === 'web') {
            return {
                accessibilityLabel: id,
                testID: id
            };
        }
        return {
            accessible: false,
            testID: id
        };
    }

    public getStyleClassName() {
        return this.state.props.classname;
    }

    public getTestPropsForInput(suffix?: string) {
        return this.getTestProps(suffix || 'i');
    }

    public getTestPropsForAction(suffix?: string) {
        return this.getTestProps(suffix || 'a');
    }

    public getTestPropsForLabel(suffix?: string) {
        return this.getTestProps(suffix || 'l');
    }

    public getLayoutOfWidget(name: string): {x: number, y: number} | undefined {
        return getPosition(name)
    }

    public getLayout() {
        return this.layout ;
    }

    public scrollToTop(){
        this.notify('scrollToPosition', [{
            x: 0,
            y: 0
        }]);
    }

    public scrollToEnd() {
        this.notify('scrollToEnd', []);
    }

    scrollToPosition(widgetName: string) {
        const positionY = this.getLayoutOfWidget(widgetName)?.y; // Safe access
        this.notify('scrollToPosition', [{
            x: 0,
            y: positionY,
        }]);
    }

    public hideSkeletonInPageContentWhenDisabledInPage = () => {
       const isPageContentWidget = this.defaultClass && this.defaultClass === 'app-page-content'
       const isCurrentParentIsContent = this.parent && this.parent.defaultClass && this.parent.defaultClass === 'app-content'
       const showSkeletonInPageContent = this.parent && this.parent.state?.props?.showskeleton === false
    
       if(isPageContentWidget && isCurrentParentIsContent && showSkeletonInPageContent) {
        return false;
       }
       return undefined;
    }

    private evaluateCalcStyles(styles: any) {
        const result = {} as any;
        Object.keys(styles).forEach(k => {
            const value = styles[k];
            if (isArray(value)) {
                result[k] = value.map((v, i) => {
                    return this.evaluateCalcStyles(v);
                });
            } else if (isObject(value)) {
                result[k] = this.evaluateCalcStyles(value);
            } else if (isString(value) && value.startsWith('calc(')) {
                result[k] = new CalcExpression(value, {
                    vw: this.dimensions.vw || 0,
                    vh: this.dimensions.vh || 0,
                    p: (k === 'height' ? this.dimensions.ph : this.dimensions.pw) || 0,
                }).evaluate();
            } else {
                result[k] = value;
            }
        });
        return result;
    }

    /**
     * Checks if this component needs tappable context
     * Components need tappable if:
     * 1. They have tap event handlers (onTap, onLongtap, onDoubletap)
     * 2. They have interactive props (hyperlink, onSelect, etc.)
     * 3. They are input components (have widgetRef property) that use closestTappable
     * 4. They render Tappable components inside them (which need context for their children)
     */
    private needsTappable(): boolean {
        // // Components that render Tappable inside them need context for their children
        // // Check by component name/class - this is a heuristic but covers common cases
        const componentName = this.constructor.name;
        const tappableComponents = ['WmAnchor', 'WmList', 'WmCard'];
        if (tappableComponents.includes(componentName)) {
            return true;
        }
        // Check if component has tap event handlers
        // Check both this.props (raw React props) and this.state.props (processed props)
        const rawProps = this.props as any;
        const stateProps = this.state?.props as any;
        if (rawProps?.onTap || rawProps?.onLongtap || rawProps?.onDoubletap ||
            stateProps?.onTap || stateProps?.onLongtap || stateProps?.onDoubletap) {
            return true;
        }
        // Check for interactive props that indicate tappable behavior
        // Anchor component uses hyperlink prop
        if (rawProps?.hyperlink || stateProps?.hyperlink) {
            return true;
        }
        // List component uses onSelect (but this might not be in props, it's a method)
        // Check if component is an input component (has widgetRef property)
        // Input components use closestTappable?.triggerTap() in onFocus
        if ('widgetRef' in this) {
            return true;
        }

        return false;
    }
 
    private getDependenciesFromContext(fn: () => ReactNode) {
        const needsTappable = this.needsTappable();
        
        // Build the inner consumer chain
        const innerContent = (
            <ParentContext.Consumer>
                {(parent) => {
                    if (this.parent !== parent) {
                        this.parent = parent;
                        this._parentSetupComplete = false;
                    }
                    this._showSkeleton = this.state.props.showskeleton !== false 
                        && (this.parent?._showSkeleton || this.state.props.showskeleton === true) && this.hideSkeletonInPageContentWhenDisabledInPage() === undefined
                    // Inherit theme from parent if available, otherwise use BASE_THEME
                    // Theme is provided at app level, so parent should have it
                    this.theme = this.parent?.theme || BASE_THEME;
                    // Inherit testIdPrefix from parent if available
                    // TextIdPrefixConsumer is provided at fragment level
                    this.testIdPrefix = this.parent?.testIdPrefix || '';
                    // Inherit loadAsset from parent if available
                    // AssetProvider is provided at app level
                    this.loadAsset = this.parent?.loadAsset || null as any;
                    // Inherit insets from parent if available
                    // SafeAreaInsetsContext is consumed at fragment level
                    this.insets = this.parent?.insets || { top: 0, bottom: 0, left: 0, right: 0 };
                    return (
                        <ParentContext.Provider value={this}>
                            {fn()}
                        </ParentContext.Provider>);
                }}    
            </ParentContext.Consumer>
        );
        
        // Only wrap with TappableContext if needed
        if (needsTappable) {
            return (
                <TappableContext.Consumer>
                    {(tappable) => {
                        // TappableContext may be null if no provider exists (which is normal)
                        // Set to undefined instead of null for consistency
                        this.closestTappable = tappable || undefined;
                        // Return the inner content - this ensures React sees it as stable
                        return innerContent;
                    }}
                </TappableContext.Consumer>
            );
        }
        
        return innerContent;
    }
    
    public render(): ReactNode {
        const props = this.state.props;
        const selectedLocale = this.i18nService.getSelectedLocale();
        return this.getDependenciesFromContext(() => {
            WIDGET_LOGGER.info(() => `${this.props.name || this.constructor.name} is rendering.`);
            this._showView = this._showView || this.showView();
            if (this.state.hide 
                || (!this.isVisible() && this.hideMode === HideMode.DONOT_ADD_TO_DOM)
                || !this._showView) {
                return null;
            }
            this.isFixed = false;
            const classname = this.getStyleClassName();
            this.calcStyles =  this.theme.mergeStyle(
                this.getDefaultStyles(),
                {text: this.theme.getStyle('app-' + selectedLocale)},
                {text: this.theme.getStyle(this.defaultClass + '-' + selectedLocale)},
                props.disabled ? this.theme.getStyle(this.defaultClass + '-disabled') : null,
                this.isRTL ? this.theme.getStyle(this.defaultClass + '-rtl') : null,
                classname && this.theme.getStyle(classname),
                this.isRTL && classname ? this.theme.getStyle(classname + '-rtl') : null,
                props.showindevice && this.theme.getStyle('d-all-none ' + props.showindevice.map(d => `d-${d}-flex`).join(' ')),
                this.props.styles,
                {
                        root: this.styleOverrides,
                        text: this.styleOverrides
                }
            );
             // Merge child component styles from custom classes
             if (classname && this.childComponentStyleKeys.length > 0) {
                const customStyles = this.theme.getStyle(classname);
                this.childComponentStyleKeys.forEach(key => {
                    if (customStyles && this.styles && this.styles[key]) {
                        (this.styles as any)[key] = this.theme.mergeStyle(this.styles[key], customStyles);
                    }
                });
            }
            
            this.hasStyleCalcExpression = false;

            this.styles = this.evaluateCalcStyles(this.calcStyles);
            if (this.styles.root.hasOwnProperty('_background')) {
                delete this.styles.root.backgroundColor;
            }
            if (!this.isVisible()) {
                assign(this.styles, this.theme.getStyle('hidden'))
            }
            let eleToRender = (this._showSkeleton && this.renderSkeleton(props));
            if (eleToRender) {
                return eleToRender;
            }
            this.setBackground();
            this.isFixed = (this.styles.root.position as any) === 'fixed';
            if (this.isFixed) {
                this.styles.root.position  = undefined;
                return this.renderFixedContainer(props);
            }
            return this.addAnimation(this.renderWidget(this.state.props));        
        });
    }
}
