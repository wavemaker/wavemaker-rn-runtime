import React from 'react';
import {  Alert, View } from 'react-native';
import WmPicture from '@wavemaker/app-rn-runtime/components/basic/picture/picture.component';
import WmLabel from '@wavemaker/app-rn-runtime/components/basic/label/label.component';
import AppConfig from '@wavemaker/app-rn-runtime/core/AppConfig';
import injector from '@wavemaker/app-rn-runtime/core/injector';
import WmButton from '@wavemaker/app-rn-runtime/components/basic/button/button.component';
import { BaseComponent, BaseComponentState, BaseProps } from '@wavemaker/app-rn-runtime/core/base.component';
import WmOfflineBannerProps from './offline-banner.props';
import { DEFAULT_CLASS, WmOfflineBannerStyles } from './offline-banner.styles';
import {  SafeAreaInsetsContext } from 'react-native-safe-area-context';
import { AccessibilityWidgetType, getAccessibilityProps } from '@wavemaker/app-rn-runtime/core/accessibility';

class WMOfflineBannerState extends BaseComponentState<WmOfflineBannerProps> {}

class OfflineBanner extends BaseComponent<WmOfflineBannerProps, WMOfflineBannerState, WmOfflineBannerStyles> {
  constructor(props: WmOfflineBannerProps) {
    super(props, DEFAULT_CLASS, new WmOfflineBannerProps(), new WMOfflineBannerState());
  }

  renderWidget(props: WmOfflineBannerProps) {

    const appConfig = injector.get<AppConfig>('APP_CONFIG');
    const appLocale = appConfig?.appLocale?.messages || {};

    return  <SafeAreaInsetsContext.Consumer>
      {(insets = { top: 0, bottom: 0, left: 0, right: 0 }) => {
      return (
        <View
        style={[
          { paddingTop: insets?.top, paddingBottom: insets?.bottom },
          this.styles.root,
        ]}
        {...getAccessibilityProps(AccessibilityWidgetType.OFFLINE_BANNER, {
          accessibilitylabel: 'You are currently offline',
          hint: 'Connection status notification'
        })}
      >
      <View style={this.styles.infoContainer}>

      <View style={this.styles.imageContainer}>
      <WmPicture
         picturesource={appConfig?.preferences?.offlineImage}
         resizemode="contain"
         name="offline_picture"
         classname='offline-banner-image'
         />
      </View>
      <View style={this.styles.textContainer}>
      <WmLabel
        caption={appLocale.LABEL_OFFLINE_TITLE || appConfig?.preferences?.offlineTitle || 'No Internet connection'}
        classname='offline-banner-message'
        />
      <WmLabel
        caption={appLocale.MESSAGE_OFFLINE_DESCRIPTION || appConfig?.preferences?.offlineMessage || 'You appear to be offline. Please check your internet connection.'}
        classname='offline-banner-description'
        />
      </View>
      </View>
      <WmButton
        caption={appLocale.LABEL_OFFLINE_RETRY || appConfig?.preferences?.offlineRetry || 'Try Again'}
      classname={"offline-banner-retry-button"}
      onTap={() => {
        props.onRetry();
       }}
     />
     </View> )
    }}
    </SafeAreaInsetsContext.Consumer>
  }
};

export default OfflineBanner;