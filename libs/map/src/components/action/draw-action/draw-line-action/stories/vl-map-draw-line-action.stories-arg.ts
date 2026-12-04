import { CATEGORIES, TYPES } from '@resources/utils-storybook';
import { ArgTypes } from '@storybook/web-components-vite';
import { mapDrawActionArgs, mapDrawActionArgTypes } from '../../stories/vl-map-draw-action.stories-arg';

export const mapDrawLineActionArgs = {
    ...mapDrawActionArgs,
    measure: '',
};

export const mapDrawLineActionArgTypes: ArgTypes<typeof mapDrawLineActionArgs> = {
    ...mapDrawActionArgTypes,
    measure: {
        name: 'measure',
        description:
            'Toont tijdens het tekenen een tooltip met de gevraagde metingen in meter, gescheiden door een spatie:' +
            ' <code>segment</code> (het lijnstuk dat getekend wordt) en <code>total</code> (de hele lijn).' +
            ' Zonder waarde toont de tooltip <code>segment</code>.' +
            '<br>Dit attribuut is niet reactief.',
        control: false,
        table: {
            type: { summary: TYPES.STRING },
            category: CATEGORIES.ATTRIBUTES,
            defaultValue: { summary: mapDrawLineActionArgs.measure },
        },
    },
};
