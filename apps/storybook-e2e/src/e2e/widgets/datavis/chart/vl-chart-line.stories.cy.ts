const chartLineUrl = (story: string) =>
    `http://localhost:8080/iframe.html?args=&id=widgets-datavis-chart-chart-line--chart-line-${story}&viewMode=story`;

['default', 'gap', 'palette'].forEach((story) => {
    describe(`cypress-e2e - widgets - vl-chart-line - ${story} story`, () => {
        it('should render', () => {
            cy.visit(chartLineUrl(story));
            cy.get('vl-chart-line').shadow().find('.plot svg.main-svg').should('exist');
        });
    });
});

describe('cypress-e2e - widgets - vl-chart-line - states story', () => {
    it('should say that it loads', () => {
        cy.visit(chartLineUrl('states'));
        cy.get('vl-chart-line').shadow().find('.state-message[role="status"]').should('be.visible');
    });

    it('should say that there is no data', () => {
        cy.visit(chartLineUrl('states').replace('args=', 'args=state:geen+gegevens'));
        cy.get('vl-chart-line').shadow().find('.state-message vl-alert[type="info"]').should('be.visible');
    });

    it('should say that the data is invalid', () => {
        cy.visit(chartLineUrl('states').replace('args=', 'args=state:fout'));
        cy.get('vl-chart-line').shadow().find('.state-message vl-alert[type="error"]').should('be.visible');
    });
});
