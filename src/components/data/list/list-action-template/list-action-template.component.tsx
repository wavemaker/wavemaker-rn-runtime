import React from 'react';
import { View } from 'react-native';
import { BaseComponent, BaseComponentState } from '@wavemaker/app-rn-runtime/core/base.component';

import WmListActionTemplateProps from './list-action-template.props';
import { DEFAULT_CLASS, WmListActionTemplateStyles } from './list-action-template.styles';
import WmList from '../list.component';

export class WmListActionTemplateState extends BaseComponentState<WmListActionTemplateProps> { }

export default class WmListActionTemplate extends BaseComponent<WmListActionTemplateProps, WmListActionTemplateState, WmListActionTemplateStyles> {

  constructor(props: WmListActionTemplateProps) {
    super(props, DEFAULT_CLASS, new WmListActionTemplateProps(), new WmListActionTemplateState());
  }

  getTemplate() {
    return (
      <View style={this.styles.root}>{this._background}
        {this.props.children}
      </View>);
  }

  componentDidMount(): void {
    this.updateTemplateRegistration(true);
  }

  componentWillUnmount(): void {
    this.updateTemplateRegistration(false);
  }

  private updateTemplateRegistration(register: boolean): void {
    const list = this.parent as WmList;
    const index = this.state.props.itemIndex;
    const position = this.state.props.position;
    if (typeof index !== 'number' || !position) return;
    const templateMap = position === 'left'
      ? list.leftActionTemplate
      : list.rightActionTemplate;
    register ? templateMap.set(index, this) : templateMap.delete(index);
  }

  renderWidget(props: WmListActionTemplateProps) {
    return null;
  }
}
