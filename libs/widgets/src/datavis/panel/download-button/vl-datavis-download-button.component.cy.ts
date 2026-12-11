import { registerWebComponents } from '@domg-wc/common';
import { VlTextComponent, VlTitleComponent } from '@domg-wc/components/atom';
import { html } from 'lit';
import { VlChartLineComponent } from '../../chart/chart-line/vl-chart-line.component';
import type { ChartModel, ChartSeries } from '../../models/chart.model';
import { VlDatavisPanelComponent } from '../panel/vl-datavis-panel.component';

registerWebComponents([VlDatavisPanelComponent, VlChartLineComponent, VlTitleComponent, VlTextComponent]);

const buildSeries = (name: string, y: number[]): ChartSeries => ({
    name,
    x: Float64Array.from([2020, 2021, 2022]),
    y: Float64Array.from(y),
});

const buildModel = (sources = [{ title: 'Vlaamse Milieumaatschappij' }]): ChartModel => ({
    meta: {
        sources,
        x: { type: 'number', title: 'Jaar' },
        y: { type: 'number', title: 'Magnetische veldsterkte', unit: 'µT' },
    },
    series: [buildSeries('Obscurionweg 91', [0.66, 0.71, 0.64])],
});

const inPanel = (selector: string) => cy.get('vl-datavis-panel').shadow().find(selector);
const defaultRow = () => inPanel('vl-datavis-control-bar');
const clickControl = (control: Cypress.Chainable<JQuery<HTMLElement>>) =>
    control.shadow().find('vl-button, vl-link').shadow().find('button').should('be.visible').click({ force: true });

/** Vangt het bestand dat `downloadFile` de browser laat bewaren: de blob en de bestandsnaam van de link. */
const catchDownloads = () =>
    cy.window().then((win) => {
        cy.spy(win.URL, 'createObjectURL').as('createObjectURL');
        cy.stub(win.HTMLAnchorElement.prototype, 'click').as('linkClick');
    });

describe('cypress-component - widgets - vl-datavis-download-button', () => {
    it('should save the numbers as CSV, named after the title', () => {
        cy.mount(
            html`<vl-datavis-panel>
                <vl-title type="h3" slot="title">Veldsterkte: Obscurionweg</vl-title>
                <vl-chart-line .model=${buildModel()}></vl-chart-line>
            </vl-datavis-panel>`,
        );
        catchDownloads();

        clickControl(inPanel('.explanations > vl-accordion').find('vl-datavis-download-button'));

        cy.get('@linkClick').should('have.been.calledOnce');
        cy.get<sinon.SinonStub>('@linkClick').then((click) => {
            expect((click.firstCall.thisValue as HTMLAnchorElement).download).to.equal('Veldsterkte- Obscurionweg.csv');
        });
        cy.get<sinon.SinonSpy>('@createObjectURL')
            .then((createObjectURL) => (createObjectURL.firstCall.args[0] as Blob).text())
            .should('contain', '"Jaar","Obscurionweg 91 (µT)"')
            .and('contain', '2021,0.71');
    });

    it('should save the chart as PNG, named after the title', () => {
        cy.mount(
            html`<vl-datavis-panel>
                <vl-title type="h3" slot="title">Veldsterkte per meetpunt</vl-title>
                <vl-chart-line .model=${buildModel()}></vl-chart-line>
            </vl-datavis-panel>`,
        );
        catchDownloads();

        clickControl(defaultRow().find('vl-datavis-download-button'));

        cy.get('@linkClick', { timeout: 10000 }).should('have.been.calledOnce');
        cy.get<sinon.SinonStub>('@linkClick').then((click) => {
            expect((click.firstCall.thisValue as HTMLAnchorElement).download).to.equal('Veldsterkte per meetpunt.png');
        });
        cy.get<sinon.SinonSpy>('@createObjectURL').then((createObjectURL) => {
            // Plotly maakt onderweg zelf een object-URL voor de svg; de PNG is de laatste.
            expect((createObjectURL.lastCall.args[0] as Blob).type).to.equal('image/png');
        });
    });

    it('should put the subtitle on the PNG', () => {
        cy.spy(VlChartLineComponent.prototype, 'buildPng').as('buildPng');
        cy.mount(
            html`<vl-datavis-panel>
                <vl-title type="h3" slot="title">Veldsterkte per meetpunt</vl-title>
                <vl-text annotation slot="subtitle">Jaargemiddelde, 2020-2022</vl-text>
                <vl-chart-line .model=${buildModel()}></vl-chart-line>
            </vl-datavis-panel>`,
        );
        catchDownloads();

        clickControl(defaultRow().find('vl-datavis-download-button'));

        cy.get('@buildPng').should('have.been.calledWith', 'Veldsterkte per meetpunt', 'Jaargemiddelde, 2020-2022');
    });

    it('should put the last update and the footnote under the source on the PNG', () => {
        cy.spy(VlChartLineComponent.prototype, 'buildPng').as('buildPng');
        const model = buildModel();
        model.meta.lastUpdated = Date.parse('2025-03-14T09:30:00+01:00');
        cy.mount(
            html`<vl-datavis-panel show-last-updated>
                <vl-chart-line .model=${model}></vl-chart-line>
                <vl-text annotation small slot="footnote">* Gemeten op 1 m hoogte.</vl-text>
            </vl-datavis-panel>`,
        );
        catchDownloads();

        clickControl(defaultRow().find('vl-datavis-download-button'));

        cy.get('@buildPng')
            .its('firstCall.args.2')
            .should('have.length', 2)
            .then(([lastUpdated, footnote]) => {
                expect(lastUpdated).to.match(/^Laatst bijgewerkt: 14 mrt 2025/);
                expect(footnote).to.equal('* Gemeten op 1 m hoogte.');
            });
    });

    it('should take the title as it reads at the moment of the click', () => {
        cy.mount(
            html`<vl-datavis-panel>
                <vl-title type="h3" slot="title">Veldsterkte</vl-title>
                <vl-chart-line .model=${buildModel()}></vl-chart-line>
            </vl-datavis-panel>`,
        );
        catchDownloads();
        // Tekst die verandert in een slot, meldt geen slotchange.
        cy.get('vl-title').then(($title) => ($title[0].textContent = 'Veldsterkte in 2021'));

        clickControl(inPanel('.explanations > vl-accordion').find('vl-datavis-download-button'));

        cy.get<sinon.SinonStub>('@linkClick').should(($click) => {
            expect(($click.firstCall.thisValue as HTMLAnchorElement).download).to.equal('Veldsterkte in 2021.csv');
        });
    });

    it('should read a title that a wrapping component passes on through its own slot', () => {
        const tag = `vl-test-chart-card-${Date.now()}`;
        customElements.define(
            tag,
            class extends HTMLElement {
                connectedCallback() {
                    this.attachShadow({ mode: 'open' }).innerHTML =
                        '<vl-datavis-panel><slot name="title" slot="title"></slot><slot></slot></vl-datavis-panel>';
                }
            },
        );
        cy.document().then((document) => {
            const card = document.createElement(tag);
            card.innerHTML = '<vl-title type="h3" slot="title">Veldsterkte doorgegeven</vl-title>';
            const chart = document.createElement('vl-chart-line') as VlChartLineComponent;
            chart.model = buildModel();
            card.append(chart);
            document.querySelector('[data-cy-root]')?.replaceChildren(card);
        });
        catchDownloads();

        cy.get(tag)
            .shadow()
            .find('vl-datavis-panel')
            .shadow()
            .find('.explanations > vl-accordion vl-datavis-download-button')
            .shadow()
            .find('vl-button, vl-link')
            .shadow()
            .find('button')
            .should('be.visible')
            .click({ force: true });

        cy.get<sinon.SinonStub>('@linkClick').should(($click) => {
            expect(($click.firstCall.thisValue as HTMLAnchorElement).download).to.equal('Veldsterkte doorgegeven.csv');
        });
    });

    it('should name the file "grafiek" without a title', () => {
        cy.mount(html`<vl-datavis-panel><vl-chart-line .model=${buildModel()}></vl-chart-line></vl-datavis-panel>`);
        catchDownloads();

        clickControl(inPanel('.explanations > vl-accordion').find('vl-datavis-download-button'));

        cy.get<sinon.SinonStub>('@linkClick').should(($click) => {
            expect(($click.firstCall.thisValue as HTMLAnchorElement).download).to.equal('grafiek.csv');
        });
    });
});

describe('cypress-component - widgets - vl-datavis-download-button - accessibility', () => {
    it('should be accessible', () => {
        cy.mount(html`<vl-datavis-panel><vl-chart-line .model=${buildModel()}></vl-chart-line></vl-datavis-panel>`);
        cy.get('vl-datavis-panel').shadow().find('vl-datavis-download-button').should('exist');
        cy.injectAxe();

        cy.checkA11y('vl-datavis-panel');
    });
});
