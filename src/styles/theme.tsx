import { cloneDeep, isNil, forEach, flatten, isArray, isEmpty, isObject, isString, get, reverse, isNumber } from 'lodash';
import React from 'react';
import { camelCase } from 'lodash-es';
import { TextStyle, ViewStyle, ImageStyle, ImageBackground, Dimensions, Platform } from 'react-native';
import { deepCopy, isWebPreviewMode } from '@wavemaker/app-rn-runtime/core/utils';
import EventNotifier from '@wavemaker/app-rn-runtime/core/event-notifier';
import ViewPort, {EVENTS as ViewPortEvents} from '@wavemaker/app-rn-runtime/core/viewport';
import MediaQueryList from './MediaQueryList';
import ThemeVariables from './theme.variables';
import ColorMix from './color-mix';
import { getErrorMessage, getStyleReference, isValidStyleProp } from './style-prop.validator';
import injector from '@wavemaker/app-rn-runtime/core/injector';
import AppConfig from '@wavemaker/app-rn-runtime/core/AppConfig';
import { isNativeStyle} from '@wavemaker/app-rn-runtime/core/utils';
export const DEFAULT_CLASS = 'DEFAULT_CLASS';

declare const matchMedia: any, window: any;

if (typeof window !== "undefined") {
    // @ts-ignore: does not properly extend MediaQueryList
    window.matchMedia = (query: string) => new MediaQueryList(query);
}

export const DEVICE_BREAK_POINTS: {[key: string]: string} = {
    'MIN_EXTRA_SMALL_DEVICE' : '0px',
    'MAX_EXTRA_SMALL_DEVICE' : '767px',
    'MIN_SMALL_DEVICE' : '768px',
    'MAX_SMALL_DEVICE' : '991px',
    'MIN_MEDIUM_DEVICE' : '992px',
    'MAX_MEDIUM_DEVICE' : '1199px',
    'MIN_LARGE_DEVICE' : '1200px',
    'MAX_LARGE_DEVICE' : '1000000px',
};

export const DEVICE_BREAK_POINTS_NATIVE_MOBILE: {[key: string]: string} = {
    'MIN_EXTRA_SMALL_DEVICE': '0px',      // 0-479px (phones portrait)
    'MAX_EXTRA_SMALL_DEVICE': '479px',
    'MIN_SMALL_DEVICE': '480px',          // 480-767px (phones landscape, small tablets portrait)
    'MAX_SMALL_DEVICE': '767px',
    'MIN_MEDIUM_DEVICE': '768px',         // 768-1023px (tablets portrait, small laptops)
    'MAX_MEDIUM_DEVICE': '1023px',
    'MIN_LARGE_DEVICE': '1024px',         // 1024px+ (tablets landscape, desktops)
    'MAX_LARGE_DEVICE': '1000000px',
};

export const getBreakPointValue = (name: string) => {
    if(Platform.OS === 'web') {
        return DEVICE_BREAK_POINTS[name];
    }

    return DEVICE_BREAK_POINTS_NATIVE_MOBILE[name];
}


export type styleGeneratorFn<T extends NamedStyles<any>> = (
    themeVariables: ThemeVariables,
    addStyle: (name: string, extend: string, style: T) => void) => void

export enum ThemeEvent {
    CHANGE ='change'
};

export class Theme {
    public static BASE = new Theme(null as any, 'default');

    static {
        ViewPort.subscribe(ViewPortEvents.SIZE_CHANGE, () => {
            Theme.BASE.reset();
        });
    }


    private eventNotifer = new EventNotifier();

    private children: Theme[] = [];

    private styles: any = {};

    private cache: any = {};

    private traceEnabled = false;

    private revertLayoutToExpo50: Boolean;

    private styleGenerators: styleGeneratorFn<any>[] = [];

    private constructor(private parent:Theme, public readonly name: string) {
        this.revertLayoutToExpo50 = this.getAppConfig()?.revertLayoutToExpo50 || false;
        if (parent) {
            this.traceEnabled = parent.traceEnabled;
        } else {
            this.traceEnabled = isWebPreviewMode();
        }
    }

    private getAppConfig() {
        return injector.get<AppConfig>('APP_CONFIG');
    }

    public enableTrace(flag: boolean, resetCache: boolean = true) {
        this.traceEnabled = flag;
        if (resetCache && resetCache !== 'false' as any){ 
            this.reset(); 
        }
        this.children.forEach(t => t.enableTrace(flag, resetCache));
    }

    public subscribe(event: ThemeEvent, fn: Function) {
        return this.eventNotifer.subscribe(event, fn);
    }

    public notify(event: ThemeEvent): void {
        this.eventNotifer.notify(event, []);
        this.children.forEach(t => t.notify(event));
    }

    private replaceVariables(val: any, baseTokens: any, classNames: any, inheritedTokens: Record<string, any> = {}) {
        if(isString(val)) {
            (val.match(/_*var\([^\)]*\)/g) || []).forEach((s) => {
                const content = s.substring(4, s.length - 1);
                let [variableName, fallback] = content.split(",").map(str => str.trim());
                let resolvedValue;
                let variants: any = (ThemeVariables.INSTANCE as any).variants;
                if (variants && typeof classNames === 'string') {
                    const classList = classNames.split(/\s+/);
                    for (const cls of classList) {
                        if (variants[cls] && variants[cls][variableName]) {
                            resolvedValue = variants[cls][variableName];
                            break;
                        }
                    }
                }
                if (!resolvedValue) {
                    resolvedValue = inheritedTokens[variableName] ?? inheritedTokens[`--${variableName}`] ?? baseTokens[variableName]
                      ?? (ThemeVariables.INSTANCE as any)[variableName]
                      ?? (ThemeVariables.INSTANCE as any)[variableName.substring(2)]
                      ?? (ThemeVariables.INSTANCE as any)[camelCase(variableName.substring(2))]
                      ?? fallback;
                }
                val = val.replace(s, resolvedValue);
                if (isNumber(resolvedValue)
                    && val.trim() === (resolvedValue + '')) {
                    val = resolvedValue;
                } else {
                val = this.replaceVariables(val, baseTokens, classNames, inheritedTokens);
                }
            });
        }
        if(isString(val) && val.match(/^-?\d+(\.\d+)?$/)) {
            return parseFloat(val);
        }
        return val;
    }

    clearCache() {
        this.cache = {};
        this.children.forEach((t) => t.clearCache());
    }

    registerStyle<T extends NamedStyles<any>>(fn: styleGeneratorFn<T>) {
        this.styleGenerators.push(fn);
        fn(ThemeVariables.INSTANCE, this.addStyle.bind(this));
    }

    handleMediaQueryStyles(styles: NamedStyles<any> ){
        const mediaQueries: string[] = [];
        Object.keys(styles).forEach((item: string) => {
            if(/@media/.test(item) && matchMedia(item.replace('@media ', '')).matches) {
                mediaQueries.push(item);
            }
        })

        if(mediaQueries.length === 0) {
            return styles;
        }

        mediaQueries.forEach((mediaQueryCondition: string) => {
            const mediaQueryStyles = styles[mediaQueryCondition];
            Object.keys(mediaQueryStyles).forEach((item: string) => {
                styles[item] = (mediaQueryStyles as any)[item];
            }) 
        })
        return styles;
    }

    checkStyleProperties(name: string, value : any) {
        if (isObject(value)) {
            Object.keys(value).map((k) => this.checkStyleProperties(k, (value as any)[k]));
        } else if(name && !(isString(value) && value.startsWith('calc(')) && !isValidStyleProp(name, value)) {
            console.log(
                `%cInvalid Style property in ${this.name}: ${getErrorMessage(name, value)}`,
                'background-color: #FF0000;font-weight: bold; color: #fff'
            );
            console.log(`Refer: ${getStyleReference(name)}`);
        }
    }

    private addStyle<T extends NamedStyles<any>>(name: string, extend: string, style: T) {
        this.styles[name] = deepCopy(this.getStyle(extend), this.styles[name], style);
    }

    private addTrace(styleName: string, mergedChildstyle: any, childStyle: any, parentStyle?: any) {
        if (!this.traceEnabled) {
            return;
        }
        let addTrace = !isEmpty(childStyle);
        forEach(mergedChildstyle, (v: any, k: string) => {
            if (v && !isString(v) && !isArray(v) && isObject(v)) {
                addTrace = false;

                if (!isNativeStyle(k, 'property')) {
                    this.addTrace(styleName + '.' + k, v, childStyle && childStyle[k], parentStyle && parentStyle[k])
                }
            }
        });
        if (addTrace) {
            mergedChildstyle['__trace'] = [
                {
                    name: styleName,
                    value: childStyle
                },
                ...(parentStyle?.__trace|| [])
            ];
        } else {
            mergedChildstyle['__trace'] = [...(parentStyle?.__trace|| [])];
        }
    }

    private flatten(style: any, prefix = "", result = {} as any) {
        let collect = !isEmpty(style);
        forEach(style, (v: any, k: string) => {
            if (v && !isString(v) && !isArray(v) && isObject(v)) {
                collect = false;
                this.flatten(v, (prefix ?  prefix + '.' : '') + k, result)
            }
        });
        if (collect) {
            result[prefix] = style;
        }
        return result;
    }

    extractTopLevelVariables(style: Record<string, any>): Record<string, any> {
        const vars: Record<string, any> = {};
        for (const key in style) {
            if (key.startsWith('--')) {
                vars[key] = style[key];
            }
        }
        return vars;
    }

    mergeStyle(...styles: any) {
        const style = deepCopy(...styles);
        if (this.traceEnabled) {
            const flattenStyles = this.flatten(style);
            Object.keys(flattenStyles).forEach(k => {
                const s = flattenStyles[k];
                if (!isNativeStyle(k, 'path')) {
                    s['__trace'] = flatten(reverse(styles.map((v: any) => {
                        const cs = get(v, k);
                        if (cs && cs.__trace) {
                            return [...cs.__trace];
                        }
                        return [];
                    }).filter((t: any) => t.length > 0)));
                }
            });
        }
        const baseTokens = this.extractTopLevelVariables(style)
        const classnames = Array.isArray(styles)
            ? styles.filter(isString).join(' ')
            : Object.values(styles).filter(isString).join(' ');

        return this.cleanseStyleProperties(style, baseTokens, classnames)
    }

    cleanseStyleProperties(style: any, baseTokens: any, classnames: any, inheritedTokens: Record<string, any> = {}) {
        if (!(style && isObject(style)) || isString(style) || isArray(style)) {
            return style;
        }
        style = style as any;
        if (isObject(style) && !isArray(style)) {
            const resolveStyle = (v: any, inheritedTokens: Record<string, any> = {}) => {
                v = this.replaceVariables(v, baseTokens, classnames, inheritedTokens);
                if (isString(v) && v.startsWith("color-mix(")) {
                    v = ColorMix.valueOf(v);
                }
                return v;
            };

           const classNames = Object.keys(style);
           const resolvedTokens = {...inheritedTokens};
           // For inline token in obj
           classNames.forEach(k => {
                if (k.startsWith('--')) {
                    let v = resolveStyle((style as any)[k], resolvedTokens);
                    resolvedTokens[k] = v;
                    const variableName = k.substring(2);
                    (ThemeVariables.INSTANCE as any)[variableName] = v;
                    (ThemeVariables.INSTANCE as any)[camelCase(variableName)] = v;
                }
            });

           // For edge case when prop is before inline token
           classNames.forEach(k => {
                if (!k.startsWith('--')) {
                    if (isObject((style as any)[k]) && !isArray((style as any)[k])) {
                        this.cleanseStyleProperties((style as any)[k], baseTokens, classnames, resolvedTokens);
                    } else {
                        (style as any)[k] = resolveStyle((style as any)[k], resolvedTokens);
                    }
                }
            });
        }
        if (!isNil(style['shadowRadius'])) {
            if (style['shadowRadius'] <= 0) {
                style['shadowColor'] = 'transparent';
            } else if (isNil(style['elevation'])) {
                style['elevation'] = 2;
            }
        }
        if (!isNil(style['margin'])) {
            style['marginLeft'] = style['marginLeft'] ?? style['margin'];
            style['marginRight'] = style['marginRight'] ?? style['margin'];
            style['marginTop'] = style['marginTop'] ?? style['margin'];
            style['marginBottom'] = style['marginBottom'] ?? style['margin'];
            delete style['margin'];
        }
        if (!isNil(style['padding'])) {
            style['paddingLeft'] = style['paddingLeft'] ?? style['padding'];
            style['paddingRight'] = style['paddingRight'] ?? style['padding'];
            style['paddingTop'] = style['paddingTop'] ?? style['padding'];
            style['paddingBottom'] = style['paddingBottom'] ?? style['padding'];
            delete style['padding'];
        }
        if (this.revertLayoutToExpo50 && !isNil(style['flexDirection']) && style['flexDirection'] === 'row-reverse') {
            if (!isNil(style['paddingLeft']) || !isNil(style['paddingRight'])) {
                if (!isNil(style['paddingLeft']) && !isNil(style['paddingRight'])) {
                  [style['paddingLeft'], style['paddingRight']] = [style['paddingRight'], style['paddingLeft']];
                } else {
                  const [paddingLeft, paddingRight] = [style['paddingLeft'], style['paddingRight']];
                  if (paddingLeft !== undefined) {
                    style['paddingRight'] = paddingLeft;
                    delete style['paddingLeft'];
                  }
                  if (paddingRight !== undefined) {
                    style['paddingLeft'] = paddingRight;
                    delete style['paddingRight'];
                  }
                }
              }

              if (!isNil(style['marginLeft']) || !isNil(style['marginRight'])) {
                if (!isNil(style['marginLeft']) && !isNil(style['marginRight'])) {
                  [style['marginLeft'], style['marginRight']] = [style['marginRight'], style['marginLeft']];
                } else {
                  const [marginLeft, marginRight] = [style['marginLeft'], style['marginRight']];
                  if (marginLeft !== undefined) {
                    style['marginRight'] = marginLeft;
                    delete style['marginLeft'];
                  }
                  if (marginRight !== undefined) {
                    style['marginLeft'] = marginRight;
                    delete style['marginRight'];
                  }
                }
              }
        }
        if (!isNil(style['color']) && style['color'] === 'transparent') {
            style['color'] = 'rgba(255, 255, 255, 0)'
        }
        if (!isNil(style['color']) && style['color'] === 'transparent') {
            style['color'] = 'rgba(255, 255, 255, 0)'
        }
        let screenWidth = Dimensions.get('window').width;
        let screenHeight = Dimensions.get('window').height;
        Object.keys(style).forEach((k, i) => {
            let stylePropertyValue = style[k]
            if(typeof stylePropertyValue === 'string' && stylePropertyValue.endsWith('vw')) {
                stylePropertyValue = stylePropertyValue.replace('vw','')
                style[k] = Number(stylePropertyValue)/100 * screenWidth
            }
            if((typeof stylePropertyValue === 'string' && stylePropertyValue.endsWith('vh'))) {
                stylePropertyValue = stylePropertyValue.replace('vh','')
                style[k] = Number(stylePropertyValue)/100 * screenHeight
            }
        })
        return style;
    }

    getStyle(name: string) {
        let style = this.cache[name];
        if (style) {
            return style;
        }
        if (!name) {
            return {};
        }
        if (name.indexOf(' ') > 0) {
            style = this.mergeStyle(...(name.split(' ').map(c => this.getStyle(c))));
        } else {
            const parentStyle = this.parent && this.parent.getStyle(name);
            const mediaQuery = (this.styles[name] || {})['@media'];
            let clonedStyle: Record<string, any> = { root: {} }
            if (!mediaQuery || matchMedia(mediaQuery).matches) {
                clonedStyle = cloneDeep(this.styles[name]) || {} ;
                clonedStyle['root'] = clonedStyle['root'] || {};
                const extraTextStyles = (this.getTextStyle(clonedStyle) || {}) as any ;
                clonedStyle['text'] = Object.assign({}, extraTextStyles, clonedStyle['text'] || {});
                Object.keys(clonedStyle).forEach((k) => {
                    const isValObject = isObject(clonedStyle[k]);
                    if (!extraTextStyles[k] && (!isValObject || (k === 'shadowOffset'))) {
                      clonedStyle['root'][k] = clonedStyle['root'][k] || clonedStyle[k]
                    }
                  });
            }
            if (this !== Theme.BASE && isWebPreviewMode()) {
                this.checkStyleProperties('', clonedStyle);
            }
            style = deepCopy(parentStyle, clonedStyle);
            this.addTrace(`@${this.name}:${name}`, style, clonedStyle, parentStyle);
        }
        this.cache[name] = style;
        return style;
    }

    $new(name = "", styles = {} as NamedStyles<any>) {
        const newTheme = new Theme(this, name);
        newTheme.reset(styles);
        this.children.push(newTheme);
        return newTheme;
    }

    destroy() {
        const i = this.parent.children.indexOf(this);
        if (i >= 0) {
            this.parent.children.splice(i, 1);
        }
    }

    getTextStyle(s: any) {
        if (!s) {
            return {};
        }
        const textStyle = {
            color: s.color,
            fontFamily: s.fontFamily,
            fontSize: s.fontSize,
            fontStyle: s.fontStyle,
            fontWeight: s.fontWeight,
            includeFontPadding: s.includeFontPadding,
            fontVariant: s.fontVariant,
            letterSpacing: s.letterSpacing,
            lineHeight: s.lineHeight,
            textAlign: s.textAlign,
            textAlignVertical: s.textAlignVertical,
            textDecorationColor: s.textDecorationColor,
            textDecorationStyle: s.textDecorationStyle,
            textShadowColor: s.textShadowColor,
            textShadowOffset: s.textShadowOffset,
            textShadowRadius: s.textShadowRadius,
            textTransform: s.textTransform,
            verticalAlign: s.verticalAlign,
            writingDirection: s.writingDirection,
            userSelect: s.userSelect,
        } as TextStyle;
        Object.keys(textStyle).forEach((k)=> {
            if(!(textStyle as any)[k]){
                delete (textStyle as any)[k];
            }
        })
           return textStyle;
    }

    reset(styles?: NamedStyles<any>) {
        this.styles = {};
        this.clearCache();
        if (styles) {
            const filteredStyles = this.handleMediaQueryStyles(styles);

             this.registerStyle((themeVariables, addStyle) => {
                Object.keys(filteredStyles).forEach(k => {
                    addStyle(k, '', filteredStyles[k] as any);
                });
            });
        } else {
            this.styleGenerators.forEach(fn =>
                fn(ThemeVariables.INSTANCE, this.addStyle.bind(this)));
        }
        this.notify(ThemeEvent.CHANGE);
    }
}
export default Theme.BASE;
export type NamedStyles<T> = { [P in keyof T]: AllStyle | NamedStyles<T>};
export type BackgroundImageStyle = {
    backgroundImage: string,
    backgroundPosition: string,
    backgroundRepeat: string,
    backgroundSize: string | number
};

export type AllStyle = (ViewStyle & TextStyle & ImageStyle & {userSelect?: 'none'| 'text'} & {rippleColor?: string});

const ThemeContext = React.createContext<Theme>(null as any);

export const ThemeProvider = ThemeContext.Provider;
export const ThemeConsumer = ThemeContext.Consumer;
/**
 * Common styles
 */
 Theme.BASE.registerStyle((themeVariables, addStyle) => {
    const addColStyles = (device: string, minWidth: string) => {
        for(let i = 1; i <= 12; i++) {
            addStyle(`col-${device}-${i}`, '', {
                "@media": `(min-width: ${minWidth})`,
                root: {
                    width: (100 * i / 12) + '%'
                }
            } as any)
        }
    };
    addColStyles('xs', getBreakPointValue('MIN_EXTRA_SMALL_DEVICE'));
    addColStyles('sm',  getBreakPointValue('MIN_SMALL_DEVICE'));
    addColStyles('md',  getBreakPointValue('MIN_MEDIUM_DEVICE'));
    addColStyles('lg',  getBreakPointValue('MIN_LARGE_DEVICE'));

    addStyle('d-none', '', {
        root: {
            display: 'none'
        }
    } as any);
    addStyle('d-flex', '', {
        root: {
            display: 'flex'
        }
    } as any);

    const addDisplayStyles = (device: string, minWidth: string, maxWidth: string) => {
        addStyle(`d-${device}-none`, '', {
            "@media": `(min-width: ${minWidth}) and (max-width: ${maxWidth})`,
            root: {
                display: 'none'
            }
        } as any);
        addStyle(`d-${device}-flex`, '', {
            "@media": `(min-width: ${minWidth}) and (max-width: ${maxWidth})`,
            root: {
                display: 'flex'
            }
        } as any);
    };
    addDisplayStyles('all',
        getBreakPointValue('MIN_EXTRA_SMALL_DEVICE'),
        getBreakPointValue('MAX_LARGE_DEVICE'));
    addDisplayStyles('xs',
        getBreakPointValue('MIN_EXTRA_SMALL_DEVICE'),
        getBreakPointValue('MAX_EXTRA_SMALL_DEVICE'));
    addDisplayStyles('sm',
        getBreakPointValue('MIN_SMALL_DEVICE'),
        getBreakPointValue('MAX_SMALL_DEVICE'));
    addDisplayStyles('md',
        getBreakPointValue('MIN_MEDIUM_DEVICE'),
        getBreakPointValue('MAX_MEDIUM_DEVICE'));
    addDisplayStyles('lg',
        getBreakPointValue('MIN_LARGE_DEVICE'),
        getBreakPointValue('MAX_LARGE_DEVICE'));

    const addElevationClasses = () => {
        for(let i = 1; i <= 10; i++) {
            addStyle(`elevate${i}`, '', {
                root : {
                    boxShadow: `${i}px ${i}px ${i}px rgba(0, 0, 0, 0.27)`,
                    zIndex: 1
                }
            });
        }
    };
    addElevationClasses();
    addStyle('hidden', '', {
        root: {
            width: 0,
            height: 0,
            transform: [{ scale: 0 }],
            overflow: 'hidden'
        }
    });
    addStyle('bg-danger', '', { root: { backgroundColor: themeVariables.dangerColor }});
    addStyle('bg-info', '', { root: { backgroundColor: themeVariables.infoColor }});
    addStyle('bg-primary', '', { root: { backgroundColor: themeVariables.primaryColor }});
    addStyle('bg-success', '', { root: { backgroundColor: themeVariables.successColor }});
    addStyle('bg-warning', '', { root: { backgroundColor: themeVariables.warningColor }});

    addStyle('border-danger', '', { root: { borderColor: themeVariables.dangerColor }});
    addStyle('border-info', '', { root: { borderColor: themeVariables.infoColor }});
    addStyle('border-primary', '', { root: { borderColor: themeVariables.primaryColor }});
    addStyle('border-success', '', { root: { borderColor: themeVariables.successColor }});
    addStyle('border-warning', '', { root: { borderColor: themeVariables.warningColor }});

    addStyle('hide-context-menu', '', { text: { userSelect: 'none' }});
    addStyle('hide-context-menu-input', '', { text: { userSelect: 'none' }});
});
