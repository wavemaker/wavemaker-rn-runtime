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
export const PRISM_FILLED_CLASS = `${PRISM_CLASS}-filled`;
export const PRISM_OUTLINED_CLASS = `${PRISM_CLASS}-outlined`;

BASE_THEME.registerStyle((themeVariables, addStyle) => {
  addStyle(PRISM_CLASS, '', {
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingTop: 6,
      width: 210,
      height: 56,
      justifyContent: 'center',
      borderWidth: 0,
      borderStyle: 'solid',
      borderColor: themeVariables.inputBorderColor,
      backgroundColor: themeVariables.pageContentBgColor,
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
      paddingTop: 12
    },
   
    floatingLabel: { 
      zIndex: 3,
      left: 6,
      top: 18,
      color:'#49454F'
    },
    activeFloatingLabel: { zIndex: 3, left: 12 , top: 4},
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
    supportingText: {
      color: 'red'
    }
  } as any as WmTextPrismStyles);

 
  addStyle('app-text-prism-filled', '', {
    container: {
      borderWidth: 0.5,
      borderBottomWidth: 1,
      borderTopLeftRadius: 8,
      borderTopRightRadius: 8,
      backgroundColor: '#E6E0E9',
      borderBottomStyle:'solid',
      borderBottomColor: 'black',
    },
    focused: {
      borderBottomWidth: 3
    },
    activeFloatingLabel: {
      left: 44,
      top: 16,
      color: themeVariables.activeFloatingLabelColor
     
    },
    invalid: {
      borderBottomWidth: 2,
      borderBottomColor: themeVariables.inputInvalidBorderColor,
    },
  } as any);

  addStyle(PRISM_OUTLINED_CLASS, '', {
    container: {
      borderWidth: 1,
      borderColor: themeVariables.inputBorderColor,
      backgroundColor: themeVariables.inputBackgroundColor,
      borderRadius: 8
    },
    focused: {
      borderWidth: 3,
      borderColor: themeVariables.primaryColor,
    },
    activeFloatingLabel: {
      left: 12,
      top: 4,
      color: themeVariables.activeFloatingLabelColor,
      backgroundColor: themeVariables.inputBackgroundColor,
      paddingHorizontal: 4,
    },
    invalid: {
      borderWidth: 3,
      borderColor: themeVariables.inputInvalidBorderColor,
    },
    trailingIcon: {
      // borderWidth: 1,
      // borderColor: themeVariables.inputBorderColor,
      // borderRadius: 18,
    },
  } as any);
});