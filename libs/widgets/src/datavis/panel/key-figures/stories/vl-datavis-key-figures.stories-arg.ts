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
import { keyFiguresDefaults, type KeyFiguresAppearance } from '../vl-datavis-key-figures.defaults';

const APPEARANCES: KeyFiguresAppearance[] = ['compact', 'tiles'];

export const keyFiguresArgs = {
    ...defaultArgs,
    appearance: keyFiguresDefaults.appearance,
    yearAverage: keyFiguresDefaults.yearAverage,
    yearAverageLabel: keyFiguresDefaults.yearAverageLabel,
    hideMaximum: keyFiguresDefaults.hideMaximum,
    hideAverage: keyFiguresDefaults.hideAverage,
    defaultSlot: '',
};

export const keyFiguresArgTypes: ArgTypes<typeof keyFiguresArgs> = {
    ...defaultArgTypes,
    appearance: {
        name: 'appearance',
        description: '`compact`: de kerncijfers op één regel. `tiles`: tegels met grote cijfers.',
        control: { type: CONTROLS.INLINE_RADIO },
        options: APPEARANCES,
        table: {
            type: { summary: getSelectControlOptions(APPEARANCES) },
            category: CATEGORIES.ATTRIBUTES,
            defaultValue: { summary: keyFiguresArgs.appearance },
        },
    },
    yearAverage: {
        name: 'year-average',
        description:
            'Het gemiddelde over het jaar, in de eenheid van de data. Het panel kent enkel de getoonde periode, dus dit cijfer komt van buiten. Zonder waarde staat het er niet.',
        control: { type: CONTROLS.NUMBER },
        table: {
            type: { summary: TYPES.NUMBER },
            category: CATEGORIES.ATTRIBUTES,
            defaultValue: { summary: 'geen' },
        },
    },
    yearAverageLabel: {
        name: 'year-average-label',
        description: 'Het begrip bij het jaargemiddelde, bv. "Jaargemiddelde 2025".',
        control: { type: 'text' },
        table: {
            type: { summary: TYPES.STRING },
            category: CATEGORIES.ATTRIBUTES,
            defaultValue: { summary: keyFiguresArgs.yearAverageLabel },
        },
    },
    hideMaximum: {
        name: 'hide-maximum',
        description: 'Verbergt de hoogste waarde.',
        control: { type: CONTROLS.BOOLEAN },
        table: {
            type: { summary: TYPES.BOOLEAN },
            category: CATEGORIES.ATTRIBUTES,
            defaultValue: { summary: keyFiguresArgs.hideMaximum },
        },
    },
    hideAverage: {
        name: 'hide-average',
        description: 'Verbergt het gemiddelde over de getoonde periode.',
        control: { type: CONTROLS.BOOLEAN },
        table: {
            type: { summary: TYPES.BOOLEAN },
            category: CATEGORIES.ATTRIBUTES,
            defaultValue: { summary: keyFiguresArgs.hideAverage },
        },
    },
    defaultSlot: {
        name: '[default]',
        description:
            'Een `vl-chart-reference`, bv. een streefwaarde: het jaargemiddelde zegt of het eronder of erboven ligt.',
        table: {
            type: { summary: TYPES.HTML },
            category: CATEGORIES.SLOTS,
            defaultValue: { summary: keyFiguresArgs.defaultSlot },
        },
    },
};
