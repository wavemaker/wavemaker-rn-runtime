import { BaseProps } from '@wavemaker/app-rn-runtime/core/base.component';

export default class WmListActionTemplateProps extends BaseProps {
    position: 'left' | 'right' = null as any;
    children? = null as any;
    itemIndex?: number = null as any;
}