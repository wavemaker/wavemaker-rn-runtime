import React from 'react';
import { View, Text, LayoutChangeEvent } from 'react-native';
import { BaseComponent, BaseComponentState } from '@wavemaker/app-rn-runtime/core/base.component';

import WmMessageProps from './message.props';
import { DEFAULT_CLASS, WmMessageStyles } from './message.styles';
import WmIcon from '../icon/icon.component';
import WmButton from '../button/button.component';
import { Animatedview } from '@wavemaker/app-rn-runtime/components/basic/animatedview.component';
import { AccessibilityWidgetType, getAccessibilityProps } from '@wavemaker/app-rn-runtime/core/accessibility';

export class WmMessageState extends BaseComponentState<WmMessageProps> {}

const MESSAGE_ICONS = {
  'success': 'wm-sl-l sl-check',
  'warning': 'wm-sl-l sl-alarm-bell',
  'error': 'fa fa-times-circle',
  'info': 'wi wi-info',
  'loading': 'fa fa-spinner fa-spin'
};

const DEFAULT_TITLE = {
  'success': 'Success',
  'warning': 'Warning',
  'error': 'Error',
  'info': 'Info',
  'loading': 'Processing'
} as any;

export default class WmMessage extends BaseComponent<WmMessageProps, WmMessageState, WmMessageStyles> {

  constructor(props: WmMessageProps) {
    super(props, DEFAULT_CLASS, new WmMessageProps());
  }

  showMessage() {
    this.updateState({
      props: {
        show: true
      }
    } as WmMessageState);
  }

  hideMessage() {
    this.updateState({
      props: {
        show: false
      }
    } as WmMessageState);
  }

  close = () => {
    this.updateState({props: {
      show : false
    }}, () => this.invokeEventCallback('onClose', [null, this]));
  }

  getMessageVariantType() {
    const variant = this.props.variant || ''; 
    switch (true) {
      case variant.includes('error'):
        return 'error';
      case variant.includes('info'):
        return 'info';
      case variant.includes('loading'):
        return 'loading';
      case variant.includes('warning'):
        return 'warning';
      default:
        return 'success';
    }
  }

  renderWidget(props: WmMessageProps) {
    const styles = this.theme.mergeStyle(this.theme.getStyle(`${props.type}-${props.variant}-message`), this.styles);
    return (
    <Animatedview 
      entryanimation={props.animation} 
      delay={props.animationdelay} 
      style={styles.root}
      onLayout={(event: LayoutChangeEvent) => this.handleLayout(event)}
      accessibilityProps={{...getAccessibilityProps(AccessibilityWidgetType.MESSAGE, props)}}
    >
      {this._background}
      <WmIcon
        id={this.getTestId('icon')}
        iconclass={props.type && MESSAGE_ICONS[this.getMessageVariantType() || props.type]}
        styles={styles.icon}
        accessible={false}></WmIcon>
      <View style={styles.message}>
        <Text {...this.getTestPropsForLabel('title')} style={styles.title} importantForAccessibility='no'>{props.title || DEFAULT_TITLE[this.getMessageVariantType() || props.type || '']}</Text>
        <Text {...this.getTestPropsForLabel('caption')} style={styles.text} importantForAccessibility='no'>{props.caption}</Text>
      </View>
      {props.hideclose ? null : (
        <WmButton
          id={this.getTestId('close')}
          iconclass={props.closeiconclass || "wi wi-close"}
          styles={styles.closeBtn}
          onTap={this.close}
          accessibilitylabel='close'
          accessibilityrole='button'></WmButton>
      )}
    </Animatedview>);
  }
}
