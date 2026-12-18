const tabsNextDefaultUrl =
    'http://localhost:8080/iframe.html?id=components-block-next-tabs--tabs-default&viewMode=story';
const tabsNextHorizontalNavigationUrl =
    'http://localhost:8080/iframe.html?id=components-block-next-tabs--tabs-horizontal-navigation&viewMode=story';
const tabsNextActionsSlotUrl =
    'http://localhost:8080/iframe.html?id=components-block-next-tabs--tabs-actions-slot&viewMode=story';

describe('cypress-e2e - block components - vl-tabs-next - default story', () => {
    it('should render the default story', () => {
        cy.visit(tabsNextDefaultUrl);
        cy.get('vl-tabs-next').shadow();
        cy.get('vl-tabs-next').shadow().find('nav[role="tablist"]').should('exist');
    });

    it('should be accessible in the default story', () => {
        cy.visit(tabsNextDefaultUrl);
        cy.get('vl-tabs-next').should('exist');
        cy.injectAxe();
        cy.checkA11y('vl-tabs-next');
    });
});

describe('cypress-e2e - block components - vl-tabs-next - horizontal navigation story', () => {
    it('should render the horizontal navigation story', () => {
        cy.visit(tabsNextHorizontalNavigationUrl);
        cy.get('vl-tabs-next').should('exist');
        cy.get('vl-tab-link-next').should('exist');
    });
});

describe('cypress-e2e - block components - vl-tabs-next - actions slot story', () => {
    it('should add and select a tab with the action', () => {
        cy.visit(tabsNextActionsSlotUrl);
        cy.get('vl-tabs-next vl-button[slot="actions"]').shadow().find('button').click({ force: true });
        cy.get('vl-tabs-next vl-tab-next').should('have.length', 4);
        cy.get('vl-tabs-next vl-tab-next').last().should('have.attr', 'aria-selected', 'true');
    });
});
