import { ArgTypes } from '@storybook/web-components-vite';
// de import is bewust op deze manier om voor de web-types.generator 'binnen' de monorepo geen side-effect te geven
import { CATEGORIES, defaultArgs, defaultArgTypes } from '@resources/utils-storybook';
import { action } from 'storybook/actions';

export const timeRangeArgs = {
    ...defaultArgs,
    durations: '',
    onTimeRangeRequest: action('vl-datavis-time-range-request'),
};

export const timeRangeArgTypes: ArgTypes<typeof timeRangeArgs> = {
    ...defaultArgTypes,
    durations: {
        name: 'durations',
        description:
            'De lengtes om uit te kiezen, gescheiden door een spatie, bv. "24h 7d 30d".<br>' +
            'Standaard alle: "24h 7d 30d 1y". De getoonde periode van `vl-datavis` staat er altijd bij.',
        table: {
            type: { summary: 'string' },
            category: CATEGORIES.ATTRIBUTES,
            defaultValue: { summary: '24h 7d 30d 1y' },
        },
    },
    onTimeRangeRequest: {
        name: 'vl-datavis-time-range-request',
        description:
            'Afgevuurd als de gebruiker een andere periode kiest. De `data-source` haalt dan de nieuwe data op.<br>' +
            'Je kan ook zelf naar dit event luisteren, bv. om de periode in de URL te bewaren.',
        table: {
            type: { summary: "{ duration: '24h' | '7d' | '30d' | '1y', end: Date }" },
            category: CATEGORIES.EVENTS,
        },
    },
};
