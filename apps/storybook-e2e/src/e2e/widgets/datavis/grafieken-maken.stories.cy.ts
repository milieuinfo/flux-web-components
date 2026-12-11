const grafiekenMakenDefaultUrl =
    'http://localhost:8080/iframe.html?args=&id=widgets-datavis-grafieken-maken--grafieken-maken-default&viewMode=story';

describe('cypress-e2e - widgets - datavis - grafieken maken - default story', () => {
    it('should render the source, the panel and the chart together', () => {
        cy.visit(grafiekenMakenDefaultUrl);
        cy.get('vl-datavis-time-range').shadow().find('fieldset.durations').should('exist');
        cy.get('vl-chart-line').shadow().find('.plot svg.main-svg').should('exist');
        cy.get('vl-datavis-reading-guide').shadow().find('vl-accordion').should('exist');
    });
});
