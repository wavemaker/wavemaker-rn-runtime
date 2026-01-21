import '@wavemaker/app-rn-runtime/components/input/text/text.styles';

import BASE_THEME, { AllStyle } from '@wavemaker/app-rn-runtime/styles/theme';
import { BaseStyles } from '@wavemaker/app-rn-runtime/core/base.component';

export type WmTextPrismStyles = BaseStyles & {
  container: AllStyle;
  input: AllStyle;
  leadingIcon: AllStyle;
  trailingIcon: AllStyle;
};

export const DEFAULT_CLASS = 'app-text';
export const PRISM_CLASS = `${DEFAULT_CLASS}-prism`;

BASE_THEME.registerStyle((themeVariables, addStyle) => {
  addStyle(PRISM_CLASS, '', {
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderStyle: 'solid',
      borderColor: themeVariables.inputBorderColor,
      backgroundColor: themeVariables.inputBackgroundColor,
      borderRadius: 6,
      minHeight: 56,
      paddingLeft: 16,
      paddingRight: 16,
    },
   
    input: {
      flex: 1,
      borderWidth: 0,
      backgroundColor: 'transparent',
      paddingLeft: 0,
      paddingRight: 36,
    },
   
    floatingLabel: { 
      zIndex: 3,
      left: 40,
      top: 18
    },
    activeFloatingLabel: { zIndex: 3 },
    leadingIcon: {
      width: 24,
      marginRight: 12,
      alignItems: 'center',
      justifyContent: 'center',
    },
    trailingIcon: {
      marginLeft: -40,
      padding: 0,
      width: 36,
      alignItems: 'center',
      alignSelf: 'center',
      justifyContent: 'center',
      backgroundColor: 'transparent',
    },
  } as any as WmTextPrismStyles);
});