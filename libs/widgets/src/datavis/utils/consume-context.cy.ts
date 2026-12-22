import { registerWebComponents } from '@domg-wc/common';
import { html, unsafeStatic } from 'lit/static-html.js';
import { VlChartLineComponent } from '../chart/chart-line/vl-chart-line.component';
import { VlDatavisAboutComponent } from '../panel/about/vl-datavis-about.component';
import { VlDatavisPanelComponent } from '../panel/panel/vl-datavis-panel.component';
import type { ChartModel } from '../models/chart.model';
import {
    buildMockObservations,
    buildMockThing,
    MOCK_OBSERVATIONS_PATH,
    MOCK_THING_PATH,
    MOCK_THING_SRC,
} from '../source/sensorthings.mock';
import { VlDatavisComponent } from '../vl-datavis.component';

registerWebComponents([VlChartLineComponent, VlDatavisAboutComponent]);

// Een pagina kan de grafiek registreren vóór de bron of het panel. Een eigen tag bootst dat na: de provider bestaat
// pas nadat de grafiek al verbonden is. Elke poging krijgt een nieuwe tag, anders slaagt een herhaalde test omdat de
// tag dan al bestaat.
let attempt = 0;
const lateTag = (name: string) => `vl-late-${name}-${++attempt}`;

const KEY = '2bee1b5e-c3c4-59bb-8d9a-742d3002d34e';

const MODEL: ChartModel = {
    meta: {
        sources: [{ title: 'Vlaamse Milieumaatschappij', metadataId: KEY }],
        x: { type: 'number' },
        y: { type: 'number', unit: 'µT' },
    },
    series: [{ name: 'Gent', x: Float64Array.from([2020, 2021]), y: Float64Array.from([0.66, 0.71]) }],
};

describe('cypress-component - widgets - consumeContext', () => {
    it('should give the chart the data of a source that is registered after the chart', () => {
        cy.intercept({ method: 'GET', pathname: MOCK_THING_PATH }, buildMockThing());
        cy.intercept({ method: 'GET', pathname: MOCK_OBSERVATIONS_PATH }, (request) =>
            request.reply(buildMockObservations(request.url)),
        ).as('source');
        const tag = lateTag('datavis');
        cy.mount(
            html`<${unsafeStatic(tag)} src=${MOCK_THING_SRC} period="7d">
                <vl-chart-line></vl-chart-line>
            </${unsafeStatic(tag)}>`,
        );

        cy.get('vl-chart-line').shadow().find('.plot .main-svg').should('not.exist');
        cy.then(() => customElements.define(tag, class extends VlDatavisComponent {}));

        cy.wait('@source');
        cy.get('vl-chart-line').shadow().find('.plot .main-svg').should('exist');
    });

    it('should give the parts of a panel the state of a panel that is registered after them', () => {
        const tag = lateTag('panel');
        cy.mount(
            html`<${unsafeStatic(tag)}>
                <vl-chart-line .model=${MODEL}></vl-chart-line>
                <vl-datavis-about></vl-datavis-about>
            </${unsafeStatic(tag)}>`,
        );

        cy.then(() => customElements.define(tag, class extends VlDatavisPanelComponent {}));

        cy.get('vl-datavis-about').shadow().find('dd').should('contain.text', KEY);
    });
});
