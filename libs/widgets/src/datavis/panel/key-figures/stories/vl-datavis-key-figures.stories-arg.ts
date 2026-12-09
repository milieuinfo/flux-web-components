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
import {
    KEY_FIGURE_TYPES,
    keyFigureDefaults,
    keyFiguresDefaults,
    type KeyFiguresAppearance,
} from '../vl-datavis-key-figures.defaults';

const APPEARANCES: KeyFiguresAppearance[] = ['compact', 'tiles'];

export const keyFiguresArgs = {
    ...defaultArgs,
    appearance: keyFiguresDefaults.appearance,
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
    defaultSlot: {
        name: '[default]',
        description:
            'De kerncijfers, elk een `vl-datavis-key-figure`, in de volgorde waarin ze getoond worden. Leeg: de hoogste waarde en het gemiddelde.',
        table: {
            type: { summary: TYPES.HTML },
            category: CATEGORIES.SLOTS,
            defaultValue: { summary: keyFiguresArgs.defaultSlot },
        },
    },
};

export const keyFigureArgs = {
    type: keyFigureDefaults.type,
    value: keyFigureDefaults.value,
    label: keyFigureDefaults.label,
    defaultSlot: '',
};

export const keyFigureArgTypes: ArgTypes<typeof keyFigureArgs> = {
    type: {
        name: 'type',
        description: 'Wat het panel uit de data rekent, per reeks: `maximum` (met het tijdstip) of `average`.',
        control: { type: CONTROLS.SELECT },
        options: ['', ...KEY_FIGURE_TYPES],
        table: {
            type: { summary: getSelectControlOptions([...KEY_FIGURE_TYPES]) },
            category: CATEGORIES.ATTRIBUTES,
            defaultValue: { summary: keyFigureArgs.type },
        },
    },
    value: {
        name: 'value',
        description: 'Een vast getal in de eenheid van de data, in plaats van `type`, bv. een jaargemiddelde.',
        control: { type: CONTROLS.NUMBER },
        table: {
            type: { summary: TYPES.NUMBER },
            category: CATEGORIES.ATTRIBUTES,
            defaultValue: { summary: '' },
        },
    },
    label: {
        name: 'label',
        description: 'Het begrip boven het cijfer. Verplicht bij `value`; bij `type` vervangt het het standaardbegrip.',
        table: {
            type: { summary: TYPES.STRING },
            category: CATEGORIES.ATTRIBUTES,
            defaultValue: { summary: keyFigureArgs.label },
        },
    },
    defaultSlot: {
        name: '[default]',
        description: 'Een `vl-chart-reference` bij een vast getal: het kerncijfer zegt of het eronder of erboven ligt.',
        table: {
            type: { summary: TYPES.HTML },
            category: CATEGORIES.SLOTS,
            defaultValue: { summary: keyFigureArgs.defaultSlot },
        },
    },
};
