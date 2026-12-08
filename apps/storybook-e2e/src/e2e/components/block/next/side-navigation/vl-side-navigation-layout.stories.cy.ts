const sideNavigationLayoutDefaultUrl =
    'http://localhost:8080/iframe.html?id=components-block-next-side-navigation-layout--side-navigation-layout-default&viewMode=story';
const sideNavigationLayoutCustomTocUrl =
    'http://localhost:8080/iframe.html?id=components-block-next-side-navigation-layout--side-navigation-layout-with-custom-toc&viewMode=story';
const sideNavigationLayoutWithStepsUrl =
    'http://localhost:8080/iframe.html?id=components-block-next-side-navigation-layout--side-navigation-layout-with-steps&viewMode=story';

describe('cypress-e2e - block components - vl-side-navigation-layout-next - default story', () => {
    it('should render', () => {
        cy.visit(sideNavigationLayoutDefaultUrl);

        cy.get('vl-side-navigation-layout-next').shadow().find('navigation-part');
        cy.get('vl-side-navigation-layout-next').shadow().find('content-part');
        cy.get('vl-side-navigation-layout-next').find('vl-side-navigation-next').shadow().find('nav');
        cy.get('#default-content-1').should('contain', 'Content 1');
        cy.get('#default-content-2').should('contain', 'Content 2');
        cy.get('#default-content-3').should('contain', 'Content 3');
    });
});

describe('cypress-e2e - block components - vl-side-navigation-layout-next - custom toc story', () => {
    it('should render', () => {
        cy.visit(sideNavigationLayoutCustomTocUrl);

        cy.get('vl-side-navigation-layout-next').shadow().find('navigation-part');
        cy.get('vl-side-navigation-layout-next').shadow().find('content-part');
        cy.get('vl-side-navigation-next').find('vl-link').should('have.length.greaterThan', 0);
        cy.get('#custom-intro').should('contain', 'Over deze pagina');
        cy.get('#custom-aanvraag').should('contain', 'Hoe indienen');
        cy.get('#custom-termijnen').should('contain', 'Verwachtingsdatum');
    });

    it('should have toggle buttons for nested items', () => {
        cy.visit(sideNavigationLayoutCustomTocUrl);

        cy.get('vl-side-navigation-next').find('vl-button.toggle-button').should('have.length', 2);
    });
});

describe('cypress-e2e - block components - vl-side-navigation-layout-next - with steps story', () => {
    it('should render', () => {
        cy.visit(sideNavigationLayoutWithStepsUrl);

        cy.get('vl-side-navigation-layout-next').shadow().find('navigation-part');
        cy.get('vl-side-navigation-layout-next').shadow().find('content-part');
        cy.get('vl-side-navigation-layout-next').find('vl-side-navigation-next').shadow().find('nav');
        cy.get('vl-steps').should('exist');
        cy.get('vl-step').eq(0).shadow().find('h2#vl-steps-vl-step-1');
        cy.get('vl-step').eq(1).shadow().find('h2#vl-steps-vl-step-2');
        cy.get('vl-step').eq(2).shadow().find('h2#vl-steps-vl-step-3');
        cy.get('vl-side-navigation-next').shadow().find('nav a[href="#vl-steps-vl-step-2"]');
    });
});
