const docsWithMarkdownTables = [
    { id: 'components-block-badge--documentatie', header: 'Part' },
    { id: 'components-block-next-accordion--documentatie', header: 'vl-accordion-next' },
    { id: 'components-block-next-info-tile--documentatie', header: 'vl-info-tile-next' },
    { id: 'components-block-next-modal--documentatie', header: 'Tot en met v2.23.0' },
    { id: 'structures-dashboard--documentatie', header: 'CSS-variabele' },
];

describe('cypress-e2e - storybook - docs - markdown tables', () => {
    docsWithMarkdownTables.forEach(({ id, header }) => {
        it(`should render the markdown table in ${id} as a table`, () => {
            cy.visit(`/iframe.html?id=${id}&viewMode=docs`);
            cy.get('#storybook-docs').contains('table th', header).should('be.visible');
            cy.get('#storybook-docs').should('not.contain', '| --- |');
        });
    });
});
