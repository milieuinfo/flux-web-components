const selectUrl = (story: string) =>
    `http://localhost:8080/iframe.html?args=&id=widgets-datavis-select-measuring-point--datavis-select-measuring-point-${story}&viewMode=story`;

const searchFor = (term: string) =>
    cy.get('vl-datavis-select-measuring-point').click().shadow().find('.vl-select__list .vl-input-field').type(term);

describe('cypress-e2e - widgets - vl-datavis-select-measuring-point - default story', () => {
    it('should ask for two letters before searching', () => {
        cy.visit(selectUrl('default'));
        searchFor('m');
        cy.get('vl-datavis-select-measuring-point')
            .shadow()
            .find('.vl-select__item--choice')
            .should('contain.text', 'Typ minstens 2 letters');
    });

    it('should list the measuring points whose name contains the search term', () => {
        cy.visit(selectUrl('default'));
        searchFor('meet');
        cy.get('vl-datavis-select-measuring-point')
            .shadow()
            .find('.vl-select__item--choice')
            .should('contain.text', 'Meetpunt Beringen')
            .and('contain.text', 'Meetpunt zonder plaats')
            .and('not.contain.text', 'Hoogspanningslijn Temse');
    });
});

describe('cypress-e2e - widgets - vl-datavis-select-measuring-point - with datavis story', () => {
    it('should show the chart of the chosen measuring point', () => {
        cy.visit(selectUrl('with-datavis'));
        searchFor('beringen');
        cy.get('vl-datavis-select-measuring-point')
            .shadow()
            .find('.vl-select__item--choice')
            .contains('Meetpunt Beringen')
            .click();

        cy.get('vl-datavis').should(($datavis) =>
            expect(($datavis[0] as HTMLElement & { src: string }).src).to.match(/\/api\/frost\/v1\.1\/Things\(1\)$/),
        );
        cy.get('vl-chart-line').shadow().find('.plot .main-svg').should('exist');
    });
});
