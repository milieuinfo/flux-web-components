const downloadButtonUrl = (story: string) =>
    `http://localhost:8080/iframe.html?args=&id=widgets-datavis-panel-download-button--datavis-download-button-${story}&viewMode=story`;

['default', 'csv'].forEach((story) => {
    describe(`cypress-e2e - widgets - vl-datavis-download-button - ${story} story`, () => {
        it('should render', () => {
            cy.visit(downloadButtonUrl(story));
            cy.get('vl-datavis-panel').should('not.exist');
            cy.get('vl-datavis-download-button').shadow().find('vl-button').should('be.visible');
        });
    });
});

describe('cypress-e2e - widgets - vl-datavis-download-button - show-label story', () => {
    it('should render', () => {
        cy.visit(downloadButtonUrl('show-label'));
        cy.get('vl-datavis-panel').should('not.exist');
        cy.get('vl-datavis-download-button').shadow().find('vl-link').should('be.visible');
    });
});
