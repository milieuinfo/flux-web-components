const keyFiguresUrl = (story: string) =>
    `http://localhost:8080/iframe.html?args=&id=widgets-datavis-panel-key-figures--datavis-key-figures-${story}&viewMode=story`;

describe('cypress-e2e - widgets - vl-datavis-key-figures - default story', () => {
    it('should show the highest value and the average of Beringen on one line', () => {
        cy.visit(keyFiguresUrl('default'));
        cy.get('vl-datavis-panel').should('not.exist');
        cy.get('vl-datavis-key-figures').shadow().find('.key-figures').should('not.have.class', 'tiles');
        cy.get('vl-datavis-key-figures').shadow().find('dt').should('have.length', 2);
    });
});

describe('cypress-e2e - widgets - vl-datavis-key-figures - fixed story', () => {
    it('should compare the fixed figure with the reference', () => {
        cy.visit(keyFiguresUrl('fixed'));
        cy.get('vl-datavis-key-figures').shadow().find('dt').should('have.length', 3);
        cy.get('vl-datavis-key-figures')
            .shadow()
            .find('.comparison')
            .should(($comparison) =>
                expect($comparison.text().replace(/\s+/g, ' ')).to.contain('onder de Vlaamse streefwaarde (0,4 µT)'),
            );
    });
});

describe('cypress-e2e - widgets - vl-datavis-key-figures - tiles story', () => {
    it('should show the figures as tiles', () => {
        cy.visit(keyFiguresUrl('tiles'));
        cy.get('vl-datavis-key-figures').shadow().find('.key-figures').should('have.class', 'tiles');
    });
});

describe('cypress-e2e - widgets - vl-datavis-key-figures - two series story', () => {
    it('should name every series', () => {
        cy.visit(keyFiguresUrl('two-series'));
        cy.get('vl-datavis-key-figures').shadow().find('.series-name').should('have.length', 2);
    });
});
