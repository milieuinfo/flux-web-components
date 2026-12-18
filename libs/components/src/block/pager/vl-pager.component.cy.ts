import { registerWebComponents } from '@domg-wc/common';
import { html } from 'lit';
import { VlPagerComponent } from './vl-pager.component';

registerWebComponents([VlPagerComponent]);

describe('cypress-component - block components - vl-pager', () => {
    it('should be accessible', () => {
        cy.mount(html`<vl-pager total-items="25" items-per-page="5" current-page="1"></vl-pager>`);
        cy.injectAxe();
        cy.checkA11y('vl-pager');
    });

    it('should expose the pager as a named navigation landmark', () => {
        cy.mount(html`<vl-pager total-items="25" items-per-page="5" current-page="1"></vl-pager>`);

        cy.get('vl-pager').shadow().find('nav.vl-pager').should('have.attr', 'aria-label', 'Paginering');
    });

    it('should name the navigation landmark after the label attribute', () => {
        cy.mount(
            html`<vl-pager
                label="Paginering adviezen"
                total-items="25"
                items-per-page="5"
                current-page="1"
            ></vl-pager>`,
        );
        cy.get('vl-pager').shadow().find('nav').should('have.attr', 'aria-label', 'Paginering adviezen');

        cy.get('vl-pager').invoke('attr', 'label', 'Paginering dossiers');
        cy.get('vl-pager').shadow().find('nav').should('have.attr', 'aria-label', 'Paginering dossiers');

        cy.get('vl-pager').invoke('attr', 'label', '');
        cy.get('vl-pager').shadow().find('nav').should('have.attr', 'aria-label', 'Paginering');

        cy.get('vl-pager').invoke('attr', 'label', 'Paginering dossiers');
        cy.get('vl-pager').invoke('removeAttr', 'label');
        cy.get('vl-pager').shadow().find('nav').should('have.attr', 'aria-label', 'Paginering');
    });

    it('should have unique landmarks when multiple pagers have a different label', () => {
        cy.mount(html`
            <vl-pager label="Paginering adviezen" total-items="25" items-per-page="5" current-page="1"></vl-pager>
            <vl-pager label="Paginering dossiers" total-items="25" items-per-page="5" current-page="1"></vl-pager>
        `);
        cy.get('vl-pager').shadow().find('nav').should('have.length', 2);

        cy.injectAxe();
        cy.checkA11y(undefined, { runOnly: { type: 'rule', values: ['landmark-unique'] } });
    });

    it('should give page links a descriptive accessible name', () => {
        const shouldHavePageLinks = (pages: string[]) => {
            cy.get('vl-pager')
                .shadow()
                .find('#pager-list a')
                .should(($links) => {
                    const links = $links.toArray();
                    expect(links.map((link) => link.textContent)).to.deep.equal(pages);
                    expect(links.map((link) => link.getAttribute('aria-label'))).to.deep.equal(
                        pages.map((page) => `Pagina ${page}`),
                    );
                });
        };
        cy.mount(html`<vl-pager total-items="25" items-per-page="5" current-page="1"></vl-pager>`);
        shouldHavePageLinks(['2', '3', '5']);

        cy.get('vl-pager').shadow().find('[data-pager-page=3] a').click();
        shouldHavePageLinks(['1', '2', '4', '5']);
        cy.get('vl-pager')
            .shadow()
            .find('[data-pager-page=3]')
            .should('have.attr', 'aria-current', 'page')
            .find('a')
            .should('not.exist');
    });

    it('should provide a text alternative for the ellipsis of skipped pages', () => {
        cy.mount(html`<vl-pager total-items="100" items-per-page="10" current-page="5"></vl-pager>`);

        cy.get('vl-pager')
            .shadow()
            .find('[data-pager-page-skipped]')
            .should('have.length', 2)
            .each(($skipped) => {
                cy.wrap($skipped).find('[aria-hidden="true"]').should('have.text', '...');
                cy.wrap($skipped).find('.vl-visually-hidden').should('have.text', "Tussenliggende pagina's weggelaten");
            });

        cy.injectAxe();
        cy.checkA11y('vl-pager');
    });

    it('should not render an ellipsis when no pages are skipped', () => {
        cy.mount(html`<vl-pager total-items="25" items-per-page="5" current-page="3"></vl-pager>`);

        cy.get('vl-pager').shadow().find('[data-pager-page]').should('have.length', 5);
        cy.get('vl-pager').shadow().find('[data-pager-page-skipped]').should('not.exist');
    });

    it('should not dispatch a change event when the effective page does not change', () => {
        const onChange = cy.stub().as('onChange');
        cy.mount(html`<vl-pager total-items="25" items-per-page="5" current-page="5"></vl-pager>`);
        cy.get('vl-pager').then(($el) => $el[0].addEventListener('change', onChange));

        cy.get('vl-pager').invoke('attr', 'total-items', '5');
        cy.get('vl-pager').invoke('attr', 'current-page', '1');

        cy.get('@onChange').should('not.have.been.called');
    });

    it('should not dispatch a change event when the effective page does not change, regardless of attribute order', () => {
        const onChange = cy.stub().as('onChange');
        cy.mount(html`<vl-pager total-items="25" items-per-page="5" current-page="5"></vl-pager>`);
        cy.get('vl-pager').then(($el) => $el[0].addEventListener('change', onChange));

        // De consumer (vl-rich-data._paging) zet beide attributen in een synchrone batch, met
        // current-page voor total-items. De effectieve pagina blijft 1 (pagina 5 bestaat niet
        // meer met 5 items), dus er mag geen event vuren ongeacht de volgorde binnen de batch.
        cy.get('vl-pager').then(($el) => {
            $el[0].setAttribute('current-page', '1');
            $el[0].setAttribute('total-items', '5');
        });

        cy.get('@onChange').should('not.have.been.called');
    });

    it('should dispatch a change event with the clamped current page on a real change', () => {
        const onChange = cy.stub().as('onChange');
        cy.mount(html`<vl-pager total-items="25" items-per-page="5" current-page="1"></vl-pager>`);
        cy.get('vl-pager').then(($el) => $el[0].addEventListener('change', onChange));

        cy.get('vl-pager').invoke('attr', 'current-page', '3');

        cy.get('@onChange')
            .should('have.been.calledOnce')
            .its('firstCall.args.0.detail.currentPage')
            .should('equal', 3);
    });

    it('should clamp an out-of-range current-page in the change event detail', () => {
        const onChange = cy.stub().as('onChange');
        cy.mount(html`<vl-pager total-items="25" items-per-page="5" current-page="1"></vl-pager>`);
        cy.get('vl-pager').then(($el) => $el[0].addEventListener('change', onChange));

        cy.get('vl-pager').invoke('attr', 'current-page', '99');

        cy.get('@onChange')
            .should('have.been.calledOnce')
            .its('firstCall.args.0.detail.currentPage')
            .should('equal', 5);
    });
});
