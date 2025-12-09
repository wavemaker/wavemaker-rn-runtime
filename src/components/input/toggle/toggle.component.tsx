import React from 'react';
import { TouchableOpacity, Animated, Easing, LayoutChangeEvent, View, DimensionValue } from 'react-native';

import { BackgroundComponent } from '@wavemaker/app-rn-runtime/styles/background.component';
import { BaseComponent, BaseComponentState } from '@wavemaker/app-rn-runtime/core/base.component';
import { unStringify, validateField} from '@wavemaker/app-rn-runtime/core/utils';
import { AccessibilityWidgetType, getAccessibilityProps } from '@wavemaker/app-rn-runtime/core/accessibility'; 

import WmToggleProps from './toggle.props';
import { DEFAULT_CLASS, WmToggleStyles } from './toggle.styles';
import { createSkeleton } from '@wavemaker/app-rn-runtime/components/basic/skeleton/skeleton.component';
import WmIcon from '../../basic/icon/icon.component';

export class WmToggleState extends BaseComponentState<WmToggleProps> {
  isSwitchOn: boolean = false;
  isValid: boolean = true;
  errorType = '';
  viewWidth: number = 0;
}

export default class WmToggle extends BaseComponent<WmToggleProps, WmToggleState, WmToggleStyles> {

  private animationValue = new Animated.Value(0);
  private scaleValue = new Animated.Value(1);

  constructor(props: WmToggleProps) {
    super(props, DEFAULT_CLASS, new WmToggleProps(), new WmToggleState());
  }

  onPropertyChange(name: string, $new: any, $old: any) {
    switch (name) {
      case 'datavalue':
        let value =
          unStringify($new) ===
          unStringify(this.state.props.checkedvalue, true);
        this.updateState({ isSwitchOn: value } as WmToggleState);
        break;
    }
  }

  updateDatavalue(value: any) {
    this.updateState({ props: { datavalue: value }} as WmToggleState);
  }

  validate(value: any) {
    const validationObj = validateField(this.state.props, value);
    this.updateState({
      isValid: validationObj.isValid,
      errorType: validationObj.errorType
    } as WmToggleState);
  }

  onToggleSwitch(value: any) {
    const oldValue = this.state.props.datavalue;
    this.validate(value);
    this.updateState({ isSwitchOn: value } as WmToggleState);
    const dataValue = value === true ? this.state.props.checkedvalue : this.state.props.uncheckedvalue;
    
    // Convert to number and use || to fallback for empty string, 0, null, undefined, NaN
    const handlesizeon = Number(this.state.props.handlesizeon) || 1.5;
    const handlesizeoff = Number(this.state.props.handlesizeoff) || 1;
    const handlesizebounce = Number(this.state.props.handlesizebounce) || 1.6;
    const bounceduration = Number(this.state.props.bounceduration) || 300;
    const slideduration = Number(this.state.props.slideduration) || 300;
    
    const finalScale = value ? handlesizeon : handlesizeoff;
    
    Animated.sequence([
      Animated.timing(this.scaleValue, {
        toValue: handlesizebounce,
        duration: bounceduration,
        useNativeDriver: true,
      }),
      Animated.timing(this.animationValue, {
        toValue: value ? 1 : 0,
        duration: slideduration,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    ]).start(() => {
      Animated.timing(this.scaleValue, {
        toValue: finalScale,
        duration: 0,
        useNativeDriver: true,
      }).start();
    });
    // @ts-ignore
    this.updateState({ props: { datavalue: dataValue } },
      ()=> {
        if (!this.props.onFieldChange) {
          this.invokeEventCallback('onChange', [null, this.proxy, dataValue, oldValue]);
        } else {
          this.props.onFieldChange && this.props.onFieldChange('datavalue', dataValue, oldValue);
        }
        setTimeout(() => {
          this.invokeEventCallback('onBlur', [ null, this.proxy ]);
        }, 10);
        
      });
  }

  onLayoutChange(event: LayoutChangeEvent){
    let width = event.nativeEvent.layout.width;
    this.handleLayout(event)

    this.setState({
      viewWidth: width,
    } as WmToggleState);
  }

  public renderSkeleton(props: WmToggleProps): React.ReactNode {
      
      return createSkeleton(this.theme, this.styles.skeleton, {
        ...this.styles.skeleton.root,
      });
  }
  getStatusIcon(){
    if(this.state.props.toggleIcon)
    {
      if(this.state.isSwitchOn)
      {
        return 'wi wi-check'
      }
      else{
        return 'wi wi-close'
      }
    }
    else if(this.state.props.showCheckIcon)
    {
      if(this.state.isSwitchOn)
        {
          return 'wi wi-check'
        }
        else{
          return ' '
        }
    }
    else{
      return ''
    }
  }

  renderWidget(props: WmToggleProps) {
    const styles = this.theme.mergeStyle(this.styles, 
    this.theme.getStyle(this.state.isSwitchOn ? 'app-toggle-on' : 'app-toggle-off'));
    const accessibilityProps = getAccessibilityProps(AccessibilityWidgetType.TOGGLE, {
      accessible: props.accessible,
      selected: this.state.isSwitchOn,
      accessibilitylabel: props.accessibilitylabel,
      hint: props.hint,
      accessibilityrole: props.accessibilityrole,
    });
    return (
      <TouchableOpacity 
      onLayout={(e) => {
        this.onLayoutChange(e);
      }}
      {...accessibilityProps}
      onPress={() => {
        if (this.props.disabled || this.props.readonly) {
          return;
        }
        // Added setTimeout to smooth animation
        setTimeout(() => {
          this.invokeEventCallback('onFocus', [null, this]);
          this.invokeEventCallback('onTap', [null, this]);
        }, 500);
        this.onToggleSwitch(!this.state.isSwitchOn);
      }}{...this.getTestPropsForAction()}
      style={styles.root}>
       {styles.root.animation && styles.root.animation === 'none' ? (
          <View style={styles.handle}>
            <BackgroundComponent
              size={styles.handle.backgroundSize || 'contain'}
              position={styles.handle.backgroundPosition}
              image={styles.handle.backgroundImage}
              repeat={styles.handle.backgroundRepeat || 'no-repeat'}
            />
          </View>
          ): ( <Animated.View
            style={[
              styles.handle,
              {
                transform: [
                  {
                    translateX: this.animationValue.interpolate({
                      inputRange: [0, 1],
                      // TODO Abdullah: add a test case for the below changes. Merging this to expo 52 release branch. 
                      outputRange: this.isRTL
                        ? [0, -1 * (this.state.viewWidth - (this.styles.handle.width as number + 18))]
                        : [0, this.state.viewWidth - (this.styles.handle.width as number + 18)],
                    }),
                  },
                  { scale: this.scaleValue }
                ],
              },
            ]}>
            <WmIcon iconclass={this.getStatusIcon()} styles={this.state.isSwitchOn ? this.styles.checkicon : this.styles.uncheckicon} disabled={props.readonly || props.disabled} id={this.getTestId('checkicon')}/>
            <BackgroundComponent
              size={styles.handle.backgroundSize || 'contain'}
              position={styles.handle.backgroundPosition}
              image={styles.handle.backgroundImage}
              repeat={styles.handle.backgroundRepeat || 'no-repeat'}
            />
          </Animated.View>)}
      </TouchableOpacity>
    );
  }
}

// this.state.props.toggleIcon ? (this.state.isSwitchOn ? 'wi wi-check' : 'wi wi-close') : (this.state.props.showCheckIcon ? (this.state.isSwitchOn ? 'wi wi-check' : '') : '')