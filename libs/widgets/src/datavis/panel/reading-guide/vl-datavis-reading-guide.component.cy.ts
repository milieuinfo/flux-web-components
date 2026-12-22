import { registerWebComponents } from '@domg-wc/common';
import { html, render } from 'lit';
import { VlChartLineComponent } from '../../chart/chart-line/vl-chart-line.component';
import type { ChartModel } from '../../models/chart.model';
import { VlDatavisPanelComponent } from '../panel/vl-datavis-panel.component';

registerWebComponents([VlDatavisPanelComponent, VlChartLineComponent]);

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

const accordionOf = (part: Cypress.Chainable<JQuery<HTMLElement>>) => part.shadow().find('vl-accordion');

describe('cypress-component - widgets - vl-datavis-reading-guide', () => {
    it('should show the text of the author in an accordion below the chart', () => {
        cy.mount(
            html`<vl-datavis-panel>
                <vl-chart-line .model=${buildModel()}></vl-chart-line>
                <vl-datavis-reading-guide><p>Elke lijn is een meetpunt.</p></vl-datavis-reading-guide>
            </vl-datavis-panel>`,
        );

        accordionOf(cy.get('vl-datavis-reading-guide')).should('have.attr', 'toggle-text', 'Hoe lees je deze grafiek?');
        cy.get('vl-datavis-reading-guide p').should('have.text', 'Elke lijn is een meetpunt.');
        cy.get('vl-datavis-reading-guide').should('have.attr', 'slot', 'explanations');
    });

    it('should show nothing without text', () => {
        cy.mount(
            html`<vl-datavis-panel>
                <vl-chart-line .model=${buildModel()}></vl-chart-line>
                <vl-datavis-reading-guide></vl-datavis-reading-guide>
            </vl-datavis-panel>`,
        );

        accordionOf(cy.get('vl-datavis-reading-guide')).should('not.exist');
    });

    it('should show the text when it arrives after the data', () => {
        // Eerst een lege tekst, die Lit later invult.
        const model = buildModel();
        const mount = (text: string) =>
            cy.get('#place').then(($place) =>
                render(
                    html`<vl-datavis-panel>
                        <vl-chart-line .model=${model}></vl-chart-line>
                        <vl-datavis-reading-guide>${text}</vl-datavis-reading-guide>
                    </vl-datavis-panel>`,
                    $place[0],
                ),
            );
        cy.mount(html`<div id="place"></div>`);
        mount('');
        cy.get('vl-chart-line').shadow().find('.plot .main-svg').should('exist');
        accordionOf(cy.get('vl-datavis-reading-guide')).should('not.exist');

        mount('Elke lijn is een meetpunt.');

        accordionOf(cy.get('vl-datavis-reading-guide')).should('exist');
    });

    it('should show nothing while there is no chart', () => {
        cy.mount(
            html`<vl-datavis-panel>
                <vl-chart-line></vl-chart-line>
                <vl-datavis-reading-guide><p>Elke lijn is een meetpunt.</p></vl-datavis-reading-guide>
            </vl-datavis-panel>`,
        );

        accordionOf(cy.get('vl-datavis-reading-guide')).should('not.exist');
    });
});

describe('cypress-component - widgets - vl-datavis-reading-guide - accessibility', () => {
    it('should be accessible', () => {
        cy.mount(
            html`<vl-datavis-panel>
                <vl-chart-line .model=${buildModel()}></vl-chart-line>
                <vl-datavis-reading-guide><p>Elke lijn is een meetpunt.</p></vl-datavis-reading-guide>
            </vl-datavis-panel>`,
        );
        accordionOf(cy.get('vl-datavis-reading-guide')).should('exist');
        cy.injectAxe();

        cy.checkA11y('vl-datavis-reading-guide');
    });
});
