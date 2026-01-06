import BASE_THEME from '@wavemaker/app-rn-runtime/styles/theme';
import { BaseStyles, defineStyles } from '@wavemaker/app-rn-runtime/core/base.component';

export type WmListSectionHeaderTemplateStyles = BaseStyles & {};

export const DEFAULT_CLASS = 'app-list-section-header-template';
BASE_THEME.registerStyle((themeVariables, addStyle) => {
    const defaultStyles = defineStyles<WmListSectionHeaderTemplateStyles>({
        root: {
            flexDirection: 'row',
            backgroundColor: themeVariables.groupHeadingBgColor,
            width: '100%'
        },
        text: {}
    });
    addStyle(DEFAULT_CLASS, '', defaultStyles);
});

