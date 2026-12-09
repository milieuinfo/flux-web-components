const readingGuideDefaultUrl =
    'http://localhost:8080/iframe.html?args=&id=widgets-datavis-panel-reading-guide--datavis-reading-guide-default&viewMode=story';

describe('cypress-e2e - widgets - vl-datavis-reading-guide - default story', () => {
    it('should render', () => {
        cy.visit(readingGuideDefaultUrl);
        cy.get('vl-datavis-panel').should('not.exist');
        cy.get('vl-datavis-reading-guide').shadow().find('vl-accordion').should('exist');
    });
});
