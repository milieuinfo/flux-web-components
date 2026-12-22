import { registerWebComponents } from '@domg-wc/common';
import { html } from 'lit';
import { VlChartLineComponent } from '../../chart/chart-line/vl-chart-line.component';
import type { ChartModel } from '../../models/chart.model';
import { VlDatavisPanelComponent } from '../panel/vl-datavis-panel.component';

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

const accordionOf = (part: Cypress.Chainable<JQuery<HTMLElement>>) => part.shadow().find('vl-accordion');
const defaultAbout = () => cy.get('vl-datavis-panel').shadow().find('vl-datavis-about');

describe('cypress-component - widgets - vl-datavis-about', () => {
    it('should be added by the panel when a source has a key, without explaining the unit again', () => {
        cy.mount(
            html`<vl-datavis-panel>
                <vl-chart-line .model=${buildModel({ metadataId: KEY, unitInfo: 'microtesla' })}></vl-chart-line>
            </vl-datavis-panel>`,
        );

        accordionOf(defaultAbout()).should('have.attr', 'toggle-text', 'Over deze data');
        defaultAbout().shadow().find('dd').eq(1).should('have.text', KEY);
        defaultAbout().shadow().should('not.contain.text', 'microtesla');
    });

    it('should give every source its own list, and the panel one of its own', () => {
        const model = buildModel({ metadataId: KEY });
        model.meta.sources.push({ title: 'Departement Omgeving' });
        cy.mount(
            html`<vl-datavis-panel>
                <vl-chart-line .model=${model}></vl-chart-line>
            </vl-datavis-panel>`,
        );

        defaultAbout()
            .shadow()
            .find('dl')
            .then(($lists) =>
                expect($lists.toArray().map((dl) => dl.querySelector('dt')?.textContent)).to.deep.equal([
                    'Bron 1',
                    'Bron 2',
                    'Eenheid',
                ]),
            );
    });

    it('should not be added when the source line already says everything', () => {
        cy.mount(
            html`<vl-datavis-panel>
                <vl-chart-line .model=${buildModel({ isOpenData: true, unitInfo: 'microtesla' })}></vl-chart-line>
            </vl-datavis-panel>`,
        );

        cy.get('vl-datavis-panel').shadow().find('.explanations > vl-accordion').should('exist');
        defaultAbout().should('not.exist');
    });

    it('should show the source with its link and the open data mention from meta', () => {
        cy.mount(
            html`<vl-datavis-panel>
                <vl-chart-line .model=${buildModel({ isOpenData: true })}></vl-chart-line>
                <vl-datavis-about></vl-datavis-about>
            </vl-datavis-panel>`,
        );

        cy.get('vl-datavis-about')
            .shadow()
            .find('dt')
            .then(($terms) =>
                expect($terms.toArray().map((dt) => dt.textContent)).to.deep.equal(['Bron', 'Eenheid', 'Open data']),
            );
        cy.get('vl-datavis-about').shadow().find('vl-link').first().should('have.attr', 'href', 'https://www.vmm.be');
    });

    it('should put the text of the author below what meta says, instead of the default block', () => {
        cy.mount(
            html`<vl-datavis-panel>
                <vl-chart-line .model=${buildModel({ unitInfo: 'microtesla' })}></vl-chart-line>
                <vl-datavis-about><p>De meetpunten staan langs hoogspanningslijnen.</p></vl-datavis-about>
            </vl-datavis-panel>`,
        );

        defaultAbout().should('not.exist');
        cy.get('vl-datavis-about p').should('have.text', 'De meetpunten staan langs hoogspanningslijnen.');
        cy.get('vl-datavis-about').then(($about) => {
            cy.get('vl-datavis-about')
                .shadow()
                .find('dl')
                .should(($list) => {
                    expect($list[0].getBoundingClientRect().bottom).to.be.at.most(
                        $about.find('p')[0].getBoundingClientRect().top,
                    );
                });
        });
    });
});

describe('cypress-component - widgets - vl-datavis-about - accessibility', () => {
    it('should be accessible', () => {
        cy.mount(
            html`<vl-datavis-panel>
                <vl-chart-line .model=${buildModel({ metadataId: KEY, isOpenData: true })}></vl-chart-line>
                <vl-datavis-reading-guide><p>Elke lijn is een meetpunt.</p></vl-datavis-reading-guide>
            </vl-datavis-panel>`,
        );
        defaultAbout().should('exist');
        cy.injectAxe();

        cy.checkA11y('vl-datavis-panel');
    });
});
