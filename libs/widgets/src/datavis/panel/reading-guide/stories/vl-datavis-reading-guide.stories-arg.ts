import { ArgTypes } from '@storybook/web-components-vite';
// de import is bewust op deze manier om voor de web-types.generator 'binnen' de monorepo geen side-effect te geven
import { CATEGORIES, defaultArgs, defaultArgTypes, TYPES } from '@resources/utils-storybook';

export const readingGuideArgs = {
    ...defaultArgs,
    defaultSlot: '',
};

export const readingGuideArgTypes: ArgTypes<typeof readingGuideArgs> = {
    ...defaultArgTypes,
    defaultSlot: {
        name: '[default]',
        description: 'De uitleg bij de grafiek, in HTML.<br>Zonder tekst wordt de component niet getoond.',
        table: {
            type: { summary: TYPES.HTML },
            category: CATEGORIES.SLOTS,
            defaultValue: { summary: readingGuideArgs.defaultSlot },
        },
    },
};
