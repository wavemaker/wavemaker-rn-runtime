import BASE_THEME, { AllStyle } from '@wavemaker/app-rn-runtime/styles/theme';
import {
  BaseStyles,
  defineStyles,
} from '@wavemaker/app-rn-runtime/core/base.component';
import { WmLabelStyles } from '../../basic/label/label.styles';
import { WmButtonStyles } from '../../basic/button/button.styles';

export type WmOfflineBannerStyles = BaseStyles & {
  imageContainer: AllStyle;
  textContainer: AllStyle;
  infoContainer: AllStyle;
  errorImage: AllStyle;
  title: AllStyle;
  subtitle: AllStyle;
};

export const DEFAULT_CLASS = 'app-offline-banner';

BASE_THEME.registerStyle((themeVariables, addStyle) => {
  const defaultStyles: WmOfflineBannerStyles = defineStyles({
    root: {
      flex: 1,
      paddingHorizontal: 20,
      backgroundColor: '#fff',
      justifyContent: 'center',
    },
    textContainer: {
    },
    text: {},
    infoContainer: {
      width: '100%',
      justifyContent: 'center',
    },
    imageContainer: {
      alignItems: 'center',
      marginVertical: 24,
    },
    errorImage: {
      width: '80%',
      maxWidth: 150,
      height: undefined,
      aspectRatio: 1.2,
      maxHeight: 150,
      alignSelf: 'center',
    },
    title: {
      fontSize: 24,
      fontWeight: '700',
      textAlign: 'center',
      color: '#2d3748',
      marginBottom: 8,
    },
    subtitle: {
      fontSize: 14,
      textAlign: 'center',
      color: 'black',
      marginBottom: 24,
      fontWeight: '400',
    },
  })

  addStyle(DEFAULT_CLASS, '', defaultStyles);

  addStyle('offline-banner-image', '', {
    root: {
      width: '80%',
      maxWidth: 150,
      height: undefined,
      aspectRatio: 1.2,
      maxHeight: 150,
      alignSelf: 'center',  
    } as any
  });

  addStyle('offline-banner-message', '', {
    root: {
      alignSelf: 'center',
      marginBottom: 8,
    },
    text: {
      fontSize: 24,
      fontWeight: '800',
      color: '#000000',
      textAlign: 'center',
      fontFamily: 'monospace'
    },
  } as WmLabelStyles);

  addStyle('offline-banner-description', '', {
    root: {
      alignSelf: 'center',
    },
    text: {
      fontSize: 16,
      color: '#000000',
      textAlign: 'center',
      lineHeight: 24,
      fontFamily: 'monospace',
    },
  } as WmLabelStyles);

  addStyle('offline-banner-retry-button', '', {
    root: {
      marginTop: 30,
      backgroundColor: themeVariables.buttonPrimaryColor,
      paddingVertical: 12,
      borderRadius: 6,
      alignSelf: 'center',
    },
    text: {
      color: '#ffffff',
      fontSize: 16,
      fontWeight: '500',
      textAlign: 'center',
      fontFamily: 'monospace',
    },
    badge: {
      backgroundColor: '#ffffff',
      color: '#3498db',
    }
  } as WmButtonStyles);

});


