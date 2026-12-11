import { ArgTypes } from '@storybook/web-components-vite';
// de import is bewust op deze manier om voor de web-types.generator 'binnen' de monorepo geen side-effect te geven
import { CATEGORIES, CONTROLS, defaultArgs, defaultArgTypes, TYPES } from '@resources/utils-storybook';
import { panelDefaults } from '../vl-datavis-panel.defaults';

export const panelArgs = {
    ...defaultArgs,
    showLastUpdated: panelDefaults.showLastUpdated,
    titleSlot: '',
    subtitleSlot: '',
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
            'Toont onder de grafiek wanneer de bron het laatst gemeten heeft, ook buiten de getoonde periode, bv. "Laatst bijgewerkt: 7 dec 2026, 12:36 CET". Ook op de PNG.<br>Enkel als de data het zegt: `meta.lastUpdated`, bij een SensorThings-bron het einde van `phenomenonTime` van de Datastreams.',
        control: { type: CONTROLS.BOOLEAN },
        table: {
            type: { summary: TYPES.BOOLEAN },
            category: CATEGORIES.ATTRIBUTES,
            defaultValue: { summary: panelArgs.showLastUpdated },
        },
    },
    titleSlot: {
        name: 'title',
        description:
            'De kop: wat de lezer in de grafiek moet zien, bv. een `vl-title`. Kies het niveau met `type`, het uitzicht met `appearance`.<br>Ook de bestandsnaam van de PNG en CSV, en de titel op de PNG.',
        table: {
            type: { summary: TYPES.HTML },
            category: CATEGORIES.SLOTS,
            defaultValue: { summary: panelArgs.titleSlot },
        },
    },
    subtitleSlot: {
        name: 'subtitle',
        description:
            'Wat, waar en wanneer, bv. een `vl-text annotation` met "Jaargemiddelde, 2018-2024". Leeg in een `vl-datavis`: het meetpunt en de periode van de bron, bv. "Meetpunt Beringen, 1 dec 2025".',
        table: {
            type: { summary: TYPES.HTML },
            category: CATEGORIES.SLOTS,
            defaultValue: { summary: panelArgs.subtitleSlot },
        },
    },
    controlsSlot: {
        name: 'controls',
        description: 'Extra controls naast de kop. Ze worden vóór de standaardknoppen getoond.',
        table: {
            type: { summary: TYPES.HTML },
            category: CATEGORIES.SLOTS,
            defaultValue: { summary: panelArgs.controlsSlot },
        },
    },
    filtersSlot: {
        name: 'filters',
        description:
            'De componenten die bepalen welke data de grafiek toont, bv. `vl-datavis-time-range`.<br>Ze worden onder de kop getoond.',
        table: {
            type: { summary: TYPES.HTML },
            category: CATEGORIES.SLOTS,
            defaultValue: { summary: panelArgs.filtersSlot },
        },
    },
    defaultSlot: {
        name: '[default]',
        description: 'De grafiek.',
        table: {
            type: { summary: TYPES.HTML },
            category: CATEGORIES.SLOTS,
            defaultValue: { summary: panelArgs.defaultSlot },
        },
    },
    footnoteSlot: {
        name: 'footnote',
        description:
            'Een voetnoot onder de bron, bv. een `vl-text annotation small` met "* In vergelijking met het jaargemiddelde". Ook op de PNG.',
        table: {
            type: { summary: TYPES.HTML },
            category: CATEGORIES.SLOTS,
            defaultValue: { summary: panelArgs.footnoteSlot },
        },
    },
    explanationsSlot: {
        name: 'explanations',
        description: 'De uitleg onder de tabel, bv. `vl-datavis-reading-guide` of `vl-datavis-about`.',
        table: {
            type: { summary: TYPES.HTML },
            category: CATEGORIES.SLOTS,
            defaultValue: { summary: panelArgs.explanationsSlot },
        },
    },
};
