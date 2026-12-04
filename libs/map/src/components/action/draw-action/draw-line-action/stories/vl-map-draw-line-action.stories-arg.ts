import { CATEGORIES, TYPES } from '@resources/utils-storybook';
import { ArgTypes } from '@storybook/web-components-vite';
import { mapDrawActionArgs, mapDrawActionArgTypes } from '../../stories/vl-map-draw-action.stories-arg';

export const mapDrawLineActionArgs = {
    ...mapDrawActionArgs,
    measure: false,
};

export const mapDrawLineActionArgTypes: ArgTypes<typeof mapDrawLineActionArgs> = {
    ...mapDrawActionArgTypes,
    measure: {
        name: 'measure',
        description:
            'Toont tijdens het tekenen een tooltip met de lengte in meter van het lijnstuk dat getekend wordt.' +
            '<br>Dit attribuut is niet reactief.',
        control: false,
        table: {
            type: { summary: TYPES.BOOLEAN },
            category: CATEGORIES.ATTRIBUTES,
            defaultValue: { summary: String(mapDrawLineActionArgs.measure) },
        },
    },
};
