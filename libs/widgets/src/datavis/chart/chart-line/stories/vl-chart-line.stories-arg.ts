import { ArgTypes } from '@storybook/web-components-vite';
// de import is bewust op deze manier om voor de web-types.generator 'binnen' de monorepo geen side-effect te geven
import { CATEGORIES, CONTROLS, defaultArgs, defaultArgTypes, TYPES } from '@resources/utils-storybook';
import { action } from 'storybook/actions';
import type { ChartModel } from '../../../models/chart.model';
import { chartDefaults } from '../../chart-base/vl-chart.defaults';
import { PALETTE_NAMES } from '../../chart-base/vl-chart.palette';

export const chartLineArgs = {
    ...defaultArgs,
    model: undefined as ChartModel | undefined,
    series: '',
    observedProperty: '',
    palette: chartDefaults.palette,
    onChartChange: action('vl-chart-change'),
};

export const chartLineArgTypes: ArgTypes<typeof chartLineArgs> = {
    ...defaultArgTypes,
    model: {
        name: 'model',
        description:
            'De data die de grafiek toont: `meta` (bronnen, assen, eenheid) en `series` (per reeks een naam en de x- en y-waarden). Enkel via JavaScript.',
        control: false,
        table: {
            type: { summary: 'ChartModel' },
            category: CATEGORIES.PROPERTIES,
        },
    },
    series: {
        name: 'series',
        description: 'In een `vl-datavis`: de naam van één meetreeks. Zonder: alle meetreeksen samen.',
        table: {
            type: { summary: TYPES.STRING },
            category: CATEGORIES.ATTRIBUTES,
            defaultValue: { summary: chartLineArgs.series },
        },
    },
    observedProperty: {
        name: 'observed-property',
        description:
            'In een `vl-datavis`: de grootheid die de grafiek toont, bv. `Magnetische fluxdichtheid`. Die naam is bij elk meetpunt dezelfde.',
        table: {
            type: { summary: TYPES.STRING },
            category: CATEGORIES.ATTRIBUTES,
            defaultValue: { summary: chartLineArgs.observedProperty },
        },
    },
    palette: {
        name: 'palette',
        description:
            '`categorical`: losse reeksen, bv. meetpunten. Een kleurfamilie, bv. `omgevingsgroen`: reeksen met een volgorde, bv. jaren, van licht naar donker.',
        control: { type: CONTROLS.SELECT },
        options: [...PALETTE_NAMES],
        table: {
            type: { summary: PALETTE_NAMES.join(' | ') },
            category: CATEGORIES.ATTRIBUTES,
            defaultValue: { summary: chartLineArgs.palette },
        },
    },
    onChartChange: {
        name: 'vl-chart-change',
        description: 'Bij elke nieuwe toestand: laden, data, geen data of een fout.',
        table: {
            type: { summary: "{ status: 'idle' | 'loading' | 'data' | 'empty' | 'error' }" },
            category: CATEGORIES.EVENTS,
        },
    },
};
