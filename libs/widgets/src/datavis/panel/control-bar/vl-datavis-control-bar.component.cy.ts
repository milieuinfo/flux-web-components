import { registerWebComponents } from '@domg-wc/common';
import { VlTitleComponent } from '@domg-wc/components/atom';
import { html } from 'lit';
import { VlChartLineComponent } from '../../chart/chart-line/vl-chart-line.component';
import type { ChartModel, ChartSeries } from '../../models/chart.model';
import { VlDatavisPanelComponent } from '../panel/vl-datavis-panel.component';

registerWebComponents([VlDatavisPanelComponent, VlChartLineComponent, VlTitleComponent]);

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
const iconButtonOf = (control: Cypress.Chainable<JQuery<HTMLElement>>) => control.shadow().find('vl-button');
const linkOf = (control: Cypress.Chainable<JQuery<HTMLElement>>) => control.shadow().find('vl-link');

describe('cypress-component - widgets - vl-datavis-control-bar - default row', () => {
    it('should show a PNG download and fullscreen above the chart', () => {
        cy.mount(html`<vl-datavis-panel><vl-chart-line .model=${buildModel()}></vl-chart-line></vl-datavis-panel>`);

        iconButtonOf(defaultRow().find('vl-datavis-download-button'))
            .should('have.attr', 'label', 'Download grafiek (PNG)')
            .and('have.attr', 'ghost');
        iconButtonOf(defaultRow().find('vl-datavis-fullscreen-button')).should(
            'have.attr',
            'label',
            'Grafiek vergroten',
        );
    });

    it('should name an icon button for a screen reader and show the name in a tooltip', () => {
        cy.mount(html`<vl-datavis-panel><vl-chart-line .model=${buildModel()}></vl-chart-line></vl-datavis-panel>`);

        const download = () => defaultRow().find('vl-datavis-download-button');
        iconButtonOf(download()).shadow().find('button').should('have.attr', 'aria-label', 'Download grafiek (PNG)');
        download()
            .shadow()
            .find('vl-tooltip')
            .should('have.text', 'Download grafiek (PNG)')
            .and('have.attr', 'type', 'label');
    });

    it('should show the text next to the icon with show-label', () => {
        cy.mount(
            html`<vl-datavis-panel>
                <vl-datavis-control-bar
                    ><vl-datavis-download-button format="png" show-label></vl-datavis-download-button
                ></vl-datavis-control-bar>
                <vl-chart-line .model=${buildModel()}></vl-chart-line>
            </vl-datavis-panel>`,
        );

        linkOf(cy.get('vl-datavis-control-bar > vl-datavis-download-button')).should(
            'contain.text',
            'Download grafiek (PNG)',
        );
    });

    it('should put the controls next to the title, the default buttons after those of the author', () => {
        cy.mount(
            html`<vl-datavis-panel>
                <vl-title type="h3" slot="title">Veldsterkte</vl-title>
                <vl-datavis-control-bar slot="controls"
                    ><vl-datavis-fullscreen-button></vl-datavis-fullscreen-button
                ></vl-datavis-control-bar>
                <vl-chart-line .model=${buildModel()}></vl-chart-line>
            </vl-datavis-panel>`,
        );

        inPanel('.header').children().should('have.length', 2).first().should('match', 'figcaption');
        inPanel('.header .controls').children().first().should('match', 'slot[name="controls"]');
    });

    it('should put the CSV download with the numbers, in the table', () => {
        cy.mount(html`<vl-datavis-panel><vl-chart-line .model=${buildModel()}></vl-chart-line></vl-datavis-panel>`);

        linkOf(inPanel('.explanations > vl-accordion').find('vl-datavis-download-button[format="csv"]')).should(
            'contain.text',
            'Download cijfers (CSV)',
        );
    });

    it('should keep its place but stay invisible while the chart loads', () => {
        cy.mount(html`<vl-datavis-panel><vl-chart-line></vl-chart-line></vl-datavis-panel>`);

        iconButtonOf(defaultRow().find('vl-datavis-download-button'))
            .should('not.be.visible')
            .and('have.attr', 'inert');
    });

    it('should hide the controls when there is nothing to show', () => {
        cy.mount(html`<vl-datavis-panel><vl-chart-line .model=${buildModel([])}></vl-chart-line></vl-datavis-panel>`);

        iconButtonOf(defaultRow().find('vl-datavis-download-button'))
            .should('not.be.visible')
            .and('have.attr', 'inert');
        iconButtonOf(defaultRow().find('vl-datavis-fullscreen-button'))
            .should('not.be.visible')
            .and('have.attr', 'inert');
    });
});

describe('cypress-component - widgets - vl-datavis-control-bar - own row', () => {
    it('should give PNG and CSV each their own icon, so they differ without the tooltip', () => {
        cy.mount(
            html`<vl-datavis-panel>
                <vl-datavis-control-bar>
                    <vl-datavis-download-button format="png"></vl-datavis-download-button>
                    <vl-datavis-download-button format="csv"></vl-datavis-download-button>
                </vl-datavis-control-bar>
                <vl-chart-line .model=${buildModel()}></vl-chart-line>
            </vl-datavis-panel>`,
        );

        iconButtonOf(cy.get('vl-datavis-download-button[format="png"]'))
            .invoke('attr', 'icon')
            .then((pngIcon) => {
                iconButtonOf(cy.get('vl-datavis-download-button[format="csv"]'))
                    .should('have.attr', 'icon')
                    .and('not.equal', pngIcon);
            });
    });

    it('should use the row of the author instead of the default row, in its order', () => {
        cy.mount(
            html`<vl-datavis-panel>
                <vl-datavis-control-bar>
                    <vl-datavis-fullscreen-button></vl-datavis-fullscreen-button>
                    <vl-datavis-download-button format="csv"></vl-datavis-download-button>
                </vl-datavis-control-bar>
                <vl-chart-line .model=${buildModel()}></vl-chart-line>
            </vl-datavis-panel>`,
        );

        defaultRow().should('not.exist');
        cy.get('vl-datavis-control-bar > *').then(($controls) => {
            expect($controls.toArray().map((control) => control.localName)).to.deep.equal([
                'vl-datavis-fullscreen-button',
                'vl-datavis-download-button',
            ]);
        });
        iconButtonOf(cy.get('vl-datavis-control-bar > vl-datavis-download-button')).should(
            'have.attr',
            'label',
            'Download cijfers (CSV)',
        );
    });

    it('should show no controls for an empty row', () => {
        cy.mount(
            html`<vl-datavis-panel>
                <vl-datavis-control-bar></vl-datavis-control-bar>
                <vl-chart-line .model=${buildModel()}></vl-chart-line>
            </vl-datavis-panel>`,
        );

        defaultRow().should('not.exist');
        cy.get('vl-datavis-panel vl-datavis-fullscreen-button').should('not.exist');
    });

    it('should show nothing outside a panel', () => {
        cy.mount(html`<vl-datavis-download-button></vl-datavis-download-button>`);

        linkOf(cy.get('vl-datavis-download-button')).should('not.exist');
    });
});

describe('cypress-component - widgets - vl-datavis-control-bar - accessibility', () => {
    it('should be accessible', () => {
        cy.mount(html`<vl-datavis-panel><vl-chart-line .model=${buildModel()}></vl-chart-line></vl-datavis-panel>`);
        defaultRow().should('exist');
        cy.injectAxe();

        cy.checkA11y('vl-datavis-panel');
    });
});
