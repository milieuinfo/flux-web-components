import { registerWebComponents } from '@domg-wc/common';
import { html } from 'lit';
import { VlChartLineComponent } from '../../chart/chart-line/vl-chart-line.component';
import type { ChartModel } from '../../models/chart.model';
import { VlDatavisPanelComponent } from './vl-datavis-panel.component';

registerWebComponents([VlDatavisPanelComponent, VlChartLineComponent]);

const KEY = '2bee1b5e-c3c4-59bb-8d9a-742d3002d34e';

/** Met `metadataId` heeft de bron een sleutel: dan vertelt "Over deze data" meer dan de bronregel. De titel staat
 *  er al, dus de grafiek vraagt de catalogus niets. */
const buildModel = ({
    unitInfo,
    isOpenData,
    metadataId,
}: { unitInfo?: string; isOpenData?: boolean; metadataId?: string } = {}): ChartModel => ({
    meta: {
        sources: [{ title: 'Vlaamse Milieumaatschappij', href: 'https://www.vmm.be', metadataId }],
        isOpenData,
        x: { type: 'number', title: 'Jaar' },
        y: { type: 'number', title: 'Magnetische fluxdichtheid', unit: 'µT', unitInfo },
    },
    series: [{ name: 'Obscurionweg 91', x: Float64Array.from([2020, 2021]), y: Float64Array.from([0.66, 0.71]) }],
});

/** De uitleggen in de volgorde op het scherm: standaardblokken in de shadow DOM, die van de auteur in de slot. */
const shouldShowExplanations = (expected: string[]) =>
    cy
        .get('vl-datavis-panel')
        .shadow()
        .find('.explanations')
        .should(($explanations) => {
            const parts = Array.from($explanations[0].children).flatMap((child) =>
                child instanceof HTMLSlotElement ? child.assignedElements() : [child],
            );
            // De tabel is een vl-accordion in het panel zelf; de andere uitleggen hebben er een in hun shadow DOM.
            const accordionOf = (part: Element) =>
                part.localName === 'vl-accordion' ? part : part.shadowRoot?.querySelector('vl-accordion');
            const texts = parts.map((part) => accordionOf(part)?.getAttribute('toggle-text')).filter(Boolean);
            expect(texts).to.deep.equal(expected);
        });

describe('cypress-component - widgets - vl-datavis-panel - explanations zone', () => {
    it('should always place the explanations below the chart, in the order of the author', () => {
        cy.mount(
            html`<vl-datavis-panel>
                <vl-datavis-about><p>Extra uitleg.</p></vl-datavis-about>
                <vl-datavis-reading-guide><p>Elke lijn is een meetpunt.</p></vl-datavis-reading-guide>
                <vl-chart-line .model=${buildModel()}></vl-chart-line>
            </vl-datavis-panel>`,
        );

        shouldShowExplanations(['Bekijk de cijfers', 'Over deze data', 'Hoe lees je deze grafiek?']);
        cy.get('vl-datavis-panel > vl-chart-line').then(($chart) => {
            cy.get('vl-datavis-panel > vl-datavis-about').should(($about) => {
                expect($about[0].getBoundingClientRect().top).to.be.at.least($chart[0].getBoundingClientRect().bottom);
            });
        });
    });

    it('should put the default table first and the default about last', () => {
        cy.mount(
            html`<vl-datavis-panel>
                <vl-chart-line .model=${buildModel({ metadataId: KEY })}></vl-chart-line>
                <vl-datavis-reading-guide><p>Elke lijn is een meetpunt.</p></vl-datavis-reading-guide>
            </vl-datavis-panel>`,
        );

        shouldShowExplanations(['Bekijk de cijfers', 'Hoe lees je deze grafiek?', 'Over deze data']);
    });

    it('should leave the slot alone when the author chose one', () => {
        cy.mount(
            html`<vl-datavis-panel>
                <vl-chart-line .model=${buildModel()}></vl-chart-line>
                <vl-datavis-reading-guide slot="filters"><p>Elke lijn is een meetpunt.</p></vl-datavis-reading-guide>
            </vl-datavis-panel>`,
        );

        cy.get('vl-datavis-reading-guide').should('have.attr', 'slot', 'filters');
    });

    it('should not move a part that is not in a panel', () => {
        cy.mount(
            html`<div>
                <vl-datavis-reading-guide><p>Los</p></vl-datavis-reading-guide>
            </div>`,
        );

        cy.get('vl-datavis-reading-guide').should('not.have.attr', 'slot');
    });
});
