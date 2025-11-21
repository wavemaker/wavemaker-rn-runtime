import React from 'react';
import { BaseComponent, BaseComponentState } from '@wavemaker/app-rn-runtime/core/base.component';

import WmLeftPanelProps from './left-panel.props';
import { DEFAULT_CLASS, WmLeftPanelStyles } from './left-panel.styles';
import { ScrollView } from 'react-native-gesture-handler';
import { FixedViewContainer } from '@wavemaker/app-rn-runtime/core/fixed-view.component';
import injector from '@wavemaker/app-rn-runtime/core/injector';
import AppConfig from '@wavemaker/app-rn-runtime/core/AppConfig';

export class WmLeftPanelState extends BaseComponentState<WmLeftPanelProps> {
  isPartialLoaded = false;
}

export default class WmLeftPanel extends BaseComponent<WmLeftPanelProps, WmLeftPanelState, WmLeftPanelStyles> {
  private appConfig = injector.get<AppConfig>('APP_CONFIG');
  
  constructor(props: WmLeftPanelProps) {
    super(props, DEFAULT_CLASS, new WmLeftPanelProps());
  }

  onPartialLoad() {
    this.invokeEventCallback('onLoad', [null, this]);
  }

  renderContent(props: WmLeftPanelProps) {
    if (props.renderPartial) {
      if (!this.state.isPartialLoaded) {
        setTimeout(() => {
          this.setState({
            isPartialLoaded: true
          } as WmLeftPanelState);
        });
      }
      return props.renderPartial(props, this.onPartialLoad.bind(this));
    }
    return props.children;
  }

  renderWidget(props: WmLeftPanelProps) {
    const paddingTopVal = this.styles.root.paddingTop || this.styles.root.padding;
    const isEdgeToEdgeApp = !!this.appConfig?.edgeToEdgeConfig?.isEdgeToEdgeApp;
    const stylesWithFs = isEdgeToEdgeApp ? {paddingTop: (paddingTopVal || 0) as number + (this.insets?.top || 0) as number} : {}
    return (
      <ScrollView 
        onScroll={(event) => {this.notify('scroll', [event])}}
        scrollEventThrottle={48}
        contentContainerStyle={[this.styles.root, {width: "100%", maxWidth: "100%"},stylesWithFs]}>
        {this._background}
        {this.renderContent(props)}
      </ScrollView>
    );
  }
}
