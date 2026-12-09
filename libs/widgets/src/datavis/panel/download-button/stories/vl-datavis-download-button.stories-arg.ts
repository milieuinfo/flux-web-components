import { ArgTypes } from '@storybook/web-components-vite';
// de import is bewust op deze manier om voor de web-types.generator 'binnen' de monorepo geen side-effect te geven
import {
    CATEGORIES,
    CONTROLS,
    defaultArgs,
    defaultArgTypes,
    getSelectControlOptions,
    TYPES,
} from '@resources/utils-storybook';
import type { DownloadFormat } from '../vl-datavis-download-button.defaults';
import { downloadButtonDefaults } from '../vl-datavis-download-button.defaults';

const FORMATS: DownloadFormat[] = ['png', 'csv'];

export const downloadButtonArgs = {
    ...defaultArgs,
    ...downloadButtonDefaults,
};

export const downloadButtonArgTypes: ArgTypes<typeof downloadButtonArgs> = {
    ...defaultArgTypes,
    format: {
        name: 'format',
        description:
            'Het formaat van het bestand.<br>`png`: de grafiek met de titel, de ondertitel, de eenheid, de legende als die er staat, en de bron.<br>`csv`: de cijfers zonder afronding.',
        control: { type: CONTROLS.INLINE_RADIO },
        options: FORMATS,
        table: {
            type: { summary: getSelectControlOptions(FORMATS) },
            category: CATEGORIES.ATTRIBUTES,
            defaultValue: { summary: downloadButtonArgs.format },
        },
    },
    showLabel: {
        name: 'show-label',
        description: 'Toont de naam van de knop naast het icoon.',
        table: {
            type: { summary: TYPES.BOOLEAN },
            category: CATEGORIES.ATTRIBUTES,
            defaultValue: { summary: String(downloadButtonArgs.showLabel) },
        },
    },
};
