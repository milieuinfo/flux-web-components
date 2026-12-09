const timeRangeDefaultUrl =
    'http://localhost:8080/iframe.html?args=&id=widgets-datavis-panel-time-range--datavis-time-range-default&viewMode=story';

describe('cypress-e2e - widgets - vl-datavis-time-range - default story', () => {
    it('should render', () => {
        cy.visit(timeRangeDefaultUrl);
        cy.get('vl-datavis-panel').should('not.exist');
        cy.get('vl-datavis-time-range').shadow().find('fieldset.durations').should('exist');
    });

    it('should show the period the reader picks', () => {
        cy.visit(timeRangeDefaultUrl);
        cy.get('vl-datavis-time-range').shadow().contains('label', '7 dagen').click();
        cy.get('vl-datavis-time-range').shadow().find('input[value="7d"]').should('be.checked');
    });
});
