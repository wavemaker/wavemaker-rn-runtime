import React from 'react';
import { View } from 'react-native';
import { BaseComponent, BaseComponentState } from '@wavemaker/app-rn-runtime/core/base.component';

import WmListSectionHeaderTemplateProps from './list-section-header-template.props';
import { DEFAULT_CLASS, WmListSectionHeaderTemplateStyles } from './list-section-header-template.styles';

export class WmListSectionHeaderTemplateState extends BaseComponentState<WmListSectionHeaderTemplateProps> {}

export default class WmListSectionHeaderTemplate extends BaseComponent<WmListSectionHeaderTemplateProps, WmListSectionHeaderTemplateState, WmListSectionHeaderTemplateStyles> {

  constructor(props: WmListSectionHeaderTemplateProps) {
    super(props, DEFAULT_CLASS, new WmListSectionHeaderTemplateProps(), new WmListSectionHeaderTemplateState());
  }

  renderWidget(props: WmListSectionHeaderTemplateProps) {
    return (
      <View style={this.styles.root}>
        {this._background}
        {props.children}
      </View>
    );
  }
}

