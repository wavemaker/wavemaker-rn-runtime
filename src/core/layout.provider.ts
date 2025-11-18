import React, { useContext } from 'react';
import { ViewStyle } from 'react-native';

export type LayoutDirection = 'row' | 'column' | 'row-reverse' | 'column-reverse' | undefined;;

export interface LayoutContextType {
  direction?: LayoutDirection;
}

const LayoutContext = React.createContext<LayoutContextType>({});

export const LayoutProvider = LayoutContext.Provider;
export const LayoutConsumer = LayoutContext.Consumer;

// Utility method for horizontal fill style (always full width)
export const getHorizontalFillStyle = (direction?: LayoutDirection): ViewStyle => {
  if (direction === 'column') {
    return { alignSelf: 'stretch' };
  } else if (direction === 'row') {
    return { flexGrow: 1};
  }
  return {};  // Fallback if no context
};