import { registerWebComponents } from '@domg-wc/common';
import { VlTextComponent, VlTitleComponent } from '@domg-wc/components/atom';
import { html, render } from 'lit';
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
        y: { type: 'number', title: 'Magnetische fluxdichtheid', unit: 'µT' },
    },
    series: [buildSeries('Obscurionweg 91', [0.66, 0.71, 0.64])],
});

const inPanel = (selector: string) => cy.get('vl-datavis-panel').shadow().find(selector);
const defaultRow = () => inPanel('.controls');
const clickControl = (control: Cypress.Chainable<JQuery<HTMLElement>>) =>
    control.shadow().find('vl-button, vl-link').shadow().find('button').should('be.visible').click({ force: true });

/** Vangt het bestand dat `downloadFile` de browser laat bewaren: de blob en de bestandsnaam van de link. */
const catchDownloads = () =>
    cy.window().then((win) => {
        cy.spy(win.URL, 'createObjectURL').as('createObjectURL');
        cy.stub(win.HTMLAnchorElement.prototype, 'click').as('linkClick');
    });

describe('cypress-component - widgets - vl-datavis-download-button', () => {
    it('should save the numbers as CSV, named after the heading', () => {
        cy.mount(
            html`<vl-datavis-panel heading="Veldsterkte: Obscurionweg">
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

    it('should save the chart as PNG, named after the heading', () => {
        cy.mount(
            html`<vl-datavis-panel heading="Veldsterkte per meetpunt">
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

    it('should save the chart as PNG when the chart sits in a shadow root of its own component', () => {
        cy.spy(VlChartLineComponent.prototype, 'buildPng').as('buildPng');
        cy.mount(
            html`<vl-datavis-panel heading="Veldsterkte per meetpunt"><div id="wrapper"></div></vl-datavis-panel>`,
        );
        // Zoals een eigen component in een app: de grafiek staat in haar shadow root.
        cy.get('#wrapper').then(($wrapper) => {
            render(
                html`<vl-chart-line .model=${buildModel()}></vl-chart-line>`,
                $wrapper[0].attachShadow({ mode: 'open' }),
            );
        });
        catchDownloads();

        clickControl(defaultRow().find('vl-datavis-download-button'));

        cy.get('@buildPng').should('have.been.calledOnce');
        cy.get('@linkClick', { timeout: 10000 }).should('have.been.calledOnce');
    });

    it('should put the subheading on the PNG', () => {
        cy.spy(VlChartLineComponent.prototype, 'buildPng').as('buildPng');
        cy.mount(
            html`<vl-datavis-panel heading="Veldsterkte per meetpunt" subheading="Jaargemiddelde, 2020-2022">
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

    it('should take the heading as it reads at the moment of the click', () => {
        cy.mount(
            html`<vl-datavis-panel heading="Veldsterkte">
                <vl-chart-line .model=${buildModel()}></vl-chart-line>
            </vl-datavis-panel>`,
        );
        catchDownloads();
        cy.get('vl-datavis-panel').invoke('attr', 'heading', 'Veldsterkte in 2021');

        clickControl(inPanel('.explanations > vl-accordion').find('vl-datavis-download-button'));

        cy.get<sinon.SinonStub>('@linkClick').should(($click) => {
            expect(($click.firstCall.thisValue as HTMLAnchorElement).download).to.equal('Veldsterkte in 2021.csv');
        });
    });

    it('should name the file after what is measured without heading', () => {
        cy.mount(html`<vl-datavis-panel><vl-chart-line .model=${buildModel()}></vl-chart-line></vl-datavis-panel>`);
        catchDownloads();

        clickControl(inPanel('.explanations > vl-accordion').find('vl-datavis-download-button'));

        cy.get<sinon.SinonStub>('@linkClick').should(($click) => {
            expect(($click.firstCall.thisValue as HTMLAnchorElement).download).to.equal(
                'Magnetische fluxdichtheid.csv',
            );
        });
    });

    it('should name the file "grafiek" without any title', () => {
        const model = buildModel();
        const untitled = { ...model, meta: { ...model.meta, y: { ...model.meta.y, title: undefined } } };
        cy.mount(html`<vl-datavis-panel><vl-chart-line .model=${untitled}></vl-chart-line></vl-datavis-panel>`);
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
