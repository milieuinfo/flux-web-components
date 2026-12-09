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
import { PERIOD_DURATIONS } from '../models/period.model';
import { datavisDefaults } from '../vl-datavis.defaults';

export const datavisArgs = {
    ...defaultArgs,
    ...datavisDefaults,
};

export const datavisArgTypes: ArgTypes<typeof datavisArgs> = {
    ...defaultArgTypes,
    src: {
        name: 'src',
        description:
            'De basis-URL van een SensorThings API, bv. `…/FROST-Server/v1.1`, of één meetpunt (`…/v1.1/Things(1)`) of één meetreeks (`…/v1.1/Datastreams(1)`).',
        table: {
            type: { summary: TYPES.URL },
            category: CATEGORIES.ATTRIBUTES,
            defaultValue: { summary: datavisArgs.src },
        },
    },
    period: {
        name: 'period',
        description: 'De periode die standaard getoond wordt bij het laden van de pagina.',
        control: { type: CONTROLS.SELECT },
        options: [...PERIOD_DURATIONS],
        table: {
            type: { summary: getSelectControlOptions([...PERIOD_DURATIONS]) },
            category: CATEGORIES.ATTRIBUTES,
            defaultValue: { summary: datavisArgs.period },
        },
    },
    end: {
        name: 'end',
        description: 'De laatste dag van de getoonde periode, bv. "2026-08-28".<br>Standaard is dit vandaag.',
        table: {
            type: { summary: TYPES.STRING },
            category: CATEGORIES.ATTRIBUTES,
            defaultValue: { summary: datavisArgs.end },
        },
    },
};
