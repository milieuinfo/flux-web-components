import { ArgTypes } from '@storybook/web-components-vite';
// de import is bewust op deze manier om voor de web-types.generator 'binnen' de monorepo geen side-effect te geven
import { CATEGORIES, defaultArgs, defaultArgTypes, TYPES } from '@resources/utils-storybook';
import { fullscreenButtonDefaults } from '../vl-datavis-fullscreen-button.defaults';

export const fullscreenButtonArgs = {
    ...defaultArgs,
    ...fullscreenButtonDefaults,
};

export const fullscreenButtonArgTypes: ArgTypes<typeof fullscreenButtonArgs> = {
    ...defaultArgTypes,
    showLabel: {
        name: 'show-label',
        description: 'Toont de naam van de knop naast het icoon.',
        table: {
            type: { summary: TYPES.BOOLEAN },
            category: CATEGORIES.ATTRIBUTES,
            defaultValue: { summary: String(fullscreenButtonArgs.showLabel) },
        },
    },
};
