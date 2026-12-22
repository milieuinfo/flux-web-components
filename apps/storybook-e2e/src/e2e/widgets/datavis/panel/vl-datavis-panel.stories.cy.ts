const panelDefaultUrl =
    'http://localhost:8080/iframe.html?args=&id=widgets-datavis-panel-panel--datavis-panel-default&viewMode=story';

describe('cypress-e2e - widgets - vl-datavis-panel - default story', () => {
    it('should render', () => {
        cy.visit(panelDefaultUrl);
        cy.get('vl-datavis-panel').shadow().find('figure figcaption .data-title').should('exist');
        cy.get('vl-datavis-panel')
            .shadow()
            .find('.data-title')
            .should('have.text', 'Sinds 2019 daalt de concentratie in Gent elk jaar');
        cy.get('vl-datavis-panel').shadow().find('vl-datavis-download-button').should('exist');
        cy.get('vl-datavis-panel').shadow().find('.explanations > vl-accordion vl-table').should('exist');
        cy.get('vl-chart-line').shadow().find('.plot svg.main-svg').should('exist');
    });
});

const panelFootnoteUrl =
    'http://localhost:8080/iframe.html?args=&id=widgets-datavis-panel-panel--datavis-panel-footnote&viewMode=story';

describe('cypress-e2e - widgets - vl-datavis-panel - footnote story', () => {
    it('should render the last update and the footnote under the chart', () => {
        cy.visit(panelFootnoteUrl);
        cy.get('vl-datavis-panel').shadow().find('.last-updated').should('contain.text', 'Laatst bijgewerkt:');
        cy.get('vl-datavis-panel > vl-text[slot="footnote"]').should('not.be.empty');
        cy.get('vl-chart-line').shadow().find('.plot svg.main-svg').should('exist');
    });
});
