import { registerWebComponents } from '@domg-wc/common';
import { html } from 'lit';
import { VlChartLineComponent } from './chart/chart-line/vl-chart-line.component';
import type { VlChartChangeEventDetail } from './chart/chart-base/vl-chart.component';
import { VlDatavisPanelComponent } from './panel/panel/vl-datavis-panel.component';
import { readPanelText } from './panel/download-button/panel-title';
import { VlDatavisTimeRangeComponent } from './panel/time-range/vl-datavis-time-range.component';
import {
    buildMockObservations,
    buildMockPlainObservations,
    buildMockThing,
    MOCK_OBSERVATIONS_PATH,
    MOCK_THING_PATH,
    MOCK_THING_SRC,
    readMockPeriod,
    toMockDatastreams,
} from './source/sensorthings.mock';
import { observationCache } from './source/observation-cache';
import { serversWithoutDataArray } from './source/sensorthings';
import { VlDatavisComponent } from './vl-datavis.component';

registerWebComponents([VlDatavisComponent, VlDatavisTimeRangeComponent, VlDatavisPanelComponent, VlChartLineComponent]);

/** De vraag naar de observaties van een periode; die naar de oudste of nieuwste observatie heeft `$top=1`. */
const PERIOD_QUERY = { $resultFormat: 'dataArray' };

const answerWithPeriod = () => {
    cy.intercept({ method: 'GET', pathname: MOCK_THING_PATH }, buildMockThing()).as('thing');
    // Enkel de vragen naar een periode, niet die naar de oudste of nieuwste observatie.
    cy.intercept({ method: 'GET', pathname: MOCK_OBSERVATIONS_PATH, query: PERIOD_QUERY }, (request) =>
        request.reply(buildMockObservations(request.url)),
    ).as('source');
    cy.intercept({ method: 'GET', pathname: MOCK_OBSERVATIONS_PATH, query: { $top: '1' } }, { value: [] });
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

// De cache geldt voor de hele pagina: elke test begint zonder maanden van een vorige test.
beforeEach(() => {
    observationCache.clear();
    serversWithoutDataArray.clear();
});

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

    it('should ask a server without dataArray again for plain observations, and from then on right away', () => {
        const asked: string[] = [];
        const shownValues: number[][] = [];
        cy.intercept({ method: 'GET', pathname: MOCK_THING_PATH }, buildMockThing());
        cy.intercept({ method: 'GET', pathname: MOCK_OBSERVATIONS_PATH }, (request) => {
            const query = new URL(request.url).searchParams;
            if (query.get('$top') === '1') return request.reply({ value: [] });
            const isDataArray = query.has('$resultFormat');
            asked.push(isDataArray ? 'dataArray' : 'gewoon');
            if (isDataArray) return request.reply({ statusCode: 400, body: { message: 'Unknown $resultFormat' } });
            return request.reply(buildMockPlainObservations(request.url));
        });
        const recordShownValues = ({ detail }: CustomEvent<VlChartChangeEventDetail>) => {
            if ('model' in detail) shownValues.push(Array.from(detail.model.series[0].y));
        };
        cy.mount(
            html`<vl-datavis src=${MOCK_THING_SRC} period="24h" end="2026-09-10" @vl-chart-change=${recordShownValues}>
                <vl-datavis-time-range></vl-datavis-time-range>
                <vl-chart-line></vl-chart-line>
            </vl-datavis>`,
        );

        cy.wrap(shownValues).should('have.length.greaterThan', 0);
        cy.then(() => {
            expect(shownValues[shownValues.length - 1]).to.deep.equal([0.28, 0.28 + 0.03]);
            expect(asked).to.deep.equal(['dataArray', 'gewoon']);
        });
        stepButton('previous').click();
        cy.wrap(asked).should('have.length', 3);
        cy.then(() => expect(asked[2], 'de volgende dag meteen gewoon').to.equal('gewoon'));
    });

    it('should ask each month of a period at the same time and give the chart all data in order of time', () => {
        const ANSWER_DELAY = 400;
        const asked: { from: string; at: number }[] = [];
        const shownTimes: number[][] = [];
        cy.intercept({ method: 'GET', pathname: MOCK_THING_PATH }, buildMockThing());
        cy.intercept({ method: 'GET', pathname: MOCK_OBSERVATIONS_PATH, query: PERIOD_QUERY }, (request) => {
            asked.push({ from: readMockPeriod(request.url).from, at: Date.now() });
            request.reply({ body: buildMockObservations(request.url), delay: ANSWER_DELAY });
        }).as('source');
        cy.intercept({ method: 'GET', pathname: MOCK_OBSERVATIONS_PATH, query: { $top: '1' } }, { value: [] });
        const recordShownTimes = ({ detail }: CustomEvent<VlChartChangeEventDetail>) => {
            if ('model' in detail) shownTimes.push(Array.from(detail.model.series[0].x as Float64Array));
        };
        cy.mount(
            html`<vl-datavis src=${MOCK_THING_SRC} period="30d" end="2026-09-10" @vl-chart-change=${recordShownTimes}>
                <vl-chart-line></vl-chart-line>
            </vl-datavis>`,
        );

        cy.wait(['@source', '@source']).then(() => {
            expect(asked.map(({ from }) => from).sort()).to.deep.equal([
                day(2026, 8, 12).toISOString(),
                day(2026, 9, 1).toISOString(),
            ]);
            // Na elkaar zou de tweede vraag pas na het eerste antwoord vertrekken.
            expect(Math.abs(asked[0].at - asked[1].at), 'tegelijk gevraagd').to.be.lessThan(ANSWER_DELAY);
        });
        cy.wrap(shownTimes).should('have.length.greaterThan', 0);
        cy.then(() => {
            const times = shownTimes[shownTimes.length - 1];
            expect(times).to.have.length(4);
            expect(times[0]).to.equal(day(2026, 8, 12).getTime());
            expect([...times].sort((first, second) => first - second)).to.deep.equal(times);
        });
    });

    it('should remember a server without dataArray only when it answers without', () => {
        const asked: string[] = [];
        cy.intercept({ method: 'GET', pathname: MOCK_THING_PATH }, buildMockThing());
        cy.intercept({ method: 'GET', pathname: MOCK_OBSERVATIONS_PATH }, (request) => {
            const query = new URL(request.url).searchParams;
            if (query.get('$top') === '1') return request.reply({ value: [] });
            const isDataArray = query.has('$resultFormat');
            asked.push(isDataArray ? 'dataArray' : 'gewoon');
            // Een 400 om een andere reden: ook zonder dataArray lukt het niet.
            return request.reply({ statusCode: isDataArray ? 400 : 500, body: {} });
        });
        cy.mount(
            html`<vl-datavis src=${MOCK_THING_SRC} period="24h" end="2026-09-10">
                <vl-datavis-time-range></vl-datavis-time-range>
                <vl-chart-line></vl-chart-line>
            </vl-datavis>`,
        );

        cy.wrap(asked).should('have.length', 2);
        stepButton('previous').click();
        cy.wrap(asked).should('have.length.greaterThan', 2);
        cy.then(() => expect(asked[2], 'de volgende dag opnieuw met dataArray').to.equal('dataArray'));
    });

    it('should not keep the month of today, also when the source says it measures beyond today', () => {
        const today = new Date();
        const pad = (value: number) => String(value).padStart(2, '0');
        const end = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
        const yesterday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1);
        const todayFrom = new Date(today.getFullYear(), today.getMonth(), today.getDate()).toISOString();
        const asked: string[] = [];
        cy.intercept(
            { method: 'GET', pathname: MOCK_THING_PATH },
            buildMockThing(undefined, '2020-01-01T00:00:00Z/2099-12-31T00:00:00Z'),
        );
        cy.intercept({ method: 'GET', pathname: MOCK_OBSERVATIONS_PATH, query: PERIOD_QUERY }, (request) => {
            asked.push(readMockPeriod(request.url).from);
            request.reply(buildMockObservations(request.url));
        }).as('source');
        cy.intercept({ method: 'GET', pathname: MOCK_OBSERVATIONS_PATH, query: { $top: '1' } }, { value: [] });
        cy.mount(
            html`<vl-datavis src=${MOCK_THING_SRC} period="24h" end=${end(today)}>
                <vl-chart-line></vl-chart-line>
            </vl-datavis>`,
        );
        cy.wait('@source');

        cy.get('vl-datavis').invoke('attr', 'end', end(yesterday));
        cy.wait('@source');
        cy.get('vl-datavis').invoke('attr', 'end', end(today));

        cy.wait('@source').then(() => expect(asked.filter((from) => from === todayFrom)).to.have.length(2));
    });

    it('should ask a finished month only once, and the month the source still measures in every time', () => {
        const asked: string[] = [];
        // De bron mat het laatst op 5 september: augustus is voorbij, september loopt nog.
        cy.intercept(
            { method: 'GET', pathname: MOCK_THING_PATH },
            buildMockThing(undefined, '2026-01-01T00:00:00Z/2026-09-05T12:00:00Z'),
        );
        cy.intercept({ method: 'GET', pathname: MOCK_OBSERVATIONS_PATH, query: PERIOD_QUERY }, (request) => {
            asked.push(readMockPeriod(request.url).from);
            request.reply(buildMockObservations(request.url));
        }).as('source');
        cy.intercept({ method: 'GET', pathname: MOCK_OBSERVATIONS_PATH, query: { $top: '1' } }, { value: [] });
        cy.mount(
            html`<vl-datavis src=${MOCK_THING_SRC} period="30d" end="2026-09-10">
                <vl-chart-line></vl-chart-line>
            </vl-datavis>`,
        );
        cy.wait(['@source', '@source']);

        cy.get('vl-datavis').invoke('attr', 'end', '2026-08-20');
        cy.wait(['@source', '@source']);
        cy.then(() => (asked.length = 0));
        cy.get('vl-datavis').invoke('attr', 'end', '2026-09-10');

        cy.wait('@source').then(() => expect(asked).to.deep.equal([day(2026, 9, 1).toISOString()]));
        chart().find('.plot .main-svg').should('exist');
        // Even wachten: een tweede vraag naar augustus zou nu vertrekken.
        cy.wait(300).then(() => expect(asked).to.have.length(1));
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

    it('should wait calmly without src: a message instead of the loading skeleton, and no request', () => {
        let requests = 0;
        cy.intercept({ method: 'GET', url: '**' }, () => {
            requests += 1;
        });
        cy.mount(
            html`<vl-datavis period="24h" end="2026-08-28">
                <vl-chart-line></vl-chart-line>
            </vl-datavis>`,
        );

        chart().find('vl-alert[type="info"]').should('contain.text', 'Kies een meetpunt');
        chart().find('.skeleton').should('not.exist');
        chart().find('.plot').should('not.be.visible');
        cy.then(() => expect(requests).to.equal(0));
    });

    it('should offer to retry when the source has a problem, and draw the chart when it answers again', () => {
        cy.intercept({ method: 'GET', pathname: MOCK_THING_PATH }, { statusCode: 503 }).as('down');
        cy.mount(
            html`<vl-datavis src=${MOCK_THING_SRC} period="24h" end="2026-08-28">
                <vl-chart-line></vl-chart-line>
            </vl-datavis>`,
        );

        cy.wait('@down');
        chart().find('vl-alert[type="error"]').should('contain.text', 'kunnen nu niet opgehaald worden');
        answerWithPeriod();
        chart().find('vl-alert vl-button').contains('Opnieuw proberen').click();

        cy.wait('@thing');
        chart().find('.plot .main-svg').should('exist');
        chart().find('vl-alert').should('not.exist');
    });

    it('should offer to retry when the source cannot be reached', () => {
        cy.intercept({ method: 'GET', pathname: MOCK_THING_PATH }, { forceNetworkError: true }).as('unreachable');
        cy.mount(
            html`<vl-datavis src=${MOCK_THING_SRC} period="24h" end="2026-08-28">
                <vl-chart-line></vl-chart-line>
            </vl-datavis>`,
        );

        cy.wait('@unreachable');
        chart().find('vl-alert vl-button').should('contain.text', 'Opnieuw proberen');
    });

    it('should not offer to retry a source that does not exist', () => {
        cy.intercept({ method: 'GET', pathname: MOCK_THING_PATH }, { statusCode: 404 }).as('missing');
        cy.mount(
            html`<vl-datavis src=${MOCK_THING_SRC} period="24h" end="2026-08-28">
                <vl-chart-line></vl-chart-line>
            </vl-datavis>`,
        );

        cy.wait('@missing');
        chart().find('vl-alert[type="error"]').should('contain.text', 'kan nu niet getoond worden');
        chart().find('vl-alert vl-button').should('not.exist');
    });

    it('should go from no src to data and back to waiting when the src is removed', () => {
        answerWithPeriod();
        cy.mount(
            html`<vl-datavis period="7d" end="2026-08-28">
                <vl-chart-line></vl-chart-line>
            </vl-datavis>`,
        );
        chart().find('vl-alert[type="info"]').should('contain.text', 'Kies een meetpunt');

        cy.get('vl-datavis').invoke('attr', 'src', MOCK_THING_SRC);

        cy.wait('@source');
        chart().find('.plot .main-svg').should('exist');
        chart().find('vl-alert').should('not.exist');

        cy.get('vl-datavis').invoke('removeAttr', 'src');

        chart().find('vl-alert[type="info"]').should('contain.text', 'Kies een meetpunt');
        chart().find('.plot').should('not.be.visible');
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
        // De bron antwoordt pas als het laden nagekeken is, zodat een trage machine de test niet laat falen.
        let answer = () => {};
        const isChecked = new Promise<void>((resolve) => (answer = resolve));
        let requests = 0;
        cy.intercept({ method: 'GET', pathname: MOCK_THING_PATH }, buildMockThing());
        cy.intercept({ method: 'GET', pathname: MOCK_OBSERVATIONS_PATH, query: PERIOD_QUERY }, async (request) => {
            requests += 1;
            if (requests > 1) await isChecked;
            request.reply(buildMockObservations(request.url));
        });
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
        chart()
            .find('.unit')
            .should('exist')
            .then(() => answer());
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
        cy.intercept({ method: 'GET', pathname: MOCK_OBSERVATIONS_PATH, query: PERIOD_QUERY }, (request) => {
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
            expect(request.query['$expand']).to.equal('Thing($expand=Locations($select=name;$top=1)),ObservedProperty');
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
        // De vraag naar de oudste observatie, voor de time-range: niet als pagina van de periode.
        cy.intercept({ method: 'GET', pathname: /Observations$/, query: { $top: '1' } }, { value: [] });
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

    describe('series', () => {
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

        it('should load a chart that is added after the source was moved on the page', () => {
            answerTwoUnits();
            cy.mount(
                html`<div class="place">
                    <vl-datavis src=${`${FROST}/Things(1)`} period="24h" end="2025-12-01">
                        <vl-chart-line id="magnetic" series="Magnetische fluxdichtheid — SENS-269"></vl-chart-line>
                    </vl-datavis>
                </div>`,
            );
            cy.get('#magnetic').shadow().find('.unit').should('contain.text', 'µT');

            cy.get('vl-datavis').then(($datavis) => {
                const datavis = $datavis[0];
                datavis.remove();
                document.querySelector('.place')?.append(datavis);
                const electric = document.createElement('vl-chart-line');
                electric.id = 'electric';
                electric.setAttribute('series', 'Elektrische veldsterkte — SENS-269');
                datavis.append(electric);
            });

            cy.get('#electric').shadow().find('.unit').should('contain.text', 'V/m');
        });

        it('should fetch only the stream a chart shows now for a new period, not the ones it showed before', () => {
            answerTwoUnits();
            cy.mount(
                html`<vl-datavis src=${`${FROST}/Things(1)`} period="24h" end="2025-12-01">
                    <vl-chart-line series="Magnetische fluxdichtheid — SENS-269"></vl-chart-line>
                </vl-datavis>`,
            );
            cy.wait('@magnetic');
            cy.get('vl-chart-line').invoke('attr', 'series', 'Elektrische veldsterkte — SENS-269');
            cy.wait('@electric');

            cy.get('vl-datavis').invoke('attr', 'end', '2025-12-02');

            cy.wait('@electric');
            cy.get('@magnetic.all').should('have.length', 1);
        });

        it('should no longer fetch the stream of a removed chart for a new period', () => {
            answerTwoUnits();
            cy.mount(
                html`<vl-datavis src=${`${FROST}/Things(1)`} period="24h" end="2025-12-01">
                    <vl-chart-line id="magnetic" series="Magnetische fluxdichtheid — SENS-269"></vl-chart-line>
                    <vl-chart-line id="electric" series="Elektrische veldsterkte — SENS-269"></vl-chart-line>
                </vl-datavis>`,
            );
            cy.wait(['@magnetic', '@electric']);
            cy.get('#magnetic').invoke('remove');

            cy.get('vl-datavis').invoke('attr', 'end', '2025-12-02');

            cy.wait('@electric');
            cy.get('@magnetic.all').should('have.length', 1);
        });

        it('should give each chart the one stream it names, with its own unit, from one request per stream', () => {
            answerTwoUnits();
            cy.mount(
                html`<vl-datavis src=${`${FROST}/Things(1)`} period="24h" end="2025-12-01">
                    <vl-chart-line id="magnetic" series="Magnetische fluxdichtheid — SENS-269"></vl-chart-line>
                    <vl-chart-line id="electric" series="Elektrische veldsterkte — SENS-269"></vl-chart-line>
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
            cy.get('@warn').should('be.calledWithMatch', /kies per grafiek één grootheid met `observed-property`/);
        });

        it('should name the streams there are when the chart asks for one that does not exist', () => {
            answerTwoUnits();
            cy.window().then((win) => cy.spy(win.console, 'warn').as('warn'));
            cy.mount(
                html`<vl-datavis src=${`${FROST}/Things(1)`} period="24h" end="2025-12-01">
                    <vl-chart-line series="Magnetische fluxdichtheid"></vl-chart-line>
                </vl-datavis>`,
            );

            chart().find('vl-alert[type="error"]').should('exist');
            cy.get('@warn')
                .should('be.calledWithMatch', /geen meetreeks "Magnetische fluxdichtheid"/)
                .and('be.calledWithMatch', /"Elektrische veldsterkte — SENS-269"/);
        });

        it('should give each chart the quantity it names, also after the page chooses another measuring point', () => {
            answerTwoUnits();
            // Een ander meetpunt: dezelfde grootheden, maar de Datastreams noemen een andere sensor.
            const otherThing = {
                name: 'Meetpunt Temse',
                Datastreams: [
                    {
                        ...twoUnits.Datastreams[0],
                        '@iot.selfLink': `${FROST}/Datastreams(4)`,
                        name: 'Magnetische fluxdichtheid — SENS-270',
                    },
                    {
                        ...twoUnits.Datastreams[1],
                        '@iot.selfLink': `${FROST}/Datastreams(5)`,
                        name: 'Elektrische veldsterkte — SENS-270',
                    },
                ],
            };
            cy.intercept(
                { method: 'GET', pathname: /^\/v1\.1\/Things\(2\)\/Datastreams$/ },
                toMockDatastreams(otherThing),
            );
            cy.intercept(
                { method: 'GET', pathname: /^\/v1\.1\/Datastreams\(4\)\/Observations$/ },
                page([['2025-12-01T10:00:00Z', 0.7]]),
            ).as('otherMagnetic');
            cy.mount(
                html`<vl-datavis src=${`${FROST}/Things(1)`} period="24h" end="2025-12-01">
                    <vl-chart-line id="magnetic" observed-property="Magnetische fluxdichtheid"></vl-chart-line>
                    <vl-chart-line id="electric" observed-property="Elektrische veldsterkte"></vl-chart-line>
                </vl-datavis>`,
            );

            cy.get('#magnetic').shadow().find('.unit').should('contain.text', 'µT');
            cy.get('#electric').shadow().find('.unit').should('contain.text', 'V/m');

            cy.get('vl-datavis').invoke('attr', 'src', `${FROST}/Things(2)`);

            cy.wait('@otherMagnetic');
            cy.get('#magnetic').shadow().find('.legend, .plot').should('contain.text', 'Meetpunt Temse');
            cy.get('#magnetic').shadow().find('vl-alert').should('not.exist');
        });

        it('should name the quantities there are when the chart asks for one the source does not measure', () => {
            answerTwoUnits();
            cy.window().then((win) => cy.spy(win.console, 'warn').as('warn'));
            cy.mount(
                html`<vl-datavis src=${`${FROST}/Things(1)`} period="24h" end="2025-12-01">
                    <vl-chart-line observed-property="NO2"></vl-chart-line>
                </vl-datavis>`,
            );

            chart().find('vl-alert[type="error"]').should('exist');
            cy.get('@warn')
                .should('be.calledWithMatch', /meet geen "NO2"/)
                .and('be.calledWithMatch', /"Elektrische veldsterkte"/);
        });

        it('should fetch only the stream that a chart names', () => {
            answerTwoUnits();
            cy.mount(
                html`<vl-datavis src=${`${FROST}/Things(1)`} period="24h" end="2025-12-01">
                    <vl-chart-line series="Magnetische fluxdichtheid — SENS-269"></vl-chart-line>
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
                    <vl-chart-line series="Elektrische veldsterkte — SENS-269"></vl-chart-line>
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
                        series="Elektrische veldsterkte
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
                    <vl-chart-line series="Magnetische fluxdichtheid — SENS-269"></vl-chart-line>
                </vl-datavis>`,
            );
            chart().find('.unit').should('contain.text', 'µT');

            cy.get('vl-chart-line').invoke('attr', 'series', 'Elektrische veldsterkte — SENS-269');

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
            // Ook op de PNG.
            cy.get('vl-datavis-panel').should(($panel) =>
                expect(readPanelText($panel[0], 'subheading')).to.equal('Meetpunt Beringen, 1 dec 2025'),
            );
        });

        it('should fill heading and subheading with own words and the measuring point, also for the PNG', () => {
            cy.intercept(
                { method: 'GET', pathname: /^\/v1\.1\/Things\(1\)\/Datastreams$/ },
                toMockDatastreams({
                    ...thing,
                    name: 'Meetpunt Kruibeke',
                    description: 'Verzonnen meetpunt voor de demo.',
                    properties: { lijn: '380 kV' },
                    location: 'Kruibeke',
                }),
            );
            cy.mount(
                html`<vl-datavis src=${`${FROST}/Things(1)`} period="24h" end="2025-12-01">
                    <vl-datavis-panel
                        heading="ELF in {location}"
                        subheading="{description} Lijn {properties.lijn}, {period}"
                    >
                        <vl-chart-line></vl-chart-line>
                    </vl-datavis-panel>
                </vl-datavis>`,
            );

            panelSubtitle().find('.data-title').should('have.text', 'ELF in Kruibeke');
            panelSubtitle()
                .find('.source-subtitle')
                .should('have.text', 'Verzonnen meetpunt voor de demo. Lijn 380 kV, 1 dec 2025');
            cy.get('vl-datavis-panel').should(($panel) => {
                expect(readPanelText($panel[0], 'heading')).to.equal('ELF in Kruibeke');
                expect(readPanelText($panel[0], 'subheading')).to.equal(
                    'Verzonnen meetpunt voor de demo. Lijn 380 kV, 1 dec 2025',
                );
            });
            panelSubtitle().find('.data-title').shadow().find('h3').should('exist');
        });

        it('should give the heading its own level and appearance', () => {
            answerThing('Meetpunt Beringen', /^\/v1\.1\/Things\(1\)\/Datastreams$/);
            cy.mount(
                html`<vl-datavis src=${`${FROST}/Things(1)`} period="24h" end="2025-12-01">
                    <vl-datavis-panel heading-level="2" heading-appearance="3" heading="ELF bij {name}">
                        <vl-chart-line></vl-chart-line>
                    </vl-datavis-panel>
                </vl-datavis>`,
            );

            panelSubtitle()
                .find('.data-title')
                .should('have.attr', 'type', 'h2')
                .and('have.attr', 'appearance', 'h3')
                .shadow()
                .find('h2')
                .should('have.class', 'h3');
        });

        it('should follow another measuring point in its heading', () => {
            answerThing('Meetpunt Beringen', /^\/v1\.1\/Things\(1\)\/Datastreams$/);
            answerThing('Meetpunt Temse', /^\/v1\.1\/Things\(2\)\/Datastreams$/);
            cy.mount(
                html`<vl-datavis src=${`${FROST}/Things(1)`} period="24h" end="2025-12-01">
                    <vl-datavis-panel heading="ELF bij {name}"><vl-chart-line></vl-chart-line></vl-datavis-panel>
                </vl-datavis>`,
            );
            panelSubtitle().find('.data-title').should('have.text', 'ELF bij Meetpunt Beringen');

            cy.get('vl-datavis').invoke('attr', 'src', `${FROST}/Things(2)`);

            panelSubtitle().find('.data-title').should('have.text', 'ELF bij Meetpunt Temse');
        });

        it('should warn once about a field it does not know, and name the fields there are', () => {
            answerThing('Meetpunt Beringen', /^\/v1\.1\/Things\(1\)\/Datastreams$/);
            cy.window().then((win) => cy.spy(win.console, 'warn').as('warn'));
            cy.mount(
                html`<vl-datavis src=${`${FROST}/Things(1)`} period="24h" end="2025-12-01">
                    <vl-datavis-panel heading="ELF in {gemeente}"><vl-chart-line></vl-chart-line></vl-datavis-panel>
                </vl-datavis>`,
            );

            panelSubtitle().find('.data-title').should('have.text', 'ELF in');
            cy.get('@warn')
                .should('be.calledWithMatch', /onbekend veld \{gemeente\}/)
                .and('be.calledWithMatch', /\{location\}/);
            cy.get('@warn').then((warn) => {
                const calls = (warn as unknown as sinon.SinonSpy).getCalls();
                expect(calls.filter((call) => String(call.args[0]).includes('{gemeente}'))).to.have.length(1);
            });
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

        it('should never let a late answer of a src it left show, A → B → A within 100 ms', () => {
            answerThing('Meetpunt Beringen', /^\/v1\.1\/Things\(1\)\/Datastreams$/);
            cy.intercept({ method: 'GET', pathname: /^\/v1\.1\/Things\(2\)\/Datastreams$/ }, (request) =>
                request.reply({ body: toMockDatastreams({ ...thing, name: 'Meetpunt Temse' }), delay: 600 }),
            );
            cy.mount(
                html`<vl-datavis src=${`${FROST}/Things(1)`} period="24h" end="2025-12-01">
                    <vl-datavis-panel><vl-chart-line></vl-chart-line></vl-datavis-panel>
                </vl-datavis>`,
            );
            chart().find('.legend, .plot').should('contain.text', 'Meetpunt Beringen');

            cy.get('vl-datavis').then(($datavis) => {
                $datavis.attr('src', `${FROST}/Things(2)`);
                setTimeout(() => $datavis.attr('src', `${FROST}/Things(1)`), 50);
            });
            // Langer dan het late antwoord van Temse.
            cy.wait(800);

            panelSubtitle().find('.source-subtitle').should('have.text', 'Meetpunt Beringen, 1 dec 2025');
            chart().find('.legend, .plot').should('contain.text', 'Meetpunt Beringen').and('not.contain.text', 'Temse');
        });

        it('should load again when it is put back on the page while it was loading', () => {
            let isAsked = false;
            cy.intercept({ method: 'GET', pathname: /^\/v1\.1\/Things\(1\)\/Datastreams$/ }, (request) => {
                isAsked = true;
                request.reply({ body: toMockDatastreams({ ...thing, name: 'Meetpunt Beringen' }), delay: 300 });
            });
            cy.mount(
                html`<div class="place">
                    <vl-datavis src=${`${FROST}/Things(1)`} period="24h" end="2025-12-01">
                        <vl-datavis-panel heading="ELF in {name}"><vl-chart-line></vl-chart-line></vl-datavis-panel>
                    </vl-datavis>
                </div>`,
            );

            // Zoals een kaart die haar popup opnieuw plaatst: weg en terug, terwijl de bron nog antwoordt.
            cy.wrap(null).should(() => expect(isAsked).to.equal(true));
            cy.get('vl-datavis').then(($datavis) => {
                const datavis = $datavis[0];
                datavis.remove();
                document.querySelector('.place')?.append(datavis);
            });

            chart().find('.legend, .plot').should('contain.text', 'Meetpunt Beringen');
            cy.get('vl-datavis-panel').shadow().find('.data-title').should('have.text', 'ELF in Meetpunt Beringen');
        });
    });

    it('should fetch nothing from a service root until a chart picks a series', () => {
        let requests = 0;
        cy.intercept({ method: 'GET', hostname: 'frost.example' }, (request) => {
            requests += 1;
            request.reply({ value: [] });
        });
        cy.mount(
            html`<vl-datavis src=${FROST} period="24h">
                <vl-datavis-panel>
                    <vl-datavis-time-range></vl-datavis-time-range>
                    <vl-chart-line></vl-chart-line>
                </vl-datavis-panel>
            </vl-datavis>`,
        );

        chart().find('vl-alert[type="info"]').should('contain.text', 'Kies een meetpunt');
        chart().find('.skeleton').should('not.exist');
        cy.then(() => expect(requests, 'vragen aan de server').to.equal(0));
    });

    it('should show that it loads, not ask for a choice, while a service root answers slowly', () => {
        cy.intercept(
            { method: 'GET', pathname: /^\/v1\.1\/Datastreams$/ },
            { body: toMockDatastreams(thing), delay: 2000 },
        );
        cy.intercept(
            { method: 'GET', pathname: /^\/v1\.1\/Datastreams\(1\)\/Observations$/ },
            page([['2025-12-01T10:00:00Z', 0.4]]),
        );
        cy.mount(
            html`<vl-datavis src=${FROST} period="24h" end="2025-12-01">
                <vl-chart-line></vl-chart-line>
            </vl-datavis>`,
        );

        chart().find('vl-alert[type="info"]').should('contain.text', 'Kies een meetpunt');
        cy.get('vl-chart-line').invoke('attr', 'series', thing.Datastreams[0].name);
        // Korter dan de vertraging van de server: de melding moet weg zijn vóór het antwoord er is.
        chart().find('.skeleton', { timeout: 1000 }).should('exist');
        chart().find('vl-alert').should('not.exist');
        chart().find('.legend, .plot').should('contain.text', 'Meetpunt Beringen');
    });

    it('should show a chart with series next to one that waits for a choice at a service root', () => {
        const temse = toMockDatastreams({
            name: 'Meetpunt Temse',
            Datastreams: [{ ...thing.Datastreams[0], name: 'NO2' }],
        });
        cy.intercept({ method: 'GET', pathname: /^\/v1\.1\/Datastreams$/ }, temse).as('server');
        cy.intercept(
            { method: 'GET', pathname: /^\/v1\.1\/Datastreams\(1\)\/Observations$/ },
            page([['2025-12-01T10:00:00Z', 0.4]]),
        );
        cy.mount(
            html`<vl-datavis src=${FROST} period="24h" end="2025-12-01">
                <vl-chart-line id="no2" series="NO2"></vl-chart-line>
                <vl-chart-line id="all"></vl-chart-line>
            </vl-datavis>`,
        );

        cy.wait('@server');
        cy.get('#no2').shadow().find('.legend, .plot').should('contain.text', 'Meetpunt Temse');
        cy.get('#all').shadow().find('vl-alert[type="info"]').should('contain.text', 'Kies een meetpunt');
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
                <vl-chart-line series="NO2"></vl-chart-line>
            </vl-datavis>`,
        );

        cy.wait('@server')
            .its('request.query.$expand')
            .should('equal', 'Thing($expand=Locations($select=name;$top=1)),ObservedProperty');
        chart().find('.legend, .plot').should('contain.text', 'Meetpunt Temse');
    });
});
