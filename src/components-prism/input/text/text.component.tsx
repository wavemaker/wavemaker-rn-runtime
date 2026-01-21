import React from 'react';
import { Platform, Pressable, StyleSheet, View ,Text} from 'react-native';

import WmTextProps from './text.props';
import { WMTextInput } from '@wavemaker/app-rn-runtime/core/components/textinput.component';
import CoreWmText, { WmTextState as CoreWmTextState } from '@wavemaker/app-rn-runtime/components/input/text/text.component';
import { isNull } from 'lodash';
import { AccessibilityWidgetType, getAccessibilityProps } from '@wavemaker/app-rn-runtime/core/accessibility'; 
import WmIcon from '@wavemaker/app-rn-runtime/components/basic/icon/icon.component';
import ThemeVariables from '@wavemaker/app-rn-runtime/styles/theme.variables';
import { DEFAULT_CLASS, PRISM_CLASS } from './text.styles';

export class WmTextState extends CoreWmTextState {
}

export default class WmText extends (CoreWmText as any) {
 
  constructor(props: WmTextProps,  defaultClass: string = DEFAULT_CLASS, defaultProps: WmTextProps = new WmTextProps(), defaultState: WmTextState = new WmTextState()) {
      super(props, defaultClass, defaultProps, defaultState);
    }

  public getStyleClassName(): string | undefined {
    const base = super.getStyleClassName?.();
    return [base, PRISM_CLASS].filter(Boolean).join(' ');
  }


  private leadingIconClick() {
    this.invokeEventCallback('onLeadingiconclick', [this.proxy]);
  }
   private trailingIconClick() {
    this.invokeEventCallback('onTrailingiconclick', [this.proxy]);
  }

  renderWidget(props: WmTextProps) {
    const foundationStyle = this.theme.getStyle('app-input');
    const value = this.state.textValue?.toString() || '';
    const isEditable = !(props.disabled || props.readonly);
    const leadingIcon = props.leadingiconclass;
    const trailingIcon = props.trailingiconclass;
    const showLeadingIcon = !!leadingIcon;
    const showTrailingIcon = !!trailingIcon;
    const variant =  props.style || 'filled';
    // const variant = 'outlined';

    const mergedContainerStyle = this.theme.mergeStyle(this.styles.container, foundationStyle?.root);
    const wrapperStyle = [
      mergedContainerStyle,
      this.state.isValid ? {} : this.theme.mergeStyle(this.styles.invalid, foundationStyle?.invalid),
      this.state.isInputFocused ? this.theme.mergeStyle(this.styles.focused, foundationStyle?.focused) : {},
      this.state.props.disabled ? this.theme.mergeStyle(foundationStyle?.disabled) : {},
    ];

    const inputStyle = [
      (this.styles as any).input,
      this.theme.mergeStyle(this.styles.text, foundationStyle?.text),
    ];

    const pageBgColor = ThemeVariables.INSTANCE.pageContentBgColor;
    const resolvedContainerBg =
      (StyleSheet.flatten(wrapperStyle as any) as any)?.backgroundColor ||
      (mergedContainerStyle as any)?.backgroundColor ||
      (this.styles as any)?.container?.backgroundColor ||
      (foundationStyle as any)?.root?.backgroundColor;
  
    const notchBgColor = resolvedContainerBg && resolvedContainerBg !== 'transparent' ? resolvedContainerBg : pageBgColor;
    const shouldFloat = !!(value || this.state.isInputFocused);
    const floatingLabelStyle = {
      ...(this.styles.floatingLabel as any),
      ...(showLeadingIcon
        ? { left: (((this.styles.floatingLabel as any)?.left ?? 0)) } 
        : {}),
      ...(variant === 'outlined'
        ? {
            top: shouldFloat ? 8 : (((this.styles.floatingLabel as any)?.top)),
            ...(shouldFloat && notchBgColor ? { backgroundColor: notchBgColor } : {}),
            ...(shouldFloat ? { paddingHorizontal: 4 } : {}),
          }
        : { paddingHorizontal: 4 }),
    };
    return (
      <View>
      <View style={wrapperStyle}>
        {showLeadingIcon ? (
          <Pressable
            onPress={this.leadingIconClick.bind(this)}
            disabled={props.disabled || props.readonly}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
          <View style={this.styles.leadingIcon} pointerEvents="none">
            <WmIcon
              iconclass={leadingIcon}
              iconsize={20}
              accessible={false}
              styles={{
                root: { color: this.styles?.text?.color || '#666666' },
              }}
            />
          </View>
          </Pressable>
        ) : null}

        <WMTextInput
          {...this.getTestPropsForInput()}
          {...getAccessibilityProps(AccessibilityWidgetType.TEXT, props)}
          ref={(ref: any) => {this.widgetRef = ref;
            // @ts-ignore
          if (ref && !isNull(ref.selectionStart) && !isNull(ref.selectionEnd)) {
            // @ts-ignore
            ref.selectionStart = ref.selectionEnd = this.cursor;
          }}}
          value={value}
          floatingLabel={props.floatinglabel}
          floatingLabelStyle={floatingLabelStyle}
          activeFloatingLabelStyle={this.styles.activeFloatingLabel}
          placeholderTextColor={this.styles.placeholderText?.color as any}
          isInputFocused={ this.state.isInputFocused }
          style={inputStyle as any}
          keyboardType={this.state.keyboardType}
          autoComplete={props.autocomplete === "true" ? "username" : props.autocomplete === "false" ? "off" : props.autocomplete}
          autoFocus={props.autofocus}
          editable={isEditable}
          secureTextEntry={props.type === 'password' && !props.maskchar ? true : false}
          displayformat={props.displayformat}
          background={this._background}
          maskchar={props.maskchar}
          maxLength={props.maxchars}
          placeholder={props.placeholder}
          onBlur={this.onBlur.bind(this)}
          onFocus={this.onFocus.bind(this)}
          onKeyPress={this.onKeyPress.bind(this)}
          onChangeText={this.onChangeText.bind(this)}
          onChange={this.invokeChange.bind(this)}
          allowContentSelection={this.styles.text.userSelect === 'text'}
          autoCapitalize={props.autocapitalize}
          handleLayout={this.handleLayout}
        />

        {showTrailingIcon ? (
          <Pressable
            style={this.styles.trailingIcon}
            onPress={this.trailingIconClick.bind(this)}
          >
            <View pointerEvents="none">
              <WmIcon
                iconclass={trailingIcon}
                iconsize={20}
                accessible={false}
              />
            </View>
          </Pressable>
        ) : null}
      </View>
       <Text>{props.supportingtext}</Text>
     </View>  
    );
  }
}
