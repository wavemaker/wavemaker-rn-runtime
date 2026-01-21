import OldWmTextProps from "@wavemaker/app-rn-runtime/components/input/text/text.props";

export default class WmTextProps extends OldWmTextProps {
  style?: 'outlined';
  leadingiconclass?: string = 'wi wi-search';
  trailingiconclass?: string = 'wi wi-close';
  supportingtext?: string='';
}
