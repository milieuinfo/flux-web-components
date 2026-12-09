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
