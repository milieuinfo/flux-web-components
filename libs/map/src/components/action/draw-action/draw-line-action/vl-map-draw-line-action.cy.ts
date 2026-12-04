import { registerWebComponents } from '@domg-wc/common';
import { html } from 'lit';
import { VlCompositeVectorLayer } from '../../../..//actions/layer/composite-vector-layer';
import { VlCompositeVectorSource } from '../../../../actions/source/composite-vector-source';
import { VlMap } from '../../../../vl-map';
import { VlMapLayerStyle } from '../../../layer-style/vl-map-layer-style';
import { VlMapFeaturesLayer } from '../../../layer/vector-layer/vl-map-features-layer/vl-map-features-layer';
import { VlMapWfsLayer } from '../../../layer/vector-layer/vl-map-wfs-layer/vl-map-wfs-layer';
import { VlMapDrawLineAction } from './vl-map-draw-line-action';

registerWebComponents([VlMap, VlMapFeaturesLayer, VlMapDrawLineAction, VlMapWfsLayer, VlMapLayerStyle]);

const mapDrawLineActionSnappingWfsLayersFixture = html`
    <vl-map id="map-with-draw-line-snap-action">
        <vl-map-features-layer>
            <vl-map-draw-line-action id="draw-line-snap-action" default-active snapping snapping-pixel-tolerance="1000">
                <vl-map-wfs-layer
                    id="stromendwater"
                    name="Stromend waterlichamen"
                    url="https://geoserver.vmm.be/geoserver/vmm/wfs"
                    layers="owl_l"
                    max-resolution="4"
                >
                    <vl-map-layer-style
                        color="rgba(6, 163, 247, 0.4)"
                        border-size="4"
                        border-color="rgba(6, 163, 247, 1)"
                    ></vl-map-layer-style>
                </vl-map-wfs-layer>
                <vl-map-wfs-layer
                    id="stilstaandwater"
                    name="Stilstaand waterlichamen"
                    url="https://gisservices.inbo.be/arcgis/services/Watervlakken/MapServer/WFSServer?service=wfs"
                    layers="Watervlakken"
                    max-resolution="4"
                >
                    <vl-map-layer-style
                        color="rgba(6, 163, 247, 0.4)"
                        border-size="4"
                        border-color="rgba(6, 163, 247, 1)"
                    ></vl-map-layer-style>
                </vl-map-wfs-layer>
            </vl-map-draw-line-action>
        </vl-map-features-layer>
    </vl-map>
`;

const mapDrawLineActionSnapping = html`
    <vl-map id="map-with-draw-line-snap-action">
        <vl-map-features-layer>
            <vl-map-draw-line-action id="draw-line-snap-action" default-active snapping></vl-map-draw-line-action>
        </vl-map-features-layer>
    </vl-map>
`;

const mapDrawLineActionMeasure = html`
    <vl-map id="map-with-draw-line-measure-action">
        <vl-map-features-layer>
            <vl-map-draw-line-action default-active measure></vl-map-draw-line-action>
        </vl-map-features-layer>
    </vl-map>
`;

describe('cypress-component - map - vl-map-draw-line-action', () => {
    it('a line draw action is a map action', () => {
        expect(VlMapDrawLineAction.isVlMapAction()).to.be.true;
    });

    it('snapping is properly configured if the snapping attribute is there but without layers', () => {
        cy.mount(mapDrawLineActionSnapping);
        cy.runTestFor2<VlMap, VlMapDrawLineAction>(
            'vl-map',
            'vl-map-draw-line-action',
            (vlMap, vlMapDrawLineAction) => {
                cy.wrap(vlMap.ready).then(() => {
                    expect(vlMapDrawLineAction.action.options.snapping).to.be.true;
                });
            }
        );
    });

    it('measure is passed to the action if the measure attribute is there', () => {
        cy.mount(mapDrawLineActionMeasure);
        cy.runTestFor2<VlMap, VlMapDrawLineAction>(
            'vl-map',
            'vl-map-draw-line-action',
            (vlMap, vlMapDrawLineAction) => {
                cy.wrap(vlMap.ready).then(() => {
                    expect(vlMapDrawLineAction.action.options.measure).to.deep.equal({ types: [] });
                });
            },
        );
    });

    it('should pass the measure types to the action', () => {
        cy.mount(html`
            <vl-map>
                <vl-map-features-layer>
                    <vl-map-draw-line-action default-active measure="segment total"></vl-map-draw-line-action>
                </vl-map-features-layer>
            </vl-map>
        `);
        cy.runTestFor2<VlMap, VlMapDrawLineAction>(
            'vl-map',
            'vl-map-draw-line-action',
            (vlMap, vlMapDrawLineAction) => {
                cy.wrap(vlMap.ready).then(() => {
                    expect(vlMapDrawLineAction.action.options.measure.types).to.deep.equal(['segment', 'total']);
                });
            },
        );
    });

    it('should keep the measure tooltip inside the map at the top and right edge', () => {
        cy.mount(mapDrawLineActionMeasure);
        cy.runTestFor2<VlMap, VlMapDrawLineAction>(
            'vl-map',
            'vl-map-draw-line-action',
            (vlMap, vlMapDrawLineAction) => {
                cy.wrap(vlMap.ready).then(() => {
                    const [width, height] = vlMap.map.getSize();
                    const pointer = { pointerId: 1, pointerType: 'mouse', button: 0, eventConstructor: 'PointerEvent' };
                    // De kaart activeert een actie pas na een vertraging: eerder klikken tekent niets.
                    cy.wrap(vlMapDrawLineAction.action.drawInteraction).invoke('getActive').should('be.true');
                    cy.get('vl-map').shadow().find('.ol-viewport').as('viewport');
                    cy.get('@viewport').trigger('pointerdown', width / 2, height / 2, pointer);
                    cy.get('@viewport').trigger('pointerup', width / 2, height / 2, pointer);
                    // Draw negeert de eerste beweging na een klik.
                    cy.get('@viewport').trigger('pointermove', width - 50, 50, pointer);
                    cy.get('@viewport').trigger('pointermove', width - 5, 5, pointer);
                    cy.get('vl-map')
                        .shadow()
                        .find('.measure-tooltip')
                        .should(($tooltip) => {
                            const tooltip = $tooltip[0].getBoundingClientRect();
                            const map = vlMap.map.getViewport().getBoundingClientRect();
                            expect(tooltip.width).to.be.greaterThan(0);
                            expect(tooltip.top).to.be.at.least(map.top);
                            expect(tooltip.right).to.be.at.most(map.right);
                        });
                });
            },
        );
    });

    it('snapping is properly configured if there are layers and pixel tolerance', () => {
        cy.mount(mapDrawLineActionSnappingWfsLayersFixture);
        cy.runTestFor2<VlMap, VlMapDrawLineAction>(
            'vl-map',
            'vl-map-draw-line-action',
            (vlMap, vlMapDrawLineAction) => {
                cy.wrap(vlMap.ready).then(() => {
                    const drawActionOptions = vlMapDrawLineAction.action.options;
                    expect(drawActionOptions.snapping.pixelTolerance).to.equal('1000');
                    expect(drawActionOptions.snapping.node).to.equal(false);
                    expect(drawActionOptions.snapping.vertex).to.equal(false);
                    expect(drawActionOptions.snapping.layer instanceof VlCompositeVectorLayer).to.equal(true);
                    expect(drawActionOptions.snapping.layer.getSource() instanceof VlCompositeVectorSource).to.equal(
                        true
                    );
                    cy.runTestFor<VlMapWfsLayer>(`#stromendwater`, (stromendWaterLayer) => {
                        expect(drawActionOptions.snapping.layer.getSource().sources[0]).to.equal(
                            stromendWaterLayer._layer.getSource()
                        );
                        expect(drawActionOptions.snapping.layer.getStyle()).to.equal(stromendWaterLayer.style);
                    });
                    cy.runTestFor<VlMapWfsLayer>(`#stilstaandwater`, (stilstaandWaterLayer) => {
                        expect(drawActionOptions.snapping.layer.getSource().sources[1]).to.equal(
                            stilstaandWaterLayer._layer.getSource()
                        );
                    });
                });
            }
        );
    });
});
