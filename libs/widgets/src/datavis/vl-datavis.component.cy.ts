import { registerWebComponents } from '@domg-wc/common';
import { html } from 'lit';
import { VlChartLineComponent } from './chart/chart-line/vl-chart-line.component';
import type { VlChartChangeEventDetail } from './chart/chart-base/vl-chart.component';
import { VlDatavisPanelComponent } from './panel/panel/vl-datavis-panel.component';
import { readPanelText } from './panel/download-button/panel-title';
import { VlDatavisTimeRangeComponent } from './panel/time-range/vl-datavis-time-range.component';
import {
    buildMockObservations,
    buildMockThing,
    MOCK_OBSERVATIONS_PATH,
    MOCK_THING_PATH,
    MOCK_THING_SRC,
    readMockPeriod,
    toMockDatastreams,
} from './source/sensorthings.mock';
import { VlDatavisComponent } from './vl-datavis.component';

registerWebComponents([VlDatavisComponent, VlDatavisTimeRangeComponent, VlDatavisPanelComponent, VlChartLineComponent]);

const answerWithPeriod = () => {
    cy.intercept({ method: 'GET', pathname: MOCK_THING_PATH }, buildMockThing()).as('thing');
    cy.intercept({ method: 'GET', pathname: MOCK_OBSERVATIONS_PATH }, (request) =>
        request.reply(buildMockObservations(request.url)),
    ).as('source');
};

const period = () => cy.get('vl-datavis-time-range').shadow();
/** De knop in een vl-button van de time-range: `previous` of `next`. */
const stepButton = (name: string) => period().find(`vl-button.${name}`).shadow().find('button');
const chart = () => cy.get('vl-chart-line').shadow();
const day = (year: number, month: number, date: number) => new Date(year, month - 1, date);

/** De eerste meetwaarde van elke toestand met data die de grafiek meldt: zo onderscheidt een test de antwoorden. */
const shownValues: number[] = [];
const recordShownValue = ({ detail }: CustomEvent<VlChartChangeEventDetail>) => {
    if ('model' in detail) shownValues.push(detail.model.series[0].y[0]);
};

describe('cypress-component - widgets - vl-datavis', () => {
    beforeEach(() => (shownValues.length = 0));

    it('should fetch the period and give the data to the chart without data of its own', () => {
        answerWithPeriod();
        cy.mount(
            html`<vl-datavis src=${MOCK_THING_SRC} period="7d" end="2026-08-28">
                <vl-chart-line></vl-chart-line>
            </vl-datavis>`,
        );

        cy.wait('@source').then(({ request }) => {
            expect(readMockPeriod(request.url)).to.deep.equal({
                from: day(2026, 8, 22).toISOString(),
                to: day(2026, 8, 29).toISOString(),
            });
        });
        chart().find('.plot .main-svg').should('exist');
    });

    it('should complete the source from its record once, also after a new period', () => {
        const ventilus = '1fe4dff9-87b4-5646-b29a-a026025f520e';
        cy.readFile('../../libs/widgets/src/datavis/stories/data/sample-data/record-ventilus.xml').then((record) => {
            cy.intercept('GET', `**/srv/api/records/${ventilus}/formatters/xml`, {
                body: record,
                headers: { 'content-type': 'application/xml' },
            }).as('record');
        });
        cy.intercept({ method: 'GET', pathname: MOCK_THING_PATH }, buildMockThing({ metadataId: ventilus }));
        cy.intercept({ method: 'GET', pathname: MOCK_OBSERVATIONS_PATH }, (request) =>
            request.reply(buildMockObservations(request.url)),
        ).as('source');
        cy.mount(
            html`<vl-datavis src=${MOCK_THING_SRC} period="24h" end="2026-08-28">
                <vl-datavis-time-range></vl-datavis-time-range>
                <vl-chart-line></vl-chart-line>
            </vl-datavis>`,
        );

        cy.wait('@record');
        chart()
            .find('.source')
            .should('contain.text', 'Ventilus - Magnetische veld')
            .find('.source-owner')
            .should('have.text', 'Departement Omgeving');
        stepButton('previous').click();
        cy.wait('@source');
        cy.wait('@source');
        chart().find('.source').should('contain.text', 'Ventilus - Magnetische veld');
        cy.get('@record.all').should('have.length', 1);
    });

    it('should keep the data of the chart itself', () => {
        answerWithPeriod();
        const ownData = {
            meta: {
                sources: [{ title: 'Eigen' }],
                x: { type: 'number' as const },
                y: { type: 'number' as const, unit: 'µT' },
            },
            series: [{ name: 'Eigen reeks', x: Float64Array.from([1, 2]), y: Float64Array.from([3, 4]) }],
        };
        cy.mount(
            html`<vl-datavis src=${MOCK_THING_SRC}>
                <vl-chart-line .model=${ownData}></vl-chart-line>
            </vl-datavis>`,
        );

        chart().find('.plot').should('contain.text', 'Eigen reeks');
        // Niemand vraagt de data van de bron: dan haalt ze ook geen observaties op.
        cy.get('@source.all').should('have.length', 0);
    });

    it('should show an error in the chart when the source does not answer', () => {
        cy.intercept({ method: 'GET', pathname: MOCK_THING_PATH }, { statusCode: 503 }).as('thing');
        cy.mount(
            html`<vl-datavis src=${MOCK_THING_SRC}>
                <vl-chart-line></vl-chart-line>
            </vl-datavis>`,
        );

        cy.wait('@thing');
        chart().find('vl-alert[type="error"]').should('exist');
    });

    it('should say there is no data when the period has no measurements, and keep the period to choose another', () => {
        cy.intercept({ method: 'GET', pathname: MOCK_THING_PATH }, buildMockThing());
        cy.intercept({ method: 'GET', pathname: MOCK_OBSERVATIONS_PATH }, { value: [] }).as('source');
        cy.mount(
            html`<vl-datavis src=${MOCK_THING_SRC} period="24h" end="2026-08-28">
                <vl-datavis-time-range></vl-datavis-time-range>
                <vl-chart-line></vl-chart-line>
            </vl-datavis>`,
        );

        cy.wait('@source');
        chart().find('vl-alert[type="info"]').should('contain.text', 'Geen gegevens');
        chart().find('.main-svg').should('not.exist');
        period().find('vl-datepicker.end').should('be.visible');
    });

    it('should hide the controls without an error when the source does not answer', () => {
        // Een fout in disconnectedCallback (bv. van vl-tooltip) meldt de browser als 'error' op window.
        const errors: string[] = [];
        cy.window().then((win) => win.addEventListener('error', (event) => errors.push(event.message)));
        cy.intercept({ method: 'GET', pathname: MOCK_THING_PATH }, { statusCode: 503, delay: 300 }).as('thing');
        cy.mount(
            html`<vl-datavis src=${MOCK_THING_SRC}>
                <vl-datavis-panel>
                    <vl-chart-line></vl-chart-line>
                </vl-datavis-panel>
            </vl-datavis>`,
        );

        cy.wait('@thing');
        cy.get('vl-datavis-panel')
            .shadow()
            .find('vl-datavis-download-button')
            .shadow()
            .find('vl-button')
            .should('not.be.visible');
        cy.wrap(errors).should('be.empty');
    });

    it('should keep the drawn chart dimmed while another period loads', () => {
        let requests = 0;
        cy.intercept({ method: 'GET', pathname: MOCK_THING_PATH }, buildMockThing());
        cy.intercept({ method: 'GET', pathname: MOCK_OBSERVATIONS_PATH }, (request) => {
            requests += 1;
            request.reply({ body: buildMockObservations(request.url), delay: requests === 1 ? 0 : 800 });
        }).as('source');
        cy.mount(
            html`<vl-datavis src=${MOCK_THING_SRC} period="24h" end="2026-08-28">
                <vl-datavis-time-range></vl-datavis-time-range>
                <vl-chart-line></vl-chart-line>
            </vl-datavis>`,
        );
        chart().find('.plot .main-svg').should('exist');

        period().contains('label', '7 dagen').click();

        chart().find('.plot-frame').should('have.class', 'is-reloading');
        chart().find('.plot').should('be.visible').and('have.attr', 'aria-busy', 'true');
        chart().find('.skeleton').should('not.exist');
        chart().find('.unit').should('exist');
        chart().find('.plot').should('not.have.attr', 'aria-busy');
        chart().find('.plot-frame').should('not.have.class', 'is-reloading');
    });

    it('should keep the chosen period on its own attributes, so the page reads it in one place', () => {
        answerWithPeriod();
        cy.mount(
            html`<vl-datavis src=${MOCK_THING_SRC} period="24h" end="2026-08-28">
                <vl-datavis-time-range></vl-datavis-time-range>
                <vl-chart-line></vl-chart-line>
            </vl-datavis>`,
        );
        cy.wait('@source');

        period().contains('label', '7 dagen').click();
        cy.wait('@source');
        stepButton('previous').click();

        cy.wait('@source').then(({ request }) => {
            expect(readMockPeriod(request.url).to).to.equal(day(2026, 8, 22).toISOString());
        });
        cy.get('vl-datavis').should('have.prop', 'period', '7d').and('have.prop', 'end', '2026-08-21');
    });

    it('should never let a slow answer overwrite a newer period', () => {
        const SLOW = 0.1;
        const NEW = 0.5;
        let requests = 0;
        cy.intercept({ method: 'GET', pathname: MOCK_THING_PATH }, buildMockThing());
        cy.intercept({ method: 'GET', pathname: MOCK_OBSERVATIONS_PATH }, (request) => {
            requests += 1;
            const isFirst = requests === 1;
            request.reply({
                body: buildMockObservations(request.url, isFirst ? SLOW : NEW),
                delay: isFirst ? 1500 : 0,
            });
        }).as('source');
        cy.mount(
            html`<vl-datavis src=${MOCK_THING_SRC} period="24h" end="2026-08-28" @vl-chart-change=${recordShownValue}>
                <vl-datavis-time-range></vl-datavis-time-range>
                <vl-chart-line></vl-chart-line>
            </vl-datavis>`,
        );

        period().contains('label', '7 dagen').click();
        cy.wrap(shownValues).should('deep.equal', [NEW]);
        cy.wait(1600);
        cy.wrap(shownValues).should('deep.equal', [NEW]);
    });
});

describe('cypress-component - widgets - vl-datavis - model and nesting', () => {
    it('should show the source again when the model of the chart itself is removed', () => {
        answerWithPeriod();
        const ownData = {
            meta: {
                sources: [{ title: 'Eigen' }],
                x: { type: 'number' as const },
                y: { type: 'number' as const, unit: 'V/m' },
            },
            series: [{ name: 'Eigen reeks', x: Float64Array.from([1, 2]), y: Float64Array.from([3, 4]) }],
        };
        cy.mount(
            html`<vl-datavis src=${MOCK_THING_SRC}>
                <vl-chart-line></vl-chart-line>
            </vl-datavis>`,
        );
        cy.wait('@source');
        chart().find('.unit').should('contain.text', 'µT');

        cy.get('vl-chart-line').invoke('prop', 'model', ownData);
        chart().find('.unit').should('contain.text', 'V/m');
        // `invoke('prop', 'model', undefined)` leest enkel: jQuery behandelt `undefined` als getter.
        cy.get<VlChartLineComponent>('vl-chart-line').then(($chart) => ($chart[0].model = undefined));

        chart().find('.unit').should('contain.text', 'µT');
    });

    it('should let only the nearest vl-datavis follow its time-range', () => {
        answerWithPeriod();
        cy.mount(
            html`<vl-datavis id="outer" src=${MOCK_THING_SRC} period="24h" end="2026-08-28">
                <vl-datavis id="inner" src=${MOCK_THING_SRC} period="24h" end="2026-08-28">
                    <vl-datavis-time-range></vl-datavis-time-range>
                </vl-datavis>
            </vl-datavis>`,
        );

        period().contains('label', '7 dagen').click();

        cy.get('#inner').should('have.prop', 'period', '7d');
        cy.get('#outer').should('have.prop', 'period', '24h');
    });
});

describe('cypress-component - widgets - vl-datavis - sensorthings', () => {
    const FROST = 'https://frost.example/v1.1';
    const MEASUREMENT = 'http://www.opengis.net/def/observationType/OGC-OM/2.0/OM_Measurement';
    const TRUTH = 'http://www.opengis.net/def/observationType/OGC-OM/2.0/OM_TruthObservation';
    const thing = {
        name: 'Meetpunt Beringen',
        Datastreams: [
            {
                '@iot.selfLink': `${FROST}/Datastreams(1)`,
                name: 'Magnetische fluxdichtheid — SENS-269',
                observationType: MEASUREMENT,
                unitOfMeasurement: { name: 'microtesla', symbol: 'µT' },
                properties: { source: { title: 'Departement Omgeving' } },
                ObservedProperty: { name: 'Magnetische fluxdichtheid' },
            },
            { '@iot.selfLink': `${FROST}/Datastreams(2)`, name: 'Sensorbox actief', observationType: TRUTH },
        ],
    };
    const page = (rows: [string, number][], nextLink?: string) => ({
        value: [{ components: ['phenomenonTime', 'result'], dataArray: rows }],
        ...(nextLink ? { '@iot.nextLink': nextLink } : {}),
    });

    it('should read the Datastreams of the Thing once, the observations of the period page by page', () => {
        let descriptionRequests = 0;
        cy.intercept({ method: 'GET', pathname: /^\/v1\.1\/Things\(1\)\/Datastreams$/ }, (request) => {
            descriptionRequests += 1;
            expect(request.query['$expand']).to.equal('Thing,ObservedProperty');
            request.reply(toMockDatastreams(thing));
        });
        cy.intercept({ method: 'GET', pathname: /^\/v1\.1\/Datastreams\(1\)\/Observations$/ }, (request) => {
            const isSecondPage = request.query['$skip'] === '1';
            request.reply(
                isSecondPage
                    ? page([['2025-12-01T10:01:00Z', 0.5]])
                    : page([['2025-12-01T10:00:00Z', 0.4]], `${FROST}/Datastreams(1)/Observations?$skip=1`),
            );
        }).as('observations');
        cy.intercept({ method: 'GET', pathname: /^\/v1\.1\/Datastreams\(2\)\/Observations$/ }, page([])).as('status');
        cy.mount(
            html`<vl-datavis src=${`${FROST}/Things(1)`} period="24h" end="2025-12-01">
                <vl-datavis-time-range></vl-datavis-time-range>
                <vl-datavis-panel>
                    <vl-chart-line></vl-chart-line>
                </vl-datavis-panel>
            </vl-datavis>`,
        );

        cy.wait('@observations').then(({ request }) => {
            const url = new URL(request.url);
            expect(url.searchParams.get('$resultFormat')).to.equal('dataArray');
            expect(url.searchParams.get('$filter')).to.equal(
                `phenomenonTime ge ${day(2025, 12, 1).toISOString()} and phenomenonTime lt ${day(2025, 12, 2).toISOString()}`,
            );
        });
        cy.wait('@observations');
        // Als direct label of, in een smalle grafiek, in de legende.
        chart().find('.legend, .plot').should('contain.text', 'Meetpunt Beringen');
        chart().find('.unit').should('contain.text', 'µT');
        cy.get('vl-datavis-panel').shadow().find('.explanations > vl-accordion tbody tr').should('have.length', 2);

        stepButton('previous').click();
        cy.wait('@observations');
        cy.wait('@observations').then(() => expect(descriptionRequests).to.equal(1));
        cy.get('@status.all').should('have.length', 0);
    });

    it('should end the period on the last observation of the source without end', () => {
        // De Datastream zegt een dag later dan haar laatste observatie: de server weet het beter.
        const stopped = {
            ...thing,
            Datastreams: [{ ...thing.Datastreams[0], phenomenonTime: '2025-11-30T23:00:00Z/2025-12-02T10:01:00Z' }],
        };
        cy.intercept({ method: 'GET', pathname: /^\/v1\.1\/Things\(1\)\/Datastreams$/ }, toMockDatastreams(stopped));
        cy.intercept({ method: 'GET', pathname: /^\/v1\.1\/Datastreams\(1\)\/Observations$/ }, (request) =>
            request.reply(
                request.query['$orderby'] === 'phenomenonTime desc'
                    ? { value: [{ phenomenonTime: '2025-12-01T10:00:00Z' }] }
                    : page([['2025-12-01T10:00:00Z', 0.4]]),
            ),
        );
        cy.intercept({
            method: 'GET',
            pathname: /^\/v1\.1\/Datastreams\(1\)\/Observations$/,
            query: { $resultFormat: 'dataArray' },
        }).as('observations');
        cy.mount(
            html`<vl-datavis src=${`${FROST}/Things(1)`} period="24h">
                <vl-datavis-panel>
                    <vl-chart-line></vl-chart-line>
                </vl-datavis-panel>
            </vl-datavis>`,
        );

        cy.wait('@observations').then(({ request }) => {
            expect(readMockPeriod(request.url)).to.deep.equal({
                from: day(2025, 12, 1).toISOString(),
                to: day(2025, 12, 2).toISOString(),
            });
        });
        chart().find('.plot .main-svg').should('exist');
        cy.get('vl-datavis').should('not.have.attr', 'end');
    });

    it('should read one Datastream as source', () => {
        const [datastream] = thing.Datastreams;
        cy.intercept(
            { method: 'GET', pathname: /^\/v1\.1\/Datastreams\(1\)$/ },
            { ...datastream, Thing: { name: 'Meetpunt Beringen' } },
        );
        cy.intercept(
            { method: 'GET', pathname: /^\/v1\.1\/Datastreams\(1\)\/Observations$/ },
            page([['2025-12-01T10:00:00Z', 0.4]]),
        );
        cy.mount(
            html`<vl-datavis src=${`${FROST}/Datastreams(1)`} period="24h" end="2025-12-01">
                <vl-chart-line></vl-chart-line>
            </vl-datavis>`,
        );

        chart().find('.unit').should('contain.text', 'µT');
        chart().find('.legend, .plot').should('contain.text', 'Meetpunt Beringen');
    });

    describe('stream', () => {
        const twoUnits = {
            name: 'Hoogspanningslijn Temse',
            Datastreams: [
                thing.Datastreams[0],
                {
                    '@iot.selfLink': `${FROST}/Datastreams(3)`,
                    name: 'Elektrische veldsterkte — SENS-269',
                    observationType: MEASUREMENT,
                    unitOfMeasurement: { name: 'volt per meter', symbol: 'V/m' },
                    properties: { source: { title: 'Departement Omgeving' } },
                    ObservedProperty: { name: 'Elektrische veldsterkte' },
                },
            ],
        };
        const answerTwoUnits = () => {
            cy.intercept(
                { method: 'GET', pathname: /^\/v1\.1\/Things\(1\)\/Datastreams$/ },
                toMockDatastreams(twoUnits),
            ).as('thing');
            cy.intercept(
                { method: 'GET', pathname: /^\/v1\.1\/Datastreams\(1\)\/Observations$/ },
                page([['2025-12-01T10:00:00Z', 0.4]]),
            ).as('magnetic');
            cy.intercept(
                { method: 'GET', pathname: /^\/v1\.1\/Datastreams\(3\)\/Observations$/ },
                page([['2025-12-01T10:00:00Z', 120]]),
            ).as('electric');
        };

        it('should give each chart the one stream it names, with its own unit, from one request per stream', () => {
            answerTwoUnits();
            cy.mount(
                html`<vl-datavis src=${`${FROST}/Things(1)`} period="24h" end="2025-12-01">
                    <vl-chart-line id="magnetic" stream="Magnetische fluxdichtheid — SENS-269"></vl-chart-line>
                    <vl-chart-line id="electric" stream="Elektrische veldsterkte — SENS-269"></vl-chart-line>
                </vl-datavis>`,
            );

            cy.get('#magnetic').shadow().find('.unit').should('contain.text', 'µT');
            cy.get('#electric').shadow().find('.unit').should('contain.text', 'V/m');
            cy.get('@thing.all').should('have.length', 1);
            cy.get('@magnetic.all').should('have.length', 1);
            cy.get('@electric.all').should('have.length', 1);
        });

        it('should refuse to show streams with different units together, and say how to choose one', () => {
            answerTwoUnits();
            cy.window().then((win) => cy.spy(win.console, 'warn').as('warn'));
            cy.mount(
                html`<vl-datavis src=${`${FROST}/Things(1)`} period="24h" end="2025-12-01">
                    <vl-chart-line></vl-chart-line>
                </vl-datavis>`,
            );

            chart().find('vl-alert[type="error"]').should('exist');
            cy.get('@warn').should('be.calledWithMatch', /kies er één per grafiek met `stream`/);
        });

        it('should name the streams there are when the chart asks for one that does not exist', () => {
            answerTwoUnits();
            cy.window().then((win) => cy.spy(win.console, 'warn').as('warn'));
            cy.mount(
                html`<vl-datavis src=${`${FROST}/Things(1)`} period="24h" end="2025-12-01">
                    <vl-chart-line stream="Magnetische fluxdichtheid"></vl-chart-line>
                </vl-datavis>`,
            );

            chart().find('vl-alert[type="error"]').should('exist');
            cy.get('@warn')
                .should('be.calledWithMatch', /geen meetreeks "Magnetische fluxdichtheid"/)
                .and('be.calledWithMatch', /"Elektrische veldsterkte — SENS-269"/);
        });

        it('should fetch only the stream that a chart names', () => {
            answerTwoUnits();
            cy.mount(
                html`<vl-datavis src=${`${FROST}/Things(1)`} period="24h" end="2025-12-01">
                    <vl-chart-line stream="Magnetische fluxdichtheid — SENS-269"></vl-chart-line>
                </vl-datavis>`,
            );

            chart().find('.unit').should('contain.text', 'µT');
            cy.get('@magnetic.all').should('have.length', 1);
            cy.get('@electric.all').should('have.length', 0);
        });

        it('should find a stream on a next page of Datastreams', () => {
            const [magnetic, electric] = twoUnits.Datastreams;
            const next = `${FROST}/Things(1)/Datastreams?$skip=1&$expand=Thing,ObservedProperty`;
            const [first, second] = toMockDatastreams({ name: twoUnits.name, Datastreams: [magnetic, electric] }).value;
            cy.intercept({ method: 'GET', pathname: /^\/v1\.1\/Things\(1\)\/Datastreams$/ }, (request) =>
                request.reply(
                    request.query['$skip'] === '1'
                        ? { value: [second] }
                        : { '@iot.count': 2, value: [first], '@iot.nextLink': next },
                ),
            ).as('page');
            cy.intercept(
                { method: 'GET', pathname: /^\/v1\.1\/Datastreams\(3\)\/Observations$/ },
                page([['2025-12-01T10:00:00Z', 120]]),
            );
            cy.mount(
                html`<vl-datavis src=${`${FROST}/Things(1)`} period="24h" end="2025-12-01">
                    <vl-chart-line stream="Elektrische veldsterkte — SENS-269"></vl-chart-line>
                </vl-datavis>`,
            );

            cy.get('@page.all').should('have.length', 2);
            chart().find('.unit').should('contain.text', 'V/m');
        });

        it('should find a stream whose name an editor wrapped over more lines', () => {
            answerTwoUnits();
            cy.window().then((win) => cy.spy(win.console, 'warn').as('warn'));
            cy.mount(
                html`<vl-datavis src=${`${FROST}/Things(1)`} period="24h" end="2025-12-01">
                    <vl-chart-line
                        stream="Elektrische veldsterkte
                            — SENS-269"
                    ></vl-chart-line>
                </vl-datavis>`,
            );

            chart().find('.unit').should('contain.text', 'V/m');
            cy.get('@electric.all').should('have.length', 1);
            cy.get('@magnetic.all').should('have.length', 0);
            // Ook niet even een fout "geen meetreeks" voor de data er is.
            cy.get('@warn').should('not.have.been.calledWithMatch', /geen meetreeks/);
        });

        it('should follow a new stream, fetching only that one', () => {
            answerTwoUnits();
            cy.mount(
                html`<vl-datavis src=${`${FROST}/Things(1)`} period="24h" end="2025-12-01">
                    <vl-chart-line stream="Magnetische fluxdichtheid — SENS-269"></vl-chart-line>
                </vl-datavis>`,
            );
            chart().find('.unit').should('contain.text', 'µT');

            cy.get('vl-chart-line').invoke('attr', 'stream', 'Elektrische veldsterkte — SENS-269');

            chart().find('.unit').should('contain.text', 'V/m');
            cy.get('@magnetic.all').should('have.length', 1);
            cy.get('@electric.all').should('have.length', 1);
        });
    });

    describe('subtitle', () => {
        const panelSubtitle = () => cy.get('vl-datavis-panel').shadow().find('figcaption');
        const answerThing = (name: string, path: RegExp) =>
            cy.intercept({ method: 'GET', pathname: path }, toMockDatastreams({ ...thing, name }));
        beforeEach(() =>
            cy.intercept(
                { method: 'GET', pathname: /^\/v1\.1\/Datastreams\(\d\)\/Observations$/ },
                page([['2025-12-01T10:00:00Z', 0.4]]),
            ),
        );

        it('should name the measuring point and the period when the panel has no subtitle', () => {
            answerThing('Meetpunt Beringen', /^\/v1\.1\/Things\(1\)\/Datastreams$/);
            cy.mount(
                html`<vl-datavis src=${`${FROST}/Things(1)`} period="24h" end="2025-12-01">
                    <vl-datavis-panel><vl-chart-line></vl-chart-line></vl-datavis-panel>
                </vl-datavis>`,
            );

            panelSubtitle().find('.source-subtitle').should('have.text', 'Meetpunt Beringen, 1 dec 2025');
            // Ook op de PNG: een lege slot geeft haar eigen inhoud.
            cy.get('vl-datavis-panel').should(($panel) =>
                expect(readPanelText($panel[0], 'subtitle')).to.equal('Meetpunt Beringen, 1 dec 2025'),
            );
        });

        it('should keep the subtitle of the author', () => {
            answerThing('Meetpunt Beringen', /^\/v1\.1\/Things\(1\)\/Datastreams$/);
            cy.mount(
                html`<vl-datavis src=${`${FROST}/Things(1)`} period="24h" end="2025-12-01">
                    <vl-datavis-panel>
                        <vl-text annotation slot="subtitle">Eigen ondertitel</vl-text>
                        <vl-chart-line></vl-chart-line>
                    </vl-datavis-panel>
                </vl-datavis>`,
            );

            cy.get('vl-datavis-panel').should(($panel) =>
                expect(readPanelText($panel[0], 'subtitle')).to.equal('Eigen ondertitel'),
            );
            panelSubtitle().find('.source-subtitle').should('not.be.visible');
        });

        it('should show the period before there is a src', () => {
            cy.mount(
                html`<vl-datavis period="24h" end="2025-12-01">
                    <vl-datavis-panel><vl-chart-line></vl-chart-line></vl-datavis-panel>
                </vl-datavis>`,
            );
            panelSubtitle().find('.source-subtitle').should('have.text', '1 dec 2025');

            cy.get('vl-datavis').invoke('attr', 'end', '2025-11-30');

            panelSubtitle().find('.source-subtitle').should('have.text', '30 nov 2025');
        });

        it('should follow a new src: other measuring point, other data', () => {
            answerThing('Meetpunt Beringen', /^\/v1\.1\/Things\(1\)\/Datastreams$/);
            answerThing('Meetpunt Temse', /^\/v1\.1\/Things\(2\)\/Datastreams$/);
            cy.mount(
                html`<vl-datavis src=${`${FROST}/Things(1)`} period="24h" end="2025-12-01">
                    <vl-datavis-panel><vl-chart-line></vl-chart-line></vl-datavis-panel>
                </vl-datavis>`,
            );
            panelSubtitle().find('.source-subtitle').should('have.text', 'Meetpunt Beringen, 1 dec 2025');

            cy.get('vl-datavis').invoke('attr', 'src', `${FROST}/Things(2)`);

            panelSubtitle().find('.source-subtitle').should('have.text', 'Meetpunt Temse, 1 dec 2025');
            chart().find('.legend, .plot').should('contain.text', 'Meetpunt Temse');
        });
    });

    it('should read every Datastream of the server from the service root, and pick one with stream', () => {
        const temse = toMockDatastreams({
            name: 'Meetpunt Temse',
            Datastreams: [{ ...thing.Datastreams[0], name: 'NO2' }],
        });
        const beringen = toMockDatastreams(thing);
        cy.intercept(
            { method: 'GET', pathname: /^\/v1\.1\/Datastreams$/ },
            { value: [...beringen.value, ...temse.value] },
        ).as('server');
        cy.intercept(
            { method: 'GET', pathname: /^\/v1\.1\/Datastreams\(1\)\/Observations$/ },
            page([['2025-12-01T10:00:00Z', 0.4]]),
        );
        cy.mount(
            html`<vl-datavis src=${`${FROST}/`} period="24h" end="2025-12-01">
                <vl-chart-line stream="NO2"></vl-chart-line>
            </vl-datavis>`,
        );

        cy.wait('@server').its('request.query.$expand').should('equal', 'Thing,ObservedProperty');
        chart().find('.legend, .plot').should('contain.text', 'Meetpunt Temse');
    });
});
