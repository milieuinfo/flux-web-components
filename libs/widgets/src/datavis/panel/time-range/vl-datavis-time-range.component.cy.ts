import { registerWebComponents } from '@domg-wc/common';
import { html } from 'lit';
import { VlChartLineComponent } from '../../chart/chart-line/vl-chart-line.component';
import { describePeriod, startOfDay } from '../../utils/period';
import {
    buildMockObservations,
    buildMockThing,
    MOCK_OBSERVATIONS_PATH,
    MOCK_THING_PATH,
    MOCK_THING_SRC,
    readMockPeriod,
} from '../../source/sensorthings.mock';
import { VlDatavisComponent } from '../../vl-datavis.component';
import { VlDatavisPanelComponent } from '../panel/vl-datavis-panel.component';
import { VlDatavisTimeRangeComponent } from './vl-datavis-time-range.component';

registerWebComponents([VlDatavisComponent, VlDatavisTimeRangeComponent, VlDatavisPanelComponent, VlChartLineComponent]);

const answerWithPeriod = () => {
    cy.intercept({ method: 'GET', pathname: MOCK_THING_PATH }, buildMockThing());
    // Enkel de vragen naar een periode, niet die naar de nieuwste observatie.
    cy.intercept(
        { method: 'GET', pathname: MOCK_OBSERVATIONS_PATH, query: { $resultFormat: 'dataArray' } },
        (request) => request.reply(buildMockObservations(request.url)),
    ).as('source');
    cy.intercept({ method: 'GET', pathname: MOCK_OBSERVATIONS_PATH, query: { $top: '1' } }, { value: [] });
};
/** De oudste meting van de bron; na `answerWithPeriod`, zodat deze vraag voorgaat. */
const answerFirstMeasurement = (time: string) =>
    cy.intercept(
        { method: 'GET', pathname: MOCK_OBSERVATIONS_PATH, query: { $top: '1', $orderby: 'phenomenonTime asc' } },
        { value: [{ phenomenonTime: time }] },
    );
/** De periode die de root bij de bron vroeg. */
const askedPeriod = () => cy.wait('@source').then(({ request }) => readMockPeriod(request.url));

const period = () => cy.get('vl-datavis-time-range').shadow();
/** De knop in een vl-button van de time-range: `previous` of `next`. */
const stepButton = (name: string) => period().find(`vl-button.${name}`).shadow().find('button');
const day = (year: number, month: number, date: number) => new Date(year, month - 1, date);

describe('cypress-component - widgets - vl-datavis-time-range', () => {
    it('should fetch again when the reader picks another length', () => {
        answerWithPeriod();
        cy.mount(
            html`<vl-datavis src=${MOCK_THING_SRC} period="24h" end="2026-08-28">
                <vl-datavis-time-range></vl-datavis-time-range>
                <vl-chart-line></vl-chart-line>
            </vl-datavis>`,
        );
        cy.wait('@source');

        period().contains('label', '30 dagen').click();

        askedPeriod()
            .its('from')
            .should('equal', day(2026, 7, 30).toISOString());
        period().find('input[value="30d"]').should('be.checked');
        period()
            .find('.current')
            .should('have.text', describePeriod({ duration: '30d', end: day(2026, 8, 28) }));
    });

    it('should offer only the lengths in durations', () => {
        answerWithPeriod();
        cy.mount(
            html`<vl-datavis src=${MOCK_THING_SRC} period="24h" end="2026-08-28">
                <vl-datavis-time-range durations="24h 7d 30d"></vl-datavis-time-range>
                <vl-chart-line></vl-chart-line>
            </vl-datavis>`,
        );

        period()
            .find('input[name="duration"]')
            .then(($inputs) => $inputs.toArray().map((input) => (input as HTMLInputElement).value))
            .should('deep.equal', ['24h', '7d', '30d']);
    });

    it('should keep the shown length, also when durations leaves it out, and warn about an unknown length', () => {
        answerWithPeriod();
        cy.mount(
            html`<vl-datavis src=${MOCK_THING_SRC} period="1y" end="2026-08-28">
                <vl-datavis-time-range durations="24h 2w"></vl-datavis-time-range>
                <vl-chart-line></vl-chart-line>
            </vl-datavis>`,
        );
        cy.window().then((win) => cy.spy(win.console, 'warn').as('warn'));
        cy.get('vl-datavis-time-range').invoke('attr', 'durations', '24h 3w');

        period()
            .find('input[name="duration"]')
            .then(($inputs) => $inputs.toArray().map((input) => (input as HTMLInputElement).value))
            .should('deep.equal', ['24h', '1y']);
        period().find('input[value="1y"]').should('be.checked');
        cy.get('@warn').should('have.been.calledWithMatch', /3w/);
    });

    it('should not step back past the first measurement, also not with the calendar', () => {
        answerWithPeriod();
        answerFirstMeasurement('2026-08-20T09:00:00Z');
        cy.mount(
            html`<vl-datavis src=${MOCK_THING_SRC} period="7d" end="2026-08-28">
                <vl-datavis-time-range></vl-datavis-time-range>
                <vl-chart-line></vl-chart-line>
            </vl-datavis>`,
        );

        period().find('vl-datepicker').should('have.attr', 'min-date', '20.08.2026');
        period().find('vl-button.previous').should('not.have.attr', 'disabled');
        stepButton('previous').click();

        period().find('vl-button.previous').should('have.attr', 'disabled');
        // De knop met de focus valt weg: de focus gaat naar volgende.
        period().then(($root) => expect(($root[0] as ShadowRoot).activeElement).to.have.class('next'));
    });

    it('should let the source fetch the first measurement only for a time range', () => {
        answerWithPeriod();
        answerFirstMeasurement('2026-08-20T09:00:00Z').as('first');
        cy.mount(
            html`<vl-datavis src=${MOCK_THING_SRC} period="7d" end="2026-08-28">
                <vl-chart-line></vl-chart-line>
            </vl-datavis>`,
        );
        cy.wait('@source');
        cy.get('vl-chart-line').shadow().find('.plot .main-svg').should('exist');

        cy.get('@first.all').should('have.length', 0);
    });

    it('should say from when there is data for a period before the first measurement', () => {
        answerWithPeriod();
        cy.intercept(
            { method: 'GET', pathname: MOCK_OBSERVATIONS_PATH, query: { $resultFormat: 'dataArray' } },
            { value: [] },
        );
        answerFirstMeasurement('2026-08-20T09:00:00Z');
        cy.mount(
            html`<vl-datavis src=${MOCK_THING_SRC} period="24h" end="2026-08-10">
                <vl-datavis-time-range></vl-datavis-time-range>
                <vl-chart-line></vl-chart-line>
            </vl-datavis>`,
        );

        cy.get('vl-chart-line').shadow().find('vl-alert').should('contain.text', 'Geen metingen vóór 20 aug 2026.');
    });

    it('should step a whole period back and forward', () => {
        answerWithPeriod();
        cy.mount(
            html`<vl-datavis src=${MOCK_THING_SRC} period="7d" end="2026-08-28">
                <vl-datavis-time-range></vl-datavis-time-range>
                <vl-chart-line></vl-chart-line>
            </vl-datavis>`,
        );
        cy.wait('@source');

        stepButton('previous').click();
        askedPeriod()
            .its('to')
            .should('equal', day(2026, 8, 22).toISOString());
        period()
            .find('.current')
            .should('have.text', describePeriod({ duration: '7d', end: day(2026, 8, 21) }));

        stepButton('next').click();
        askedPeriod()
            .its('to')
            .should('equal', day(2026, 8, 29).toISOString());
    });

    it('should jump to the day the reader picks, keeping the length', () => {
        answerWithPeriod();
        cy.mount(
            html`<vl-datavis src=${MOCK_THING_SRC} period="7d" end="2026-12-01">
                <vl-datavis-time-range></vl-datavis-time-range>
                <vl-chart-line></vl-chart-line>
            </vl-datavis>`,
        );
        // 25 november tot 1 december: twee maanden, dus twee vragen.
        cy.wait(['@source', '@source']);

        period().find('vl-datepicker.end').should('have.attr', 'format', 'd.m.Y');
        period().find('vl-datepicker.end').shadow().find('input.vl-input-field').clear().type('15082026').blur();
        askedPeriod()
            .its('to')
            .should('equal', day(2026, 8, 16).toISOString());
        period()
            .find('.current')
            .should('have.text', describePeriod({ duration: '7d', end: day(2026, 8, 15) }));
    });

    it('should not go past today', () => {
        answerWithPeriod();
        cy.mount(
            html`<vl-datavis src=${MOCK_THING_SRC} period="24h">
                <vl-datavis-time-range></vl-datavis-time-range>
                <vl-chart-line></vl-chart-line>
            </vl-datavis>`,
        );
        cy.wait('@source');

        period().find('vl-button.next').should('have.attr', 'disabled');

        stepButton('previous').click();
        cy.wait('@source');
        period().find('vl-button.next').should('not.have.attr', 'disabled');
        stepButton('next').click();

        const tomorrow = new Date(startOfDay(new Date()).getTime());
        tomorrow.setDate(tomorrow.getDate() + 1);
        askedPeriod().its('to').should('equal', tomorrow.toISOString());
        period().find('vl-button.next').should('have.attr', 'disabled');
    });

    it('should move the focus to previous when next gets disabled', () => {
        answerWithPeriod();
        cy.mount(
            html`<vl-datavis src=${MOCK_THING_SRC} period="24h">
                <vl-datavis-time-range></vl-datavis-time-range>
                <vl-chart-line></vl-chart-line>
            </vl-datavis>`,
        );
        stepButton('previous').click();
        period().find('vl-button.next').should('not.have.attr', 'disabled');

        stepButton('next').focus().click();

        period().find('vl-button.next').should('have.attr', 'disabled');
        stepButton('previous').should('have.focus');
    });

    it('should join the filters of the panel, under the caption', () => {
        answerWithPeriod();
        cy.mount(
            html`<vl-datavis src=${MOCK_THING_SRC}>
                <vl-datavis-panel>
                    <vl-datavis-time-range></vl-datavis-time-range>
                    <vl-chart-line></vl-chart-line>
                </vl-datavis-panel>
            </vl-datavis>`,
        );

        cy.get('vl-datavis-time-range').should('have.attr', 'slot', 'filters');
        cy.get('vl-datavis-panel').shadow().find('.header').next().should('match', 'slot[name="filters"]');
    });
});

describe('cypress-component - widgets - vl-datavis-time-range - accessibility', () => {
    it('should be accessible', () => {
        answerWithPeriod();
        cy.mount(
            html`<vl-datavis src=${MOCK_THING_SRC} period="7d" end="2026-08-28">
                <vl-datavis-time-range></vl-datavis-time-range>
                <vl-chart-line></vl-chart-line>
            </vl-datavis>`,
        );
        cy.wait('@source');
        cy.injectAxe();

        cy.checkA11y('vl-datavis-time-range');
    });

    describe('forced colors', () => {
        const emulate = (value: string) =>
            Cypress.automation('remote:debugger:protocol', {
                command: 'Emulation.setEmulatedMedia',
                params: { features: [{ name: 'forced-colors', value }] },
            });
        beforeEach(() => cy.wrap(null).then(() => emulate('active')));
        afterEach(() => cy.wrap(null).then(() => emulate('')));

        it('should show which period is chosen', () => {
            answerWithPeriod();
            cy.mount(
                html`<vl-datavis src=${MOCK_THING_SRC} period="7d" end="2026-08-28">
                    <vl-datavis-time-range></vl-datavis-time-range>
                </vl-datavis>`,
            );
            cy.window()
                .its('matchMedia')
                .should((matchMedia) => expect(matchMedia('(forced-colors: active)').matches).to.be.true);

            period()
                .find('.duration span')
                .should(($spans) => {
                    const backgrounds = $spans.toArray().map((span) => getComputedStyle(span).backgroundColor);
                    const chosen = backgrounds[1];
                    expect(backgrounds.filter((background) => background === chosen)).to.have.length(1);
                });
        });
    });
});
