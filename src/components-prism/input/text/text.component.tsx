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
    const variant =
      this.state?.props?.style ||
      this.props?.style ||
      'filled';
    const variantClass = `${PRISM_CLASS}-${variant}`;
    return [base, PRISM_CLASS, variantClass].filter(Boolean).join(' ');
  }


  private leadingIconClick() {
    this.invokeEventCallback('onLeadingiconclick', [this.proxy]);
  }
   private trailingIconClick() {
    this.invokeEventCallback('onTrailingiconclick', [this.proxy]);
  }

  renderWidget(props: WmTextProps) {
    const value = this.state.textValue?.toString() || '';
    const isEditable = !(props.disabled || props.readonly);
    const leadingIcon = props.leadingiconclass;
    const trailingIcon = props.trailingiconclass;
    const showLeadingIcon = props.showleadingicon && !!leadingIcon;
    const showTrailingIcon = props.showtrailingicon && !!trailingIcon;
    const variant = props.style || 'filled';
    const variantStyle = this.theme.getStyle(`${PRISM_CLASS}-${variant}`);
    const wrapperStyle = [
      this.styles.container,
      variantStyle?.container,
      this.state.isValid ? null : (variantStyle?.invalid || this.styles.invalid),
      this.state.isInputFocused ? (variantStyle?.focused || this.styles.focused) : null,
    ];

    const inputStyle = [this.styles?.input,this.styles.text];

    const resolvedContainerBg =StyleSheet.flatten(wrapperStyle)?.backgroundColor || this.styles?.container?.backgroundColor;
  
    const notchBgColor = resolvedContainerBg && resolvedContainerBg !== 'transparent' ? resolvedContainerBg : undefined;
    const shouldFloat = !!(value || this.state.isInputFocused);
    const flattenedInputStyle = StyleSheet.flatten(inputStyle);
    const containerPaddingLeft = (this.styles?.container?.paddingLeft ?? 0) as number;
    const leadingWidth = showLeadingIcon ? ((this.styles?.leadingIcon?.width ?? 0) as number) : 0;
    const leadingGap = showLeadingIcon ? ((this.styles?.leadingIcon?.marginRight ?? 0) as number) : 0;
    const inputPaddingLeft = (flattenedInputStyle?.paddingLeft ?? 10) as number;

    const labelLeft = containerPaddingLeft + leadingWidth + leadingGap + inputPaddingLeft;

    const floatingLabelStyle = {
      ...(this.styles.floatingLabel),
      left: labelLeft,
      ...(variant === 'outlined'
        ? {
            top: shouldFloat ? 8 : ((this.styles.floatingLabel?.top)),
            ...(shouldFloat && notchBgColor ? { backgroundColor: notchBgColor } : {}),
            ...(shouldFloat ? { paddingHorizontal: 4 } : {}),
          }
        : { paddingHorizontal: 4 }),
    };

    const baseActiveFloatingLabelStyle = (variantStyle?.activeFloatingLabel || this.styles.activeFloatingLabel) as any;
    const activeFloatingLabelStyle = StyleSheet.flatten([
      baseActiveFloatingLabelStyle,
      variant === 'filled' && !showLeadingIcon ? { left: 10 } : null,
    ]);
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
              iconsize={12}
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
          floatingLabel={props.labeltext ?? props.floatinglabel}
          floatingLabelStyle={floatingLabelStyle}
          activeFloatingLabelStyle={activeFloatingLabelStyle}
          placeholderTextColor={this.styles.placeholderText?.color}
          isInputFocused={ this.state.isInputFocused }
          style={inputStyle}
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
                iconsize={12}
                accessible={false}
              />
            </View>
          </Pressable>
        ) : null}
      </View>
       <Text style={this.styles. supportingText}>{props.supportingtext}</Text>
     </View>  
    );
  }
}
