const overzichtDefaultUrl =
    'http://localhost:8080/iframe.html?args=&id=widgets-datavis-overzicht--overzicht-default&viewMode=story';

describe('cypress-e2e - widgets - datavis - overzicht - default story', () => {
    it('should render the source, the panel and the chart together', () => {
        cy.visit(overzichtDefaultUrl);
        cy.get('vl-datavis-time-range').shadow().find('fieldset.durations').should('exist');
        cy.get('vl-chart-line').shadow().find('.plot svg.main-svg').should('exist');
        cy.get('vl-datavis-reading-guide').shadow().find('vl-accordion').should('exist');
    });
});
