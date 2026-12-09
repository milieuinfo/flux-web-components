const datavisUrl = (story: string) =>
    `http://localhost:8080/iframe.html?args=&id=widgets-datavis-datavis--datavis-${story}&viewMode=story`;

['default'].forEach((story) => {
    describe(`cypress-e2e - widgets - vl-datavis - ${story} story`, () => {
        it('should render', () => {
            cy.visit(datavisUrl(story));
            cy.get('vl-chart-line').shadow().find('.plot svg.main-svg').should('exist');
        });
    });
});

const datavisYearUrl =
    'http://localhost:8080/iframe.html?args=&id=widgets-datavis-datavis--datavis-year&viewMode=story';

describe('cypress-e2e - widgets - vl-datavis - year story', () => {
    it('should draw a year of minute data, over all pages', () => {
        cy.visit(datavisYearUrl);
        cy.get('vl-datavis-time-range').shadow().find('input[value="1y"]').should('be.checked');
        // 53 pagina's van de mock-bron: dat duurt langer dan de standaard 4 seconden.
        cy.get('vl-chart-line').shadow().find('.scatterlayer path.js-line', { timeout: 30000 }).should('exist');
    });
});
