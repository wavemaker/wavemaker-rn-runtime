
import React from "react";
import { View, ViewStyle, Animated, Keyboard, TextInput, findNodeHandle, GestureResponderEvent } from "react-native";
import { Theme, ThemeProvider } from "../styles/theme";

const FixedViewContext = React.createContext<FixedViewContainer>(null as any);

export interface FixedViewProps {
    name?: string;
    style?: ViewStyle,
    show?: boolean;
    theme: Theme;
    usememo?: boolean;
    children?: any;
    animated?: boolean;
}

export class FixedView extends React.Component<FixedViewProps> {
    static defaultProps = {
        show: true, 
        animated: false
    };
    static counter = Date.now();
    container: FixedViewContainer = null as any;
    cachedComponent: React.ReactNode;
    id = FixedView.counter++;

    constructor(props: FixedViewProps) {
        super(props);
    }

    /**
     * 
     * Capture the touch before it reaches child Touchables
     */
    handleStartShouldSetResponderCapture = (event: GestureResponderEvent) => {
        const textInputState = TextInput.State as any;
        const focusedInput = textInputState?.currentlyFocusedInput ? textInputState.currentlyFocusedInput() : null;
        const focusedHandle = focusedInput
            ? findNodeHandle(focusedInput)
            : textInputState?.currentlyFocusedInput
                ? textInputState.currentlyFocusedInput()
                : null;

        if (focusedHandle && event?.nativeEvent?.target === focusedHandle) {
            // Should not dismiss keyboard if the user presses on the same text input that is already focused
            return false;
        }

        Keyboard.dismiss();
        return false; // let the touch reach the child Touchables
    };

    componentWillUnmount() {
        this.container.remove(this);
    }

    render() {
        const WrapperView = this.props.animated ? Animated.View : View
        this.cachedComponent = (this.props.usememo === true && this.cachedComponent ) || (<FixedViewContext.Consumer>
            {(container) => {
                this.container = container;
                if (this.props.show) {
                    container.add(this, (
                        <ThemeProvider value={this.props.theme} key={this.id}>
                            <WrapperView style={[
                                {position: 'absolute'},
                                this.props.style]}
                                testID={`${this.props.name}-fixed-view`}
                                onStartShouldSetResponderCapture={this.handleStartShouldSetResponderCapture}
                            >
                                {this.props.children}
                            </WrapperView>
                        </ThemeProvider>
                    ));
                } else {
                    container.remove(this);
                }
                return <></>;
            }}
        </FixedViewContext.Consumer>);
        return this.cachedComponent;
    }
}

export class FixedViewContainer extends React.Component {
    children: Map<FixedView, React.ReactNode> = new Map();
    id = 0;
    isMounted: boolean = false;

    componentDidMount() {
        this.isMounted = true;
    }

    componentWillUnmount() {
        this.isMounted = false;
    }


    add(c: FixedView, n : React.ReactNode) {
        this.children.set(c, n);
        setTimeout(() =>  this.isMounted && this.setState({id: ++this.id}));
    }

    remove(c: FixedView) {
        this.children.delete(c);
        setTimeout(() => this.isMounted && this.setState({id: ++this.id}));
    }

    render() {
        return (
            <FixedViewContext.Provider value={this}>
                {(this.props as any).children}
                {Array.from(this.children.values())}
            </FixedViewContext.Provider>
        ) ;
    }
};