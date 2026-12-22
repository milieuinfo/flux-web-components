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
import { VlDatavisKeyFigureComponent } from './vl-datavis-key-figure.component';

registerWebComponents([
    VlDatavisPanelComponent,
    VlChartLineComponent,
    VlChartReferenceComponent,
    VlDatavisKeyFiguresComponent,
    VlDatavisKeyFigureComponent,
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
        initialValue: {
            dataState: { status: 'loading' },
            chosenSeries: new Map(),
            period: { duration: '24h', end: DAY },
        },
    });

describe('cypress-component - widgets - vl-datavis-key-figures', () => {
    it('should mount in the key-figures zone of the panel', () => {
        cy.mount(
            html`<vl-datavis-panel>
                <vl-datavis-key-figures></vl-datavis-key-figures>
                <vl-chart-line .model=${beringen}></vl-chart-line>
            </vl-datavis-panel>`,
        );

        cy.get('vl-datavis-key-figures').should('have.attr', 'slot', 'key-figures');
        cy.get('vl-datavis-panel')
            .shadow()
            .find('slot[name="key-figures"]')
            .then(($slot) => expect(($slot[0] as HTMLSlotElement).assignedElements()).to.have.length(1));
    });

    it('should show the highest value with its time and the average, without the gap', () => {
        cy.mount(
            html`<vl-datavis-panel>
                <vl-datavis-key-figures></vl-datavis-key-figures>
                <vl-chart-line .model=${beringen}></vl-chart-line>
            </vl-datavis-panel>`,
        );

        figureTexts().should('deep.equal', ['Hoogste waarde 1,35 µT 1 dec 2025 om 07:35', 'Gemiddelde 0,95 µT']);
        keyFigures().find('dt').should('have.length', 2);
    });

    it('should name the average of one day and give the time only', () => {
        cy.mount(
            html`<div ${ref(provideDay)}>
                <vl-datavis-panel>
                    <vl-datavis-key-figures></vl-datavis-key-figures>
                    <vl-chart-line .model=${beringen}></vl-chart-line>
                </vl-datavis-panel>
            </div>`,
        );

        figureTexts().should('deep.equal', ['Hoogste waarde 1,35 µT om 07:35', 'Daggemiddelde 0,95 µT']);
    });

    it('should mark the figures as busy while the data loads, but show a fixed figure', () => {
        cy.mount(
            html`<vl-datavis-panel>
                <vl-datavis-key-figures
                    ><vl-datavis-key-figure type="maximum"></vl-datavis-key-figure
                    ><vl-datavis-key-figure type="average"></vl-datavis-key-figure
                    ><vl-datavis-key-figure value="0.38" label="Jaargemiddelde"></vl-datavis-key-figure
                ></vl-datavis-key-figures>
                <vl-chart-line></vl-chart-line>
            </vl-datavis-panel>`,
        );

        keyFigures().find('.key-figures').should('have.attr', 'aria-busy', 'true');
        keyFigures().find('.number[aria-hidden="true"]').should('have.length', 2);
        keyFigures().find('.visually-hidden').first().should('have.text', 'laden');
        keyFigures()
            .find('.number')
            .then(($numbers) =>
                expect($numbers.toArray().map((number) => number.textContent)).to.deep.equal(['–', '–', '0,38']),
            );
    });

    it('should show a fixed figure under its own label, and follow its removal', () => {
        cy.mount(
            html`<vl-datavis-panel>
                <vl-datavis-key-figures
                    ><vl-datavis-key-figure type="maximum"></vl-datavis-key-figure
                    ><vl-datavis-key-figure type="average"></vl-datavis-key-figure
                    ><vl-datavis-key-figure value="0.38" label="Jaargemiddelde 2025"></vl-datavis-key-figure
                ></vl-datavis-key-figures>
                <vl-chart-line .model=${beringen}></vl-chart-line>
            </vl-datavis-panel>`,
        );

        keyFigures().find('dt').last().should('have.text', 'Jaargemiddelde 2025');
        keyFigures().find('.figure').last().find('.number').should('have.text', '0,38');
        cy.get('vl-datavis-key-figure[value]').invoke('remove');
        keyFigures().find('dt').should('have.length', 2);
    });

    it('should show figures whose type, value and label are set as properties', () => {
        cy.mount(
            html`<vl-datavis-panel>
                <vl-datavis-key-figures
                    ><vl-datavis-key-figure .type=${'maximum'} .label=${'Piek'}></vl-datavis-key-figure
                    ><vl-datavis-key-figure .value=${0.38} .label=${'Jaargemiddelde 2025'}></vl-datavis-key-figure
                ></vl-datavis-key-figures>
                <vl-chart-line .model=${beringen}></vl-chart-line>
            </vl-datavis-panel>`,
        );

        keyFigures().find('dt').should('have.length', 2);
        keyFigures().find('dt').first().should('have.text', 'Piek');
        keyFigures().find('dt').last().should('have.text', 'Jaargemiddelde 2025');
        keyFigures().find('.figure').last().find('.number').should('have.text', '0,38');
    });

    it('should compare a fixed figure with its reference in words and with an icon', () => {
        cy.mount(
            html`<vl-datavis-panel>
                <vl-datavis-key-figures
                    ><vl-datavis-key-figure value="0.38" label="Jaargemiddelde"
                        ><vl-chart-reference
                            value="0.4"
                            label="Vlaamse streefwaarde"
                        ></vl-chart-reference></vl-datavis-key-figure
                ></vl-datavis-key-figures>
                <vl-chart-line .model=${beringen}></vl-chart-line>
            </vl-datavis-panel>`,
        );

        keyFigures().find('.comparison').should('have.attr', 'success');
        keyFigures()
            .find('.comparison')
            .should(($text) =>
                expect($text.text().replace(/\s+/g, ' ').trim()).to.equal('onder de Vlaamse streefwaarde (0,4 µT)'),
            );
        keyFigures().find('.comparison vl-icon').should('have.attr', 'icon', 'check');

        cy.get('vl-datavis-key-figure').invoke('attr', 'value', '0.52');
        keyFigures()
            .find('.comparison')
            .should(($text) =>
                expect($text.text().replace(/\s+/g, ' ').trim()).to.equal('boven de Vlaamse streefwaarde (0,4 µT)'),
            )
            .and('have.attr', 'warning');
        keyFigures().find('.comparison vl-icon').should('have.attr', 'icon', 'warning');
    });

    it('should never compare the highest value or the period average', () => {
        cy.mount(
            html`<vl-datavis-panel>
                <vl-datavis-key-figures>
                    <vl-datavis-key-figure type="maximum"
                        ><vl-chart-reference
                            value="0.4"
                            label="Vlaamse streefwaarde"
                        ></vl-chart-reference></vl-datavis-key-figure
                    ><vl-datavis-key-figure type="average"></vl-datavis-key-figure>
                </vl-datavis-key-figures>
                <vl-chart-line .model=${beringen}></vl-chart-line>
            </vl-datavis-panel>`,
        );

        keyFigures().find('.figure').should('have.length', 2);
        keyFigures().find('.comparison').should('not.exist');
    });

    it('should show only the figures it holds, in their order and with their own label', () => {
        cy.mount(
            html`<vl-datavis-panel>
                <vl-datavis-key-figures>
                    <vl-datavis-key-figure type="average" label="Gemiddelde van de dag"></vl-datavis-key-figure
                    ><vl-datavis-key-figure type="maximum"></vl-datavis-key-figure>
                </vl-datavis-key-figures>
                <vl-chart-line .model=${beringen}></vl-chart-line>
            </vl-datavis-panel>`,
        );

        cy.get('vl-datavis-key-figures')
            .shadow()
            .find('dt')
            .then(($labels) =>
                expect($labels.toArray().map((label) => label.textContent)).to.deep.equal([
                    'Gemiddelde van de dag',
                    'Hoogste waarde',
                ]),
            );
    });

    it('should show only the figures it holds, also while loading', () => {
        cy.mount(
            html`<vl-datavis-panel>
                <vl-datavis-key-figures
                    ><vl-datavis-key-figure type="maximum"></vl-datavis-key-figure
                ></vl-datavis-key-figures>
                <vl-chart-line></vl-chart-line>
            </vl-datavis-panel>`,
        );

        keyFigures().find('dt').should('have.length', 1).and('have.text', 'Hoogste waarde');
    });

    it('should show a fixed figure alone, without series names, also with more series', () => {
        const model = buildModel([series('Beringen', [0.5, 0.7, 0.6, 0.4]), series('Temse', [0.2, 0.3, 0.1, 0.2])]);
        cy.mount(
            html`<vl-datavis-panel>
                <vl-datavis-key-figures
                    ><vl-datavis-key-figure value="0.38" label="Jaargemiddelde"></vl-datavis-key-figure
                ></vl-datavis-key-figures>
                <vl-chart-line .model=${model}></vl-chart-line>
            </vl-datavis-panel>`,
        );

        keyFigures().find('dt').should('have.length', 1).and('have.text', 'Jaargemiddelde');
        keyFigures().find('.series-name').should('not.exist');
    });

    it('should warn about a figure it cannot show, and leave it out', () => {
        cy.window().then((win) => cy.spy(win.console, 'warn').as('warn'));
        cy.mount(
            html`<vl-datavis-panel>
                <vl-datavis-key-figures>
                    <vl-datavis-key-figure type="minimum"></vl-datavis-key-figure>
                    <vl-datavis-key-figure value="0.38"></vl-datavis-key-figure
                    ><vl-datavis-key-figure type="average"></vl-datavis-key-figure>
                </vl-datavis-key-figures>
                <vl-chart-line .model=${beringen}></vl-chart-line>
            </vl-datavis-panel>`,
        );

        figureTexts().should('deep.equal', ['Gemiddelde 0,95 µT']);
        cy.get('@warn')
            .should('be.calledWithMatch', /onbekend type "minimum"\. Kies uit: maximum, average/)
            .and('be.calledWithMatch', /geef een `type`, of een `value` met een `label`/);
    });

    for (const appearance of ['compact', 'tiles']) {
        it(`should colour the unit like the label, so only the number stands out (${appearance})`, () => {
            cy.mount(
                html`<vl-datavis-panel>
                    <vl-datavis-key-figures appearance=${appearance}></vl-datavis-key-figures>
                    <vl-chart-line .model=${beringen}></vl-chart-line>
                </vl-datavis-panel>`,
            );

            keyFigures()
                .find('.figure')
                .first()
                .should(($figure) => {
                    const colorOf = (selector: string) => getComputedStyle($figure[0].querySelector(selector)!).color;
                    expect(colorOf('.unit'), 'eenheid').to.equal(colorOf('dt'));
                    expect(colorOf('.number'), 'cijfer').to.not.equal(colorOf('dt'));
                });
        });
    }

    it('should show tiles side by side with appearance="tiles"', () => {
        cy.viewport(1000, 660);
        cy.mount(
            html`<vl-datavis-panel>
                <vl-datavis-key-figures appearance="tiles"></vl-datavis-key-figures>
                <vl-chart-line .model=${beringen}></vl-chart-line>
            </vl-datavis-panel>`,
        );

        keyFigures().find('.key-figures').should('have.class', 'tiles');
        keyFigures().find('.figure').eq(1).should('have.css', 'border-left-style', 'solid');
    });

    it('should stack the tiles in a narrow panel, as on a phone', () => {
        // 480px: smaller than the Flux breakpoint of 500px, wider than 34rem with the 10px root of Flux.
        cy.mount(
            html`<div style="width: 480px">
                <vl-datavis-panel>
                    <vl-datavis-key-figures appearance="tiles"></vl-datavis-key-figures>
                    <vl-chart-line .model=${beringen}></vl-chart-line>
                </vl-datavis-panel>
            </div>`,
        );

        keyFigures().find('.tiles dl').should('have.css', 'grid-auto-flow', 'row');
        keyFigures().find('.figure').eq(1).should('have.css', 'border-top-style', 'solid');
    });

    it('should give every series its own figures with its name', () => {
        const model = buildModel([series('Beringen', [0.5, 0.7, 0.6, 0.4]), series('Temse', [0.2, 0.3, 0.1, 0.2])]);
        cy.mount(
            html`<vl-datavis-panel>
                <vl-datavis-key-figures></vl-datavis-key-figures>
                <vl-chart-line .model=${model}></vl-chart-line>
            </vl-datavis-panel>`,
        );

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

    it('should show only the fixed figure without data', () => {
        cy.mount(
            html`<vl-datavis-panel>
                <vl-datavis-key-figures
                    ><vl-datavis-key-figure type="maximum"></vl-datavis-key-figure
                    ><vl-datavis-key-figure type="average"></vl-datavis-key-figure
                    ><vl-datavis-key-figure value="0.38" label="Jaargemiddelde"></vl-datavis-key-figure
                ></vl-datavis-key-figures>
                <vl-chart-line .model=${buildModel([])}></vl-chart-line>
            </vl-datavis-panel>`,
        );

        keyFigures().find('dt').should('have.length', 1).and('have.text', 'Jaargemiddelde');
        keyFigures().find('.group').should('not.have.attr', 'role');
    });

    it('should show nothing without data and without a fixed figure', () => {
        cy.mount(
            html`<vl-datavis-panel>
                <vl-datavis-key-figures></vl-datavis-key-figures>
                <vl-chart-line .model=${buildModel([])}></vl-chart-line>
            </vl-datavis-panel>`,
        );

        keyFigures().find('.key-figures').should('not.exist');
    });
});

describe('cypress-component - widgets - vl-datavis-key-figures - accessibility', () => {
    it('should be accessible', () => {
        cy.mount(
            html`<vl-datavis-panel>
                <vl-datavis-key-figures appearance="tiles"
                    ><vl-datavis-key-figure type="maximum"></vl-datavis-key-figure
                    ><vl-datavis-key-figure type="average"></vl-datavis-key-figure
                    ><vl-datavis-key-figure value="0.38" label="Jaargemiddelde"
                        ><vl-chart-reference
                            value="0.4"
                            label="Vlaamse streefwaarde"
                        ></vl-chart-reference></vl-datavis-key-figure
                ></vl-datavis-key-figures>
                <vl-chart-line .model=${beringen}></vl-chart-line>
            </vl-datavis-panel>`,
        );
        keyFigures().find('.comparison').should('exist');
        cy.injectAxe();

        cy.checkA11y('vl-datavis-panel');
    });
});
