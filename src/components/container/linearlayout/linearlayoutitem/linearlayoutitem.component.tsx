import React from 'react';
import { View, Platform } from 'react-native';
import { isNil } from 'lodash-es';
import { BaseComponent, BaseComponentState } from '@wavemaker/app-rn-runtime/core/base.component';
import { Gesture, GestureDetector, GestureType } from 'react-native-gesture-handler';

import WmLinearlayout from '../linearlayout.component';
import WmLinearlayoutitemProps from './linearlayoutitem.props';
import { DEFAULT_CLASS, WmLinearlayoutitemStyles } from './linearlayoutitem.styles';

export class WmLinearlayoutitemState extends BaseComponentState<WmLinearlayoutitemProps> {}

export default class WmLinearlayoutitem extends BaseComponent<WmLinearlayoutitemProps, WmLinearlayoutitemState, WmLinearlayoutitemStyles> {

  private swipeGesture: GestureType;
  constructor(props: WmLinearlayoutitemProps) {
    super(props, DEFAULT_CLASS, new WmLinearlayoutitemProps());
    //linear layout item swipe up/down gesture logic
    this.swipeGesture = Gesture.Pan()
      .runOnJS(true)
      .activeOffsetY([-8, 8])    // Only activates on vertical movement
      .failOffsetX([-30, 30])    // Blocks horizontal swipes
      .onEnd((event) => {
        // If we're here, it's definitely a vertical swipe
        if (event.translationY < 0) {
          this.invokeEventCallback('onSwipeup', [null, this]);
        } else {
          this.invokeEventCallback('onSwipedown', [null, this]);
        }
      });
  }

  

  renderWidget(props: WmLinearlayoutitemProps) {
    const direction = (this.parent as WmLinearlayout).state.props.direction;

     const content = (
      <View 
      style={{
        ...this.styles.root,
        flexGrow: props.flexgrow,
        flexShrink: isNil(props.flexshrink) ? Platform.OS == "web" ? props.flexgrow : 0 : props.flexshrink,
        flexBasis:  (props.flexgrow && (direction === 'row' || direction === 'row-reverse') ? 0 : 'auto')   
      } as any}
      onLayout={(event) => this.handleLayout(event)}
    >{this._background}{props.children}</View>); 
    

    //Conditionally wrap with GestureDetector
    if (props.enableswipe) {
      return (
        <GestureDetector gesture={this.swipeGesture}>
          {content}
        </GestureDetector>
      );
    }
    
    return content;
  }
}