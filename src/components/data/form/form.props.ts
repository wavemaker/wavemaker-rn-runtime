import { BaseProps } from '@wavemaker/app-rn-runtime/core/base.component';
import { ResponsiveConfig } from '@wavemaker/app-rn-runtime/core/responsive.utils';

export default class WmFormProps extends BaseProps {
  children: any;
  dataoutput: any;
  onBeforeservicecall: any;
  onBeforesubmit: any;
  formdata: any;
  parentForm: string = '';
  metadata: any;
  title: any;
  subheading: any;
  iconclass: any;
  postmessage: string = 'Data posted successfully';
  errormessage: string = 'An error occured. Please try again!';
  messagelayout: string = 'Inline';
  formSubmit: Function = () => {};
  formSuccess: Function = () => {};
  relatedData: Function = () => {};
  onSuccess: Function = () => {};
  onError: Function = () => {};
  onBeforerender: Function = () => {};
  generateComponent: Function = (metadata:any) => {};
  showinfoskeleton: boolean = false;
  layoutposition: 'vertical' | 'horizontal' = 'vertical';
  itemsperrow: ResponsiveConfig<number> = {
    xs: 1,
    sm: 1,
    md: 1,
    lg: 1,
  };
}
