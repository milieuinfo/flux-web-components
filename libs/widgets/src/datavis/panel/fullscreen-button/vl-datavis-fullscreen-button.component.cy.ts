import { registerWebComponents } from '@domg-wc/common';
import { html, render } from 'lit';
import { VlChartLineComponent } from '../../chart/chart-line/vl-chart-line.component';
import type { ChartModel, ChartSeries } from '../../models/chart.model';
import { VlDatavisPanelComponent } from '../panel/vl-datavis-panel.component';

registerWebComponents([VlDatavisPanelComponent, VlChartLineComponent]);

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
const iconButtonOf = (control: Cypress.Chainable<JQuery<HTMLElement>>) => control.shadow().find('vl-button');
const clickControl = (control: Cypress.Chainable<JQuery<HTMLElement>>) =>
    control.shadow().find('vl-button, vl-link').shadow().find('button').should('be.visible').click({ force: true });

describe('cypress-component - widgets - vl-datavis-fullscreen-button', () => {
    it('should make the whole panel fullscreen', () => {
        cy.mount(html`<vl-datavis-panel><vl-chart-line .model=${buildModel()}></vl-chart-line></vl-datavis-panel>`);
        cy.get('vl-datavis-panel').then(($panel) => {
            cy.stub($panel[0], 'requestFullscreen').as('requestFullscreen').resolves();
        });

        clickControl(defaultRow().find('vl-datavis-fullscreen-button'));

        cy.get('@requestFullscreen').should('have.been.calledOnce');
    });

    it('should offer to leave fullscreen while the panel is fullscreen', () => {
        cy.mount(html`<vl-datavis-panel><vl-chart-line .model=${buildModel()}></vl-chart-line></vl-datavis-panel>`);
        // Echte fullscreen vraagt een klik van de gebruiker; hier doen we alsof de browser het panel schermvullend maakte.
        cy.document().then((doc) => {
            cy.get('vl-datavis-panel').then(($panel) => {
                Object.defineProperty(doc, 'fullscreenElement', { configurable: true, get: () => $panel[0] });
                doc.dispatchEvent(new Event('fullscreenchange'));
            });
        });

        iconButtonOf(defaultRow().find('vl-datavis-fullscreen-button'))
            .should('have.attr', 'label', 'Grafiek verkleinen')
            .and('have.attr', 'icon', 'shrink');

        cy.document().then((doc) => {
            delete (doc as { fullscreenElement?: Element }).fullscreenElement;
            doc.dispatchEvent(new Event('fullscreenchange'));
        });
        iconButtonOf(defaultRow().find('vl-datavis-fullscreen-button')).should(
            'have.attr',
            'label',
            'Grafiek vergroten',
        );
    });

    it('should offer to leave fullscreen while the panel is fullscreen inside a shadow root', () => {
        // Zoals in een Lit-app: het panel staat in de shadow root van een andere component.
        cy.mount(html`<div id="host"></div>`);
        cy.get('#host').then(($host) => {
            const shadowRoot = $host[0].attachShadow({ mode: 'open' });
            render(
                html`<vl-datavis-panel><vl-chart-line .model=${buildModel()}></vl-chart-line></vl-datavis-panel>`,
                shadowRoot,
            );
        });
        const panel = () => cy.get('#host').shadow().find('vl-datavis-panel');
        cy.document().then((doc) => {
            panel().then(($panel) => {
                const shadowRoot = $panel[0].getRootNode() as ShadowRoot;
                Object.defineProperty(doc, 'fullscreenElement', { configurable: true, get: () => shadowRoot.host });
                Object.defineProperty(shadowRoot, 'fullscreenElement', { configurable: true, get: () => $panel[0] });
                doc.dispatchEvent(new Event('fullscreenchange'));
            });
        });

        iconButtonOf(panel().shadow().find('.controls vl-datavis-fullscreen-button'))
            .should('have.attr', 'label', 'Grafiek verkleinen')
            .and('have.attr', 'icon', 'shrink');

        cy.document().then((doc) => {
            delete (doc as { fullscreenElement?: Element }).fullscreenElement;
        });
    });
});

describe('cypress-component - widgets - vl-datavis-fullscreen-button - accessibility', () => {
    it('should be accessible', () => {
        cy.mount(html`<vl-datavis-panel><vl-chart-line .model=${buildModel()}></vl-chart-line></vl-datavis-panel>`);
        cy.get('vl-datavis-panel').shadow().find('vl-datavis-fullscreen-button').should('exist');
        cy.injectAxe();

        cy.checkA11y('vl-datavis-panel');
    });
});
