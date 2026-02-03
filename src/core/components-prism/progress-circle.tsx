import React, { useEffect, useReducer, useState, ReactNode } from "react";
import { View, StyleSheet, LayoutChangeEvent, DimensionValue } from "react-native";
import Svg, { Circle, Linecap, Linejoin } from "react-native-svg";
import Animated, {
    useAnimatedProps,
    useSharedValue,
    withTiming,
} from "react-native-reanimated";

type STATE = {
    radius: number;
    circleLineLength: number;
    offsetValue: number;
    strokeLineOffset: number;
}

type ACTION = {
    type: string,
    value: number
}

type PROPS = {
    value: number,
    minValue: number,
    maxValue: number,
    strokeWidth?: number,
    height: DimensionValue,
    width: DimensionValue,
    lineColor?: string,
    lineFillColor?: string,
    enableAnimation?: boolean,
    animationDelay?: number,
    strokeShape?: Linecap,
    showWhiteSpace?: boolean,
    showBackground?: boolean,
    children: ReactNode
}

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const initialState: STATE = {
    radius: 0,
    circleLineLength: 0,
    offsetValue: 0,
    strokeLineOffset: 0,
};

const RADIUS = "radius";
const CIRCLE_LINE_LENGTH = "circle_line_length";
const OFFSET_VALUE = "offset_value";
const STROKE_LINE_OFFSET = "stroke_line_offset";

/* default white space is calculated taking radius = 181, 
strokeWidth = 5 and rotation to be subtracted 4degs. */
const DEFAULT_WHITE_SPACE_PERIMETER = 25.27;

const reducer = (state: STATE, action: ACTION): STATE | void => {
    switch (action.type) {
        case RADIUS:
            return {
                radius: action.value,
                circleLineLength: state.circleLineLength,
                offsetValue: state.offsetValue,
                strokeLineOffset: state.strokeLineOffset,
            };
        case CIRCLE_LINE_LENGTH:
            return {
                radius: state.radius,
                circleLineLength: action.value,
                offsetValue: state.offsetValue,
                strokeLineOffset: state.strokeLineOffset,
            };
        case OFFSET_VALUE:
            return {
                radius: state.radius,
                circleLineLength: state.circleLineLength,
                offsetValue: action.value,
                strokeLineOffset: state.strokeLineOffset,
            };
        case STROKE_LINE_OFFSET:
            return {
                radius: state.radius,
                circleLineLength: state.circleLineLength,
                offsetValue: state.offsetValue,
                strokeLineOffset: action.value,
            };
    }
};

const convertToPercentageValue = (value: number, min: number, max: number): number => {
    return (value * 100) / (max - min) / 100;
};

const changeRotationDeg = (radius: number, strokeWidth: number) => {
    let backgroundCircleRotationInDeg = -90;
    const incrementValue = (getWhiteSpace(strokeWidth) * 180) / (2 * Math.PI * radius);

    return backgroundCircleRotationInDeg - incrementValue;
}

const getWhiteSpace = (currentStrokeWidth: number) => {
    return DEFAULT_WHITE_SPACE_PERIMETER + 2 * currentStrokeWidth;
}

const ProgressCircle = ({
    value = 0,
    minValue,
    maxValue,
    strokeWidth = 5,
    height,
    width,
    lineColor = "#E8DEF8",
    lineFillColor = "#65558F",
    enableAnimation = true,
    animationDelay = 1000,
    strokeShape = 'round',
    showWhiteSpace = false,
    showBackground = true,
    children = <></>
}: PROPS) => {
    const [state, dispatch] = useReducer<STATE, any>(reducer as any, initialState);
    const [coordinates, setCoordinates] = useState({ x: 0, y: 0 });

    const handleLayout = (event: LayoutChangeEvent) => {
        const { x, width, height } = event.nativeEvent.layout;
        const diameter = height < width ? height : width;

        dispatch({
            type: RADIUS,
            value: x - 20 + diameter / 2,
        });
        setCoordinates({ x: width / 2, y: height / 2 });
    };

    const valueProgress = useSharedValue(0);
    const valueAnimatedProps = useAnimatedProps(() => ({
        strokeDashoffset: valueProgress.value,
    }));

    const lineProgress = useSharedValue(0);
    const lineAnimatedProps = useAnimatedProps(() => ({
        strokeDashoffset: lineProgress.value,
    }));

    useEffect(() => {
        if (state.radius > 0) {
            valueProgress.value = withTiming(2 * Math.PI * state.radius, {duration: 0});
            dispatch({
                type: CIRCLE_LINE_LENGTH,
                value: 2 * Math.PI * state.radius,
            });
        }
    }, [state.radius]);

    useEffect(() => {
        if(enableAnimation) {
            return;
        }
        const offsetValue =
            value > maxValue
                ? 0
                : state.circleLineLength -
                convertToPercentageValue(value, minValue, maxValue) * state.circleLineLength;

        const strokeLineOffset =
            value === 0 ? 0 : (state.circleLineLength - offsetValue + getWhiteSpace(strokeWidth)) * -1;

        if (offsetValue !== state.offsetValue) {
            dispatch({
                type: OFFSET_VALUE,
                value: offsetValue,
            });
        }

        if (strokeLineOffset !== state.strokeLineOffset && showWhiteSpace) {
            dispatch({
                type: STROKE_LINE_OFFSET,
                value: strokeLineOffset,
            });
        }
    }, [value, state.circleLineLength]);

    useEffect(() => {
        if(!enableAnimation) {
            return;
        }
        if (state.circleLineLength && state.circleLineLength > 0) {
            const offsetValue =
                value > maxValue
                    ? 0
                    : state.circleLineLength -
                    convertToPercentageValue(value, minValue, maxValue) * state.circleLineLength;

            const strokeLineOffset =
                value === 0 ? 0 : (state.circleLineLength - offsetValue + getWhiteSpace(strokeWidth)) * -1;

            valueProgress.value = withTiming(offsetValue, { duration: animationDelay });
            lineProgress.value = showWhiteSpace ? withTiming(strokeLineOffset, { duration: animationDelay }) : 0;
        }
    }, [value, state.circleLineLength]);

    return (
        <View
            style={[
                styles.container,
                height ? { height } : {},
                width ? { width } : {},
            ]}
            onLayout={handleLayout}
        >
            {showBackground && <Svg
                style={[
                    styles.backgroundCircle,
                    { transform: [{
                        rotate: `${changeRotationDeg(state.radius, strokeWidth)}deg`
                    }] }
                ]}
            >
                <AnimatedCircle
                    cx={coordinates.x}
                    cy={coordinates.y}
                    r={state.radius}
                    stroke={lineColor}
                    strokeWidth={strokeWidth}
                    fillOpacity={0}
                    strokeLinecap={strokeShape}
                    strokeDasharray={state.circleLineLength}
                    {... enableAnimation ? {
                        animatedProps: lineAnimatedProps
                    } : {
                        strokeDashoffset: state.strokeLineOffset}
                    }
                />
            </Svg>}
            <Svg
                style={[
                    styles.dataCircle,
                ]}
            >
                <AnimatedCircle
                    cx={coordinates.x}
                    cy={coordinates.y}
                    r={state.radius}
                    stroke={lineFillColor}
                    strokeWidth={strokeWidth}
                    fillOpacity={0}
                    strokeLinecap={strokeShape}
                    strokeDasharray={state.circleLineLength}
                    {... enableAnimation ? {
                        animatedProps: valueAnimatedProps
                    } : {
                        strokeDashoffset: state.offsetValue}
                    }
                />
            </Svg>
            {children}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
    },
    backgroundCircle: {
        transform: [{rotate: '-94deg'}],
        position: "absolute",
    },
    dataCircle: {
        transform: [{ rotate: "-90deg" }],
        position: "absolute",
    },
});

export default ProgressCircle;
