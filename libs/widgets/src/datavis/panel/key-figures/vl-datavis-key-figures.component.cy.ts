import { registerWebComponents } from '@domg-wc/common';
import { ContextProvider } from '@lit/context';
import { html } from 'lit';
import { ref } from 'lit/directives/ref.js';
import { VlChartLineComponent } from '../../chart/chart-line/vl-chart-line.component';
import { VlChartReferenceComponent } from '../../chart/chart-reference/vl-chart-reference.component';
import type { ChartModel, ChartSeries } from '../../models/chart.model';
import { sourceContext } from '../../vl-datavis.context';
import { VlDatavisPanelComponent } from '../panel/vl-datavis-panel.component';
import { VlDatavisKeyFiguresComponent } from './vl-datavis-key-figures.component';

registerWebComponents([
    VlDatavisPanelComponent,
    VlChartLineComponent,
    VlChartReferenceComponent,
    VlDatavisKeyFiguresComponent,
]);

const DAY = new Date(2025, 11, 1);
const at = (hours: number, minutes = 0) => new Date(2025, 11, 1, hours, minutes).getTime();

const series = (name: string, y: number[]): ChartSeries => ({
    name,
    x: Float64Array.from([at(6), at(7, 35), at(8), at(9)]),
    y: Float64Array.from(y),
});

const buildModel = (allSeries: ChartSeries[]): ChartModel => ({
    meta: {
        sources: [{ title: 'Departement Omgeving' }],
        x: { type: 'time' },
        y: { type: 'number', title: 'Magnetische fluxdichtheid', unit: 'µT' },
    },
    series: allSeries,
});

const beringen = buildModel([series('Meetpunt Beringen', [0.62, 1.35, NaN, 0.87])]);

const keyFigures = () => cy.get('vl-datavis-key-figures').shadow();
const figureTexts = () =>
    keyFigures()
        .find('.figure')
        .then(($figures) => $figures.toArray().map((figure) => figure.textContent?.replace(/\s+/g, ' ').trim()));

/** Een bron met enkel een periode, zoals `vl-datavis` die deelt. */
const provideDay = (element?: Element) =>
    element &&
    new ContextProvider(element as HTMLElement, {
        context: sourceContext,
        initialValue: { dataState: { status: 'loading' }, streams: new Map(), period: { duration: '24h', end: DAY } },
    });

describe('cypress-component - widgets - vl-datavis-key-figures', () => {
    it('should mount in the key-figures zone of the panel', () => {
        cy.mount(html`<vl-datavis-panel>
            <vl-datavis-key-figures></vl-datavis-key-figures>
            <vl-chart-line .model=${beringen}></vl-chart-line>
        </vl-datavis-panel>`);

        cy.get('vl-datavis-key-figures').should('have.attr', 'slot', 'key-figures');
        cy.get('vl-datavis-panel')
            .shadow()
            .find('slot[name="key-figures"]')
            .then(($slot) => expect(($slot[0] as HTMLSlotElement).assignedElements()).to.have.length(1));
    });

    it('should show the highest value with its time and the average, without the gap', () => {
        cy.mount(html`<vl-datavis-panel>
            <vl-datavis-key-figures></vl-datavis-key-figures>
            <vl-chart-line .model=${beringen}></vl-chart-line>
        </vl-datavis-panel>`);

        figureTexts().should('deep.equal', [
            'Hoogste waarde 1,35 µT 1 dec 2025 om 07:35',
            'Gemiddelde 0,95 µT',
        ]);
        keyFigures().find('dt').should('have.length', 2);
    });

    it('should name the average of one day and give the time only', () => {
        cy.mount(html`<div ${ref(provideDay)}>
            <vl-datavis-panel>
                <vl-datavis-key-figures></vl-datavis-key-figures>
                <vl-chart-line .model=${beringen}></vl-chart-line>
            </vl-datavis-panel>
        </div>`);

        figureTexts().should('deep.equal', ['Hoogste waarde 1,35 µT om 07:35', 'Daggemiddelde 0,95 µT 1 dec 2025']);
        keyFigures().find('.period').should('not.be.visible');
    });

    it('should mark the figures as busy while the data loads, but show the year average', () => {
        cy.mount(html`<vl-datavis-panel>
            <vl-datavis-key-figures year-average="0.38"></vl-datavis-key-figures>
            <vl-chart-line></vl-chart-line>
        </vl-datavis-panel>`);

        keyFigures().find('.key-figures').should('have.attr', 'aria-busy', 'true');
        keyFigures().find('.number[aria-hidden="true"]').should('have.length', 2);
        keyFigures().find('.visually-hidden').first().should('have.text', 'laden');
        keyFigures().find('.number').then(($numbers) =>
            expect($numbers.toArray().map((number) => number.textContent)).to.deep.equal(['–', '–', '0,38']),
        );
    });

    it('should show the year average only with year-average, under its own label', () => {
        cy.mount(html`<vl-datavis-panel>
            <vl-datavis-key-figures year-average="0.38" year-average-label="Jaargemiddelde 2025"></vl-datavis-key-figures>
            <vl-chart-line .model=${beringen}></vl-chart-line>
        </vl-datavis-panel>`);

        keyFigures().find('dt').last().should('have.text', 'Jaargemiddelde 2025');
        keyFigures().find('.figure').last().find('.number').should('have.text', '0,38');
        cy.get('vl-datavis-key-figures').invoke('removeAttr', 'year-average');
        keyFigures().find('dt').should('have.length', 2);
    });

    it('should compare the year average with the reference in words and with an icon', () => {
        cy.mount(html`<vl-datavis-panel>
            <vl-datavis-key-figures year-average="0.38">
                <vl-chart-reference value="0.4" label="Vlaamse streefwaarde"></vl-chart-reference>
            </vl-datavis-key-figures>
            <vl-chart-line .model=${beringen}></vl-chart-line>
        </vl-datavis-panel>`);

        keyFigures().find('.comparison').should('have.attr', 'success');
        keyFigures()
            .find('.comparison')
            .should(($text) =>
                expect($text.text().replace(/\s+/g, ' ').trim()).to.equal('onder de Vlaamse streefwaarde (0,4 µT)'),
            );
        keyFigures().find('.comparison vl-icon').should('have.attr', 'icon', 'check');

        cy.get('vl-datavis-key-figures').invoke('attr', 'year-average', '0.52');
        keyFigures().find('.comparison').should('contain.text', 'boven de Vlaamse streefwaarde').and('have.attr', 'warning');
        keyFigures().find('.comparison vl-icon').should('have.attr', 'icon', 'warning');
    });

    it('should never compare the highest value or the period average', () => {
        cy.mount(html`<vl-datavis-panel>
            <vl-datavis-key-figures>
                <vl-chart-reference value="0.4" label="Vlaamse streefwaarde"></vl-chart-reference>
            </vl-datavis-key-figures>
            <vl-chart-line .model=${beringen}></vl-chart-line>
        </vl-datavis-panel>`);

        keyFigures().find('.figure').should('have.length', 2);
        keyFigures().find('.comparison').should('not.exist');
    });

    it('should hide the highest value with hide-maximum', () => {
        cy.mount(html`<vl-datavis-panel>
            <vl-datavis-key-figures hide-maximum></vl-datavis-key-figures>
            <vl-chart-line .model=${beringen}></vl-chart-line>
        </vl-datavis-panel>`);

        figureTexts().should('deep.equal', ['Gemiddelde 0,95 µT']);
    });

    it('should hide the period average with hide-average, also while loading', () => {
        cy.mount(html`<vl-datavis-panel>
            <vl-datavis-key-figures hide-average></vl-datavis-key-figures>
            <vl-chart-line></vl-chart-line>
        </vl-datavis-panel>`);

        keyFigures().find('dt').should('have.length', 1).and('have.text', 'Hoogste waarde');
    });

    it('should leave only the year average when both are hidden, also with more series', () => {
        const model = buildModel([series('Beringen', [0.5, 0.7, 0.6, 0.4]), series('Temse', [0.2, 0.3, 0.1, 0.2])]);
        cy.mount(html`<vl-datavis-panel>
            <vl-datavis-key-figures hide-maximum hide-average year-average="0.38"></vl-datavis-key-figures>
            <vl-chart-line .model=${model}></vl-chart-line>
        </vl-datavis-panel>`);

        keyFigures().find('dt').should('have.length', 1).and('have.text', 'Jaargemiddelde');
        keyFigures().find('.series-name').should('not.exist');
    });

    it('should show tiles with appearance="tiles"', () => {
        cy.mount(html`<vl-datavis-panel>
            <vl-datavis-key-figures appearance="tiles"></vl-datavis-key-figures>
            <vl-chart-line .model=${beringen}></vl-chart-line>
        </vl-datavis-panel>`);

        keyFigures().find('.key-figures').should('have.class', 'tiles');
        keyFigures().find('.figure').eq(1).should('have.css', 'border-left-style', 'solid');
    });

    it('should give every series its own figures with its name', () => {
        const model = buildModel([series('Beringen', [0.5, 0.7, 0.6, 0.4]), series('Temse', [0.2, 0.3, 0.1, 0.2])]);
        cy.mount(html`<vl-datavis-panel>
            <vl-datavis-key-figures></vl-datavis-key-figures>
            <vl-chart-line .model=${model}></vl-chart-line>
        </vl-datavis-panel>`);

        keyFigures().find('.series-name').should('have.length', 2).first().should('have.text', 'Beringen');
        keyFigures().find('dl').should('have.length', 2);
        keyFigures()
            .find('.group[role="group"]')
            .first()
            .then(($group) => {
                const name = $group[0].getRootNode() as ShadowRoot;
                const label = name.getElementById($group.attr('aria-labelledby') ?? '');
                expect(label?.textContent).to.equal('Beringen');
            });
    });

    it('should show only the year average without data', () => {
        cy.mount(html`<vl-datavis-panel>
            <vl-datavis-key-figures year-average="0.38"></vl-datavis-key-figures>
            <vl-chart-line .model=${buildModel([])}></vl-chart-line>
        </vl-datavis-panel>`);

        keyFigures().find('dt').should('have.length', 1).and('have.text', 'Jaargemiddelde');
        keyFigures().find('.group').should('not.have.attr', 'role');
    });

    it('should show nothing without data and without a year average', () => {
        cy.mount(html`<vl-datavis-panel>
            <vl-datavis-key-figures></vl-datavis-key-figures>
            <vl-chart-line .model=${buildModel([])}></vl-chart-line>
        </vl-datavis-panel>`);

        keyFigures().find('.key-figures').should('not.exist');
    });
});

describe('cypress-component - widgets - vl-datavis-key-figures - accessibility', () => {
    it('should be accessible', () => {
        cy.mount(html`<vl-datavis-panel>
            <vl-datavis-key-figures appearance="tiles" year-average="0.38">
                <vl-chart-reference value="0.4" label="Vlaamse streefwaarde"></vl-chart-reference>
            </vl-datavis-key-figures>
            <vl-chart-line .model=${beringen}></vl-chart-line>
        </vl-datavis-panel>`);
        keyFigures().find('.comparison').should('exist');
        cy.injectAxe();

        cy.checkA11y('vl-datavis-panel');
    });
});
