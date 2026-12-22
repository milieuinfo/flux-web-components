import { ArgTypes } from '@storybook/web-components-vite';
// de import is bewust op deze manier om voor de web-types.generator 'binnen' de monorepo geen side-effect te geven
import { CATEGORIES, CONTROLS, defaultArgs, defaultArgTypes, TYPES } from '@resources/utils-storybook';
import { panelDefaults } from '../vl-datavis-panel.defaults';

export const panelArgs = {
    ...defaultArgs,
    showLastUpdated: panelDefaults.showLastUpdated,
    headingLevel: panelDefaults.headingLevel,
    headingAppearance: panelDefaults.headingAppearance,
    heading: panelDefaults.heading,
    subheading: panelDefaults.subheading,
    controlsSlot: '',
    filtersSlot: '',
    defaultSlot: '',
    footnoteSlot: '',
    explanationsSlot: '',
};

export const panelArgTypes: ArgTypes<typeof panelArgs> = {
    ...defaultArgTypes,
    showLastUpdated: {
        name: 'show-last-updated',
        description:
            'Toont onder de grafiek wanneer de bron het laatst gemeten heeft, bv. "Laatst bijgewerkt: 7 dec 2026, 12:36 CET".',
        control: { type: CONTROLS.BOOLEAN },
        table: {
            type: { summary: TYPES.BOOLEAN },
            category: CATEGORIES.ATTRIBUTES,
            defaultValue: { summary: String(panelArgs.showLastUpdated) },
        },
    },
    headingLevel: {
        name: 'heading-level',
        description: 'Het niveau van de titel, 1 tot 6.',
        control: { type: CONTROLS.SELECT },
        options: ['', '1', '2', '3', '4', '5', '6'],
        table: {
            type: { summary: TYPES.STRING },
            category: CATEGORIES.ATTRIBUTES,
            defaultValue: { summary: '3' },
        },
    },
    headingAppearance: {
        name: 'heading-appearance',
        description: 'Hoe de titel eruitziet, 1 tot 6, los van zijn niveau.',
        control: { type: CONTROLS.SELECT },
        options: ['', '1', '2', '3', '4', '5', '6'],
        table: {
            type: { summary: TYPES.STRING },
            category: CATEGORIES.ATTRIBUTES,
            defaultValue: { summary: 'zoals heading-level' },
        },
    },
    heading: {
        name: 'heading',
        description: 'De titel, met placeholders uit de bron, bv. `ELF in {location}`. Leeg: wat er gemeten wordt.',
        table: {
            type: { summary: TYPES.STRING },
            category: CATEGORIES.ATTRIBUTES,
            defaultValue: { summary: panelArgs.heading },
        },
    },
    subheading: {
        name: 'subheading',
        description:
            'De ondertitel, met placeholders uit de bron, bv. `{description}`. Leeg in een `vl-datavis`: het meetpunt en de periode.',
        table: {
            type: { summary: TYPES.STRING },
            category: CATEGORIES.ATTRIBUTES,
            defaultValue: { summary: panelArgs.subheading },
        },
    },
    controlsSlot: {
        name: 'controls',
        description: 'Extra knoppen naast de titel, vóór de standaardknoppen.',
        table: {
            type: { summary: TYPES.HTML },
            category: CATEGORIES.SLOTS,
            defaultValue: { summary: panelArgs.controlsSlot },
        },
    },
    filtersSlot: {
        name: 'filters',
        description:
            'Wat bepaalt welke data de grafiek toont, bv. `vl-datavis-time-range`. Komt vanzelf onder de titel.',
        table: {
            type: { summary: TYPES.HTML },
            category: CATEGORIES.SLOTS,
            defaultValue: { summary: panelArgs.filtersSlot },
        },
    },
    defaultSlot: {
        name: '[default]',
        description: 'De grafiek, bv. `vl-chart-line`.',
        table: {
            type: { summary: TYPES.HTML },
            category: CATEGORIES.SLOTS,
            defaultValue: { summary: panelArgs.defaultSlot },
        },
    },
    footnoteSlot: {
        name: 'footnote',
        description: 'Een voetnoot onder de grafiek, bv. een `vl-text annotation small`.',
        table: {
            type: { summary: TYPES.HTML },
            category: CATEGORIES.SLOTS,
            defaultValue: { summary: panelArgs.footnoteSlot },
        },
    },
    explanationsSlot: {
        name: 'explanations',
        description: 'Uitleg onder de tabel, bv. `vl-datavis-reading-guide`. Komt vanzelf op zijn plaats.',
        table: {
            type: { summary: TYPES.HTML },
            category: CATEGORIES.SLOTS,
            defaultValue: { summary: panelArgs.explanationsSlot },
        },
    },
};
