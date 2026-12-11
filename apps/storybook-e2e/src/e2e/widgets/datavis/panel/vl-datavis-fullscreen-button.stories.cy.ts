const fullscreenButtonDefaultUrl =
    'http://localhost:8080/iframe.html?args=&id=widgets-datavis-panel-fullscreen-button--datavis-fullscreen-button-default&viewMode=story';

describe('cypress-e2e - widgets - vl-datavis-fullscreen-button - default story', () => {
    it('should render', () => {
        cy.visit(fullscreenButtonDefaultUrl);
        cy.get('vl-datavis-panel').should('not.exist');
        cy.get('vl-datavis-fullscreen-button').shadow().find('vl-button').should('be.visible');
    });
});
