import React from 'react';
import { DimensionValue, LayoutChangeEvent, Text, View } from 'react-native';
import { BaseComponent, BaseComponentState } from '@wavemaker/app-rn-runtime/core/base.component';
import { Tappable } from '@wavemaker/app-rn-runtime/core/tappable.component';
import { Badge } from 'react-native-paper';

import WmButtonProps from './button.props';
import { DEFAULT_CLASS, WmButtonStyles } from './button.styles';
import WmIcon from '@wavemaker/app-rn-runtime/components/basic/icon/icon.component';
import { Animatedview } from '@wavemaker/app-rn-runtime/components/basic/animatedview.component';
import { createSkeleton } from '../skeleton/skeleton.component';
import { AccessibilityWidgetType, getAccessibilityProps } from '@wavemaker/app-rn-runtime/core/accessibility';

export class WmButtonState extends BaseComponentState<WmButtonProps> {
  contentWidth?: number;
}

export default class WmButton extends BaseComponent<WmButtonProps, WmButtonState, WmButtonStyles> {

  constructor(props: WmButtonProps) {
    super(props, DEFAULT_CLASS, new WmButtonProps());
  }

  private prepareIcon({
    iconclass,
    iconurl,
    hint,
    name,
    iconsize,
    iconheight,
    iconmargin,
    iconwidth,
  }: any) {
    return iconclass || iconurl
      ? (<WmIcon
          id={this.getTestId('icon')}
          hint={hint}
          styles={this.styles.icon}
          name={`${name}_icon`}
          iconclass={iconclass}
          iconsize={iconsize}
          iconurl={iconurl}
          iconheight={iconheight}
          iconmargin={iconmargin}
          iconwidth={iconwidth}
          accessible={false}
        />): null;
  }

  private prepareBadge(props: any) {
    //@ts-ignore
    return (<Badge style={this.styles.badge} {...this.getTestProps('badge')}>{props.badgevalue}</Badge>);
  }

  public renderSkeleton(prop: WmButtonProps) {
    let skeletonWidth, skeletonHeight;
    if(this.props.skeletonwidth == "0") {
      skeletonWidth = 0
    } else {
      skeletonWidth = this.props.skeletonwidth || this.styles.root?.width
    }

    if(this.props.skeletonheight == "0") {
      skeletonHeight = 0
    } else {
      skeletonHeight = this.props.skeletonheight || this.styles.root?.height;
    }
    
    return createSkeleton(this.theme, this.styles.skeleton, {
      ...this.styles.root,
      width: skeletonWidth as DimensionValue,
      height: skeletonHeight as DimensionValue
    });
  }

  private handleContentLayout = (event: LayoutChangeEvent) => {
    if(this.styles?.root?.flex === 1){
      return;
    }
    const { width } = event.nativeEvent.layout;
    const rootWidth = this.styles.root.width;
    const hasExplicitWidth = rootWidth && 
                            rootWidth !== '100%' && 
                            !(typeof rootWidth === 'string' && rootWidth.includes('%'));
    
    if (!hasExplicitWidth && width > 0 && this.state.contentWidth !== width) {
      const paddingLeft = this.styles.root.paddingLeft || 0;
      const paddingRight = this.styles.root.paddingRight || 0;
      const paddingLeftNum = typeof paddingLeft === 'number' ? paddingLeft : 
                             (typeof paddingLeft === 'string' ? parseFloat(paddingLeft) || 0 : 0);
      const paddingRightNum = typeof paddingRight === 'number' ? paddingRight : 
                              (typeof paddingRight === 'string' ? parseFloat(paddingRight) || 0 : 0);
      const totalWidth = width + paddingLeftNum + paddingRightNum;
      
      if (totalWidth > 0) {
        this.updateState({
          contentWidth: totalWidth
        } as any);
      }
    }
  }

  renderWidget(props: WmButtonProps) {
    const rootStyle = this.styles.root;
    const isFill = rootStyle.flex === 1;
    const hasExplicitWidth =
      rootStyle.width !== undefined && rootStyle.width !== null;

    const preventShrink = !isFill && !hasExplicitWidth;

    const buttonWidth = hasExplicitWidth ? rootStyle.width : 
                       (this.state.contentWidth ? this.state.contentWidth : undefined);
    
    const isPercentageWidth = typeof buttonWidth === 'string' && buttonWidth.includes('%');
    const tappableWidth = buttonWidth 
      ? (isPercentageWidth ? '100%' : buttonWidth)
      : undefined;
    
    
    return (
      <>
      <Animatedview entryanimation={props.animation} delay={props.animationdelay}
        onLayout={(event: LayoutChangeEvent) => this.handleLayout(event)}
        style={[
          rootStyle,
          {
            paddingTop: 0,
            paddingBottom: 0,
            paddingLeft: 0,
            paddingRight: 0,
            overflow: 'hidden',
            flexDirection: 'column',
            flexShrink: preventShrink ? 0 : 1,
            ...(isFill ? { flexGrow: 1 } : {}),
            ...(buttonWidth ? { width: buttonWidth } : {})
          },
          rootStyle.height === '100%' ? { flex: 1 } : {}
        ]}
        >
        {this._background}
        <Tappable
          disableTouchEffect={this.state.props.disabletoucheffect}
          styles={{
            paddingTop: this.styles.root.paddingTop,
            paddingBottom: this.styles.root.paddingBottom,
            paddingLeft: this.styles.root.paddingLeft,
            paddingRight: this.styles.root.paddingRight,
            height: this.styles.root.height ? '100%' : null,
            justifyContent: 'center',
            ...(tappableWidth ? { width: tappableWidth } : {})
          }}
          rippleColor = {this.styles.root.rippleColor}
          target={this}
          {...this.getTestPropsForAction()}
          accessibilityProps={{...getAccessibilityProps(
            AccessibilityWidgetType.BUTTON,
            props
          )}}>
          <View
            onLayout={this.handleContentLayout}
            style={[
              this.styles.content,
              { 
                flexDirection: props.iconposition === 'top' ? 'column' : 'row',
                alignSelf: 'center',
              }
            ]}>
            {props.iconposition === 'top' && this.prepareIcon(props)}
            {props.iconposition === 'left' && this.prepareIcon(props)}
            {props.caption ? (
              <Text
                style={this.styles.text}
                {...this.getTestPropsForLabel('caption')}
                importantForAccessibility={'no'}
              >
                {props.caption}
              </Text>
            ) : null}
            {props.iconposition === 'right' && this.prepareIcon(props)}
          </View>
        </Tappable>
      </Animatedview>
      {props.badgevalue && this.prepareBadge(props)}
      </>
    );
  }
}
