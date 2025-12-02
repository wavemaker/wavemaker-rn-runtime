import BASE_THEME, { AllStyle }  from '@wavemaker/app-rn-runtime/styles/theme';
import { BaseStyles, defineStyles } from '@wavemaker/app-rn-runtime/core/base.component';
import { WmSkeletonStyles } from '../skeleton/skeleton.styles';
import { WmAnchorStyles } from '../anchor/anchor.styles';

export type WmLabelStyles = BaseStyles & {
  asterisk: AllStyle,
  skeleton: WmSkeletonStyles 
  link: WmAnchorStyles
};

export const DEFAULT_CLASS = 'app-label';
BASE_THEME.registerStyle((themeVariables, addStyle) => {
  const defaultStyles: WmLabelStyles = defineStyles({
    root: {
      alignSelf: 'flex-start',
      margin: "var(--wm-label-margin)" as any,
      padding: "var(--wm-label-padding)" as any,
      backgroundColor: "var(--wm-label-background-color)" as any,
      paddingTop: "var(--wm-label-padding-top)" as any,
      paddingBottom: "var(--wm-label-padding-bottom)" as any,
      paddingLeft: "var(--wm-label-padding-left)" as any,
      paddingRight: "var(--wm-label-padding-right)" as any,
      borderRadius: "var(--wm-label-border-radius)" as any
    },
    text: {
        fontSize: "var(--wm-label-font-size, 16)" as any,
        color: "var(--wm-label-color)",
        fontWeight: "var(--wm-label-font-weight, 400)" as any,
        fontFamily: "var(--wm-label-font-family, 'Roboto')" as any,
        margin: "var(--wm-label-margin)" as any,
      },
      asterisk: {
        color: "var(--wm-label-asterisk-color)",
        marginLeft: 2
      },
      skeleton: {
        root:{
          width: '100%',
          height: 16,
          borderRadius: 4,
        }
      } as any as WmSkeletonStyles,
      link: {
        text: {
          textDecorationLine: 'underline'
        }
      } as WmAnchorStyles
  });

  addStyle(DEFAULT_CLASS, '', defaultStyles);
  addStyle(DEFAULT_CLASS + '-rtl', '', {

  });
  
  // Add horizontal form label styles for horizontal form field layouts - positioned early to avoid overriding more specific styles
  addStyle('form-label-horizontal', '', {
    root : {
      paddingBottom: 0,
      paddingRight: 12,
      paddingTop: 8,
      width: '30%',
      flexShrink: 0, 
      flexGrow: 0
    },
    text: {
      fontSize: 16,
      color: themeVariables.labelDefaultColor,
      textAlign: 'left'
    }
  } as BaseStyles);
  addStyle('text-center', '', {
    text: {
      textAlign: 'center'
    }
  } as WmLabelStyles);
  addStyle('text-left', '', {
    text: {
      textAlign: 'left'
    }
  } as WmLabelStyles);
  addStyle('text-right', '', {
    text: {
      textAlign: 'right'
    }
  } as WmLabelStyles);
});
