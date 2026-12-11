const aboutUrl = (story: string) =>
    `http://localhost:8080/iframe.html?args=&id=widgets-datavis-panel-about--datavis-about-${story}&viewMode=story`;

['default', 'catalogue'].forEach((story) => {
    describe(`cypress-e2e - widgets - vl-datavis-about - ${story} story`, () => {
        it('should render', () => {
            cy.visit(aboutUrl(story));
            cy.get('vl-datavis-panel').should('not.exist');
            cy.get('vl-datavis-about').shadow().find('vl-accordion').should('exist');
        });
    });
});
