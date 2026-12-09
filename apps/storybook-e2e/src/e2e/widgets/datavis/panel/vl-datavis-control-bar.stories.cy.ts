const controlBarDefaultUrl =
    'http://localhost:8080/iframe.html?args=&id=widgets-datavis-panel-control-bar--datavis-control-bar-default&viewMode=story';

describe('cypress-e2e - widgets - vl-datavis-control-bar - default story', () => {
    it('should render', () => {
        cy.visit(controlBarDefaultUrl);
        cy.get('vl-datavis-panel').should('not.exist');
        cy.get('vl-datavis-control-bar').should('exist');
        cy.get('vl-chart-line').shadow().find('.plot svg.main-svg').should('exist');
    });
});
