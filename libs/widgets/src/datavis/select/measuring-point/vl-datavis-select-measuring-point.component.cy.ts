import { registerWebComponents } from '@domg-wc/common';
import { VlFormLabelComponent } from '@domg-wc/components/form';
import { html } from 'lit';
import { VlChartLineComponent } from '../../chart/chart-line/vl-chart-line.component';
import type { MeasuringPointCatalogue } from '../../source/measuring-points';
import {
    buildMockObservations,
    buildMockThing,
    MOCK_FROST,
    MOCK_OBSERVATIONS_PATH,
    MOCK_THING_PATH,
} from '../../source/sensorthings.mock';
import { VlDatavisComponent } from '../../vl-datavis.component';
import {
    MEASURING_POINT_CHANGE_EVENT,
    VlDatavisSelectMeasuringPointComponent,
    type VlMeasuringPointChangeEventDetail,
} from './vl-datavis-select-measuring-point.component';

registerWebComponents([
    VlFormLabelComponent,
    VlDatavisSelectMeasuringPointComponent,
    VlDatavisComponent,
    VlChartLineComponent,
]);

const ROOT = MOCK_FROST;
const THINGS_PATH = /^\/v1\.1\/Things$/;

const thing = (id: number, name: string, location?: unknown) => ({
    '@iot.selfLink': `${ROOT}/Things(${id})`,
    name,
    Locations: location ? [{ location }] : [],
});

const answerThings = (value: unknown[], nextLink?: string) =>
    cy
        .intercept({ method: 'GET', hostname: 'frost.example', pathname: THINGS_PATH }, (request) =>
            request.reply({ value, ...(nextLink ? { '@iot.nextLink': nextLink } : {}) }),
        )
        .as('things');

const select = () => cy.get('vl-datavis-select-measuring-point');
const typeSearch = (term: string) => select().click().shadow().find('.vl-select__list .vl-input-field').type(term);
/** De regels in de lijst; Cypress probeert opnieuw tot ze kloppen, ook na de wachttijd voor het zoeken. */
const shouldShowChoices = (expected: string[]) =>
    select()
        .shadow()
        .find('.vl-select__item--choice')
        .should(($items) => expect($items.toArray().map((item) => item.textContent?.trim())).to.deep.equal(expected));

const chosen: VlMeasuringPointChangeEventDetail[] = [];
const recordChoice = ({ detail }: CustomEvent<VlMeasuringPointChangeEventDetail>) => chosen.push(detail);

const mount = () =>
    cy.mount(
        html`<vl-datavis-select-measuring-point
            src=${ROOT}
            @vl-datavis-measuring-point-change=${recordChoice}
        ></vl-datavis-select-measuring-point>`,
    );

describe('cypress-component - widgets - vl-datavis-select-measuring-point', () => {
    beforeEach(() => (chosen.length = 0));

    it('should let the server search the names and show its answer', () => {
        answerThings([thing(1, 'Meetpunt Meerhout'), thing(2, 'Meetpunt Meerdonk')]);
        mount();

        typeSearch('Meer');

        cy.wait('@things').then(({ request }) =>
            expect(new URL(request.url).searchParams.get('$filter')).to.equal("substringof('meer',tolower(name))"),
        );
        shouldShowChoices(['Meetpunt Meerhout', 'Meetpunt Meerdonk']);
    });

    it('should take its name from a visible vl-form-label', () => {
        cy.mount(
            html`<vl-form-label for="meetpunt" label="Meetpunt" block></vl-form-label>
                <vl-datavis-select-measuring-point id="meetpunt" src=${ROOT}></vl-datavis-select-measuring-point>`,
        );
        cy.injectAxe();

        cy.get('vl-form-label').shadow().find('label').should('be.visible').and('contain.text', 'Meetpunt');
        select().should('have.attr', 'label', 'Meetpunt');
        cy.checkA11y('vl-datavis-select-measuring-point');
    });

    it('should give the chosen measuring point with its link for vl-datavis and its place', () => {
        // Zoals iot.hamburg.de: de plaats als GeoJSON-Feature.
        const feature = { type: 'Feature', geometry: { type: 'Point', coordinates: [10.02, 53.56] } };
        answerThings([thing(3, 'StadtRad-Station', feature)]);
        mount();

        typeSearch('stadt');
        cy.wait('@things');
        select().shadow().find('.vl-select__item--choice').contains('StadtRad-Station').click();

        cy.wrap(chosen).should('deep.equal', [
            {
                src: `${ROOT}/Things(3)`,
                format: 'sensorthings',
                name: 'StadtRad-Station',
                location: { type: 'Point', coordinates: [10.02, 53.56] },
            },
        ]);
    });

    it('should give the same measuring point again after the choice was cleared', () => {
        answerThings([thing(1, 'Meetpunt Beringen')]);
        mount();
        const choose = () => {
            typeSearch('beringen');
            cy.wait('@things');
            select().shadow().find('.vl-select__item--choice').contains('Meetpunt Beringen').click();
        };

        choose();
        cy.wrap(chosen).should('have.length', 1);
        select().shadow().find('.vl-pill__close').click();
        choose();

        cy.wrap(chosen).should('have.length', 2);
    });

    it('should let a measuring point without place be chosen too', () => {
        answerThings([thing(4, 'Logger zonder plaats')]);
        mount();

        typeSearch('logger');
        cy.wait('@things');
        select().shadow().find('.vl-select__item--choice').contains('Logger zonder plaats').click();

        cy.wrap(chosen).should(([point]) => expect(point?.location, 'plaats').to.equal(null));
    });

    it('should ask to type on when the server has more', () => {
        answerThings(
            Array.from({ length: 20 }, (_, index) => thing(index, `Meetpunt ${index}`)),
            `${ROOT}/Things?$skip=20`,
        );
        mount();

        typeSearch('meetpunt');
        cy.wait('@things');

        shouldShowChoices([
            ...Array.from({ length: 20 }, (_, index) => `Meetpunt ${index}`),
            'Meer dan 20 meetpunten: typ verder',
        ]);
        select().shadow().find('.vl-select__item--choice').last().should('have.class', 'vl-select__item--disabled');
    });

    it('should say that nothing was found', () => {
        answerThings([]);
        mount();

        typeSearch('zzqq');
        cy.wait('@things');

        select().shadow().find('.vl-select__list--dropdown').should('contain.text', 'Geen meetpunt gevonden');
    });

    it('should say how to search as soon as the list opens', () => {
        mount();

        select().click();

        select().shadow().find('.vl-select__list--dropdown').should('contain.text', 'Typ minstens 2 letters');
    });

    it('should not ask the server for one letter', () => {
        let asked = 0;
        cy.intercept({ method: 'GET', hostname: 'frost.example' }, (request) => {
            asked += 1;
            request.reply({ value: [] });
        });
        mount();

        typeSearch('m');

        select().shadow().find('.vl-select__list--dropdown').should('contain.text', 'Typ minstens 2 letters');
        cy.then(() => expect(asked).to.equal(0));
    });

    it('should say that the measuring points could not be fetched', () => {
        cy.intercept({ method: 'GET', hostname: 'frost.example', pathname: THINGS_PATH }, { statusCode: 500 }).as(
            'things',
        );
        mount();

        typeSearch('meer');
        cy.wait('@things');

        select()
            .shadow()
            .find('.vl-select__list--dropdown')
            .should('contain.text', 'De meetpunten konden niet opgehaald worden');
    });

    it('should search in an own catalogue instead of src', () => {
        const catalogue: MeasuringPointCatalogue = {
            search: (term) =>
                Promise.resolve({
                    points: [{ src: 'eigen://1', format: 'sensorthings', name: `Eigen ${term}`, location: null }],
                    hasMore: false,
                }),
        };
        cy.mount(
            html`<vl-datavis-select-measuring-point
                .catalogue=${catalogue}
                @vl-datavis-measuring-point-change=${recordChoice}
            ></vl-datavis-select-measuring-point>`,
        );

        typeSearch('bron');

        shouldShowChoices(['Eigen bron']);
        select().shadow().find('.vl-select__item--choice').contains('Eigen bron').click();
        cy.wrap(chosen).its('0.src').should('equal', 'eigen://1');
    });

    it('should make the chosen measuring point the source of vl-datavis, with one line in the page', () => {
        answerThings([thing(1, 'Meetpunt Beringen')]);
        cy.intercept({ method: 'GET', pathname: MOCK_THING_PATH }, buildMockThing());
        cy.intercept({ method: 'GET', pathname: MOCK_OBSERVATIONS_PATH }, (request) =>
            request.reply(buildMockObservations(request.url)),
        );
        const showInDatavis = ({ detail }: CustomEvent<VlMeasuringPointChangeEventDetail>) =>
            (document.querySelector('vl-datavis')!.src = detail.src);
        cy.mount(
            html`<vl-datavis-select-measuring-point
                    src=${MOCK_FROST}
                    @vl-datavis-measuring-point-change=${showInDatavis}
                ></vl-datavis-select-measuring-point>
                <vl-datavis period="24h" end="2026-09-10"><vl-chart-line></vl-chart-line></vl-datavis>`,
        );

        typeSearch('beringen');
        select().shadow().find('.vl-select__item--choice').contains('Meetpunt Beringen').click();

        cy.get('vl-datavis').should(($datavis) => expect($datavis[0].src).to.equal(`${MOCK_FROST}/Things(1)`));
        cy.get('vl-chart-line').shadow().find('.plot .main-svg').should('exist');
    });

    it('should name its event with the exported constant', () => {
        expect(MEASURING_POINT_CHANGE_EVENT).to.equal('vl-datavis-measuring-point-change');
    });

    it('should have no accessibility violations', () => {
        answerThings([thing(1, 'Meetpunt Meerhout')]);
        mount();
        cy.injectAxe();

        typeSearch('meer');
        cy.wait('@things');

        cy.checkA11y('vl-datavis-select-measuring-point');
    });
});
