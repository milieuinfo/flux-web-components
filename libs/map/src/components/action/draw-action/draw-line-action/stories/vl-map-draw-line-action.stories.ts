import { story } from '@resources/utils-storybook';
import { Meta } from '@storybook/web-components-vite';
import { html } from 'lit';
import '../../../../../vl-map';
import '../../../../baselayer/vl-map-base-layer-grb-gray/vl-map-base-layer-grb-gray';
import '../../../../layer-style/vl-map-layer-style';
import '../../../../layer/vector-layer/vl-map-features-layer/vl-map-features-layer';
import '../../../../layer/vector-layer/vl-map-wfs-layer/vl-map-wfs-layer';
import '../vl-map-draw-line-action';
import { mapDrawLineActionArgs, mapDrawLineActionArgTypes } from './vl-map-draw-line-action.stories-arg';
import mapDrawActionDoc from './vl-map-draw-line-action.stories-doc.mdx';

export default {
    id: 'map-action-draw-action-draw-line-action',
    title: 'map/action/draw-action/draw-line-action',
    tags: ['autodocs'],
    args: mapDrawLineActionArgs,
    argTypes: mapDrawLineActionArgTypes,
    parameters: {
        docs: {
            page: mapDrawActionDoc,
        },
    },
} as Meta<typeof mapDrawLineActionArgs>;

export const MapDrawLineActionDefault = story(
    mapDrawLineActionArgs,
    ({ active, defaultActive }) => html`
        <vl-map lambert2008>
            <vl-map-baselayer-grb-gray></vl-map-baselayer-grb-gray>
            <vl-map-features-layer>
                <vl-map-draw-line-action .active=${active} ?default-active=${defaultActive}> </vl-map-draw-line-action>
                <vl-map-layer-style border-size="2"></vl-map-layer-style>
            </vl-map-features-layer>
        </vl-map>
    `
);
MapDrawLineActionDefault.storyName = 'vl-map-draw-line-action - default';
MapDrawLineActionDefault.args = {
    active: true,
};

export const MapDrawLineActionSnapping = story(
    mapDrawLineActionArgs,
    ({ active, defaultActive, snapping, snappingPixelTolerance }) => html`
        <vl-map lambert2008>
            <vl-map-baselayer-grb-gray></vl-map-baselayer-grb-gray>
            <vl-map-features-layer>
                <vl-map-draw-line-action
                    .active=${active}
                    ?default-active=${defaultActive}
                    ?snapping=${snapping}
                    snapping-pixel-tolerance=${snappingPixelTolerance}
                >
                    <vl-map-wfs-layer
                        name="Stromend waterlichamen"
                        url="https://geoserver.vmm.be/geoserver/vmm/wfs"
                        layers="owl_l"
                        max-resolution="4"
                    >
                    </vl-map-wfs-layer>
                </vl-map-draw-line-action>
                <vl-map-layer-style border-size="2"></vl-map-layer-style>
            </vl-map-features-layer>
        </vl-map>
    `
);
MapDrawLineActionSnapping.storyName = 'vl-map-draw-line-action - snapping';
MapDrawLineActionSnapping.args = {
    active: true,
    snapping: true,
    snappingPixelTolerance: 1000,
};

export const MapDrawLineActionMeasure = story(
    mapDrawLineActionArgs,
    ({ active, defaultActive, measure }) => html`
        <vl-map lambert2008>
            <vl-map-baselayer-grb-gray></vl-map-baselayer-grb-gray>
            <vl-map-features-layer>
                <vl-map-draw-line-action .active=${active} ?default-active=${defaultActive} measure=${measure}>
                </vl-map-draw-line-action>
                <vl-map-layer-style border-size="2"></vl-map-layer-style>
            </vl-map-features-layer>
        </vl-map>
    `,
);
MapDrawLineActionMeasure.storyName = 'vl-map-draw-line-action - measure';
MapDrawLineActionMeasure.args = {
    defaultActive: true,
    measure: 'segment total',
};
