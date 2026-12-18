import { ArgTypes } from '@storybook/web-components-vite';
import { action } from 'storybook/actions';
// de import is bewust op deze manier om voor de web-types.generator 'binnen' de monorepo geen side-effect te geven
import { CATEGORIES, defaultArgs, defaultArgTypes, TYPES } from '@resources/utils-storybook';
import { selectMeasuringPointDefaults } from '../vl-datavis-select-measuring-point.defaults';

export const selectMeasuringPointArgs = {
    ...defaultArgs,
    src: 'api/frost/v1.1',
    maxResults: selectMeasuringPointDefaults.maxResults,
    placeholder: selectMeasuringPointDefaults.placeholder,
    searchPlaceholder: selectMeasuringPointDefaults.searchPlaceholder,
    onMeasuringPointChange: action('vl-datavis-measuring-point-change'),
};

export const selectMeasuringPointArgTypes: ArgTypes<typeof selectMeasuringPointArgs> = {
    ...defaultArgTypes,
    src: {
        name: 'src',
        description: 'De service root van een SensorThings-server (1.0 of 1.1), bv. `https://iot.hamburg.de/v1.1`.',
        table: { type: { summary: TYPES.STRING }, category: CATEGORIES.ATTRIBUTES },
    },
    maxResults: {
        name: 'max-results',
        description: 'Hoeveel meetpunten de lijst hoogstens toont; is er meer, dan vraagt ze om verder te typen.',
        table: {
            type: { summary: TYPES.NUMBER },
            category: CATEGORIES.ATTRIBUTES,
            defaultValue: { summary: String(selectMeasuringPointDefaults.maxResults) },
        },
    },
    placeholder: {
        name: 'placeholder',
        description: 'De tekst in de lege keuzelijst.',
        table: {
            type: { summary: TYPES.STRING },
            category: CATEGORIES.ATTRIBUTES,
            defaultValue: { summary: selectMeasuringPointDefaults.placeholder },
        },
    },
    searchPlaceholder: {
        name: 'search-placeholder',
        description: 'De tekst in het zoekveld.',
        table: {
            type: { summary: TYPES.STRING },
            category: CATEGORIES.ATTRIBUTES,
            defaultValue: { summary: selectMeasuringPointDefaults.searchPlaceholder },
        },
    },
    onMeasuringPointChange: {
        name: 'vl-datavis-measuring-point-change',
        description:
            'Een meetpunt is gekozen. `detail`: `src` voor `vl-datavis`, `format`, `name`, `description` en `location` (een GeoJSON-geometrie, of `null` zonder plaats).',
        table: {
            type: { summary: '{ src, format, name, description?, location }' },
            category: CATEGORIES.EVENTS,
        },
    },
};
