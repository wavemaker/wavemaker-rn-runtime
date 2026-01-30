import OldWmTextProps from "@wavemaker/app-rn-runtime/components/input/text/text.props";

export default class WmTextProps extends OldWmTextProps {
  style?: 'filled' | 'outlined' = 'filled';
  showleadingicon?: boolean = false;
  showtrailingicon?: boolean = false;
  showsupportingtext?: boolean = false;
  labeltext?: string;
  leadingiconclass?: string = 'wi wi-search';
  trailingiconclass?: string = 'wi wi-close';
  supportingtext?: string='';
}
