import { ICON_PLACEMENT, registerWebComponents } from '@domg-wc/common';
import { html } from 'lit';
import { VlLinkComponent } from './vl-link.component';

registerWebComponents([VlLinkComponent]);

const ariaCurrentValues = ['page', 'step', 'location', 'date', 'time', 'true', 'false'];

// lib.dom van TypeScript 5.4 kent ARIA element reflection nog niet
type WithAriaControlsElements = HTMLElement & { ariaControlsElements: Element[] | null };

const controlledElementsOf = ($inner: JQuery<HTMLElement>): Element[] =>
    ($inner[0] as WithAriaControlsElements).ariaControlsElements ?? [];

const controlledIdsOf = ($inner: JQuery<HTMLElement>): string[] => controlledElementsOf($inner).map(({ id }) => id);

// Roept focus() aan op de vl-link zelf, zoals een consumer dat doet, niet op de interne link of knop. Wacht eerst op de
// eerste render: daarvoor is er nog geen intern element om de focus aan door te geven.
const callFocusOnHost = (innerElement: 'a' | 'button') => {
    cy.get('vl-link').shadow().find(innerElement).should('exist');
    cy.get('vl-link').then(($host) => $host[0].focus());
};

describe('cypress-component - atom components - vl-link', () => {
    it('should mount', () => {
        cy.mount(html`<vl-link></vl-link>`);

        cy.get('vl-link').shadow().find('a');
    });

    it('should be accessible', () => {
        cy.mount(html`<vl-link href="https://www.vlaanderen.be">Vlaanderen</vl-link>`);
        cy.injectAxe();

        cy.checkA11y('vl-link');
    });

    it('should set href', () => {
        cy.mount(html`<vl-link href="https://www.vlaanderen.be"></vl-link>`);

        cy.get('vl-link').should('have.attr', 'href', 'https://www.vlaanderen.be');
        cy.get('vl-link').shadow().find('a').should('have.attr', 'href', 'https://www.vlaanderen.be');
    });

    it('should set bold', () => {
        cy.mount(html`<vl-link bold>Vlaanderen</vl-link>`);

        cy.get('vl-link').should('have.attr', 'bold');
        cy.get('vl-link').shadow().find('a').should('have.class', 'bold');
    });

    it('should set small', () => {
        cy.mount(html`<vl-link small>Vlaanderen</vl-link>`);

        cy.get('vl-link').should('have.attr', 'small');
        cy.get('vl-link').shadow().find('a').should('have.class', 'small');
    });

    it('should set large', () => {
        cy.mount(html`<vl-link large>Vlaanderen</vl-link>`);

        cy.get('vl-link').should('have.attr', 'large');
        cy.get('vl-link').shadow().find('a').should('have.class', 'large');
    });

    it('should set error', () => {
        cy.mount(html`<vl-link error>Vlaanderen</vl-link>`);

        cy.get('vl-link').should('have.attr', 'error');
        cy.get('vl-link').shadow().find('a').should('have.class', 'error');
    });

    it('should set external', () => {
        cy.mount(html`<vl-link external>Vlaanderen</vl-link>`);

        cy.get('vl-link').should('have.attr', 'external');
        cy.get('vl-link').shadow().find('a').should('have.attr', 'target', '_blank');
        cy.get('vl-link').shadow().find('a').should('have.attr', 'rel', 'noopener noreferrer nofollow');
    });

    it('should announce the new window hint for external links', () => {
        cy.mount(html`<vl-link external href="https://www.vlaanderen.be">Vlaanderen</vl-link>`);

        cy.get('vl-link')
            .shadow()
            .find('a .vl-link__new-window-hint')
            .should('exist')
            .should('contain.text', '(opent in een nieuw venster)');
    });

    it('should keep the external icon decorative next to the new window hint', () => {
        cy.mount(html`<vl-link external href="https://www.vlaanderen.be">Vlaanderen</vl-link>`);

        cy.get('vl-link').shadow().find('a .vl-icon--external').should('have.attr', 'aria-hidden', 'true');
    });

    it('should not announce the new window hint for non-external links', () => {
        cy.mount(html`<vl-link href="https://www.vlaanderen.be">Vlaanderen</vl-link>`);

        cy.get('vl-link').shadow().find('a .vl-link__new-window-hint').should('not.exist');
    });

    it('should not announce the new window hint when a label is set', () => {
        cy.mount(
            html`<vl-link external href="https://www.vlaanderen.be" label="Ga naar Vlaanderen (opent in een nieuw venster)"
                >Vlaanderen</vl-link
            >`
        );

        cy.get('vl-link').shadow().find('a .vl-link__new-window-hint').should('not.exist');
    });

    it('should be accessible as an external link', () => {
        cy.mount(html`<vl-link external href="https://www.vlaanderen.be">Vlaanderen</vl-link>`);
        cy.injectAxe();

        cy.checkA11y('vl-link');
    });

    it('should set download without filename', () => {
        cy.mount(html`<vl-link download href="data:text/plain,demo">Download</vl-link>`);

        cy.get('vl-link').should('have.attr', 'download');
        cy.get('vl-link').shadow().find('a').should('have.attr', 'download', '');
    });

    it('should set download with filename', () => {
        cy.mount(html`<vl-link download="verslag.pdf" href="data:text/plain,demo">Download</vl-link>`);

        cy.get('vl-link').should('have.attr', 'download', 'verslag.pdf');
        cy.get('vl-link').shadow().find('a').should('have.attr', 'download', 'verslag.pdf');
    });

    it('should not set download when absent', () => {
        cy.mount(html`<vl-link href="https://www.vlaanderen.be">Vlaanderen</vl-link>`);

        cy.get('vl-link').shadow().find('a').should('not.have.attr', 'download');
    });

    it('should set aria-label', () => {
        cy.mount(html`<vl-link label="Lees meer over toegankelijkheid">Lees meer</vl-link>`);

        cy.get('vl-link').shadow().find('a').should('have.attr', 'aria-label', 'Lees meer over toegankelijkheid');
    });

    it('should be accessible when the label contains the visible text (label in name)', () => {
        cy.mount(
            html`<vl-link href="https://www.vlaanderen.be" external label="Lees meer (opent in een nieuw venster)"
                >Lees meer</vl-link
            >`
        );
        cy.injectAxe();

        cy.checkA11y('vl-link', { runOnly: { type: 'rule', values: ['label-content-name-mismatch'] } });
    });

    it('should forward aria-current to the link for every valid value', () => {
        cy.mount(
            html`${ariaCurrentValues.map((value) => html`<vl-link href="/codes" aria-current=${value}>Codes</vl-link>`)}`
        );

        ariaCurrentValues.forEach((value, index) => {
            cy.get('vl-link').eq(index).should('have.attr', 'aria-current', value);
            cy.get('vl-link').eq(index).shadow().find('a').should('have.attr', 'aria-current', value);
        });
    });

    it('should not set aria-current on the link when absent', () => {
        cy.mount(html`<vl-link href="/codes">Codes</vl-link>`);

        cy.get('vl-link').shadow().find('a').should('not.have.attr', 'aria-current');
    });

    it('should not set an empty aria-current on the link', () => {
        cy.mount(html`<vl-link href="/codes" aria-current="">Codes</vl-link>`);

        cy.get('vl-link').shadow().find('a').should('not.have.attr', 'aria-current');
    });

    it('should follow aria-current changes after the first render', () => {
        cy.mount(html`<vl-link href="/codes">Codes</vl-link>`);
        cy.get('vl-link').shadow().find('a').should('not.have.attr', 'aria-current');

        ariaCurrentValues.forEach((value) => {
            cy.get('vl-link').invoke('attr', 'aria-current', value);
            cy.get('vl-link').shadow().find('a').should('have.attr', 'aria-current', value);
        });

        cy.get('vl-link').invoke('removeAttr', 'aria-current');
        cy.get('vl-link').shadow().find('a').should('not.have.attr', 'aria-current');
    });

    it('should reflect the ariaCurrent property to the host and the link', () => {
        cy.mount(html`<vl-link href="/codes">Codes</vl-link>`);

        cy.get('vl-link').then(($link) => {
            $link[0].ariaCurrent = 'page';
        });
        cy.get('vl-link').should('have.attr', 'aria-current', 'page');
        cy.get('vl-link').shadow().find('a').should('have.attr', 'aria-current', 'page');

        cy.get('vl-link').then(($link) => {
            $link[0].ariaCurrent = null;
        });
        cy.get('vl-link').should('not.have.attr', 'aria-current');
        cy.get('vl-link').shadow().find('a').should('not.have.attr', 'aria-current');
    });

    it('should be accessible with aria-current', () => {
        cy.mount(html`<vl-link href="/codes" aria-current="page">Codes</vl-link>`);
        cy.injectAxe();

        cy.checkA11y('vl-link');
    });

    it('should forward aria-expanded to the link and follow changes', () => {
        cy.mount(html`<vl-link href="#details" aria-expanded="false">Details</vl-link>`);
        cy.get('vl-link').shadow().find('a').should('have.attr', 'aria-expanded', 'false');

        cy.get('vl-link').invoke('attr', 'aria-expanded', 'true');
        cy.get('vl-link').shadow().find('a').should('have.attr', 'aria-expanded', 'true');

        cy.get('vl-link').invoke('removeAttr', 'aria-expanded');
        cy.get('vl-link').shadow().find('a').should('not.have.attr', 'aria-expanded');
    });

    it('should not set aria-expanded on the link when absent', () => {
        cy.mount(html`<vl-link href="#details">Details</vl-link>`);

        cy.get('vl-link').shadow().find('a').should('not.have.attr', 'aria-expanded');
    });

    it('should not set an empty aria-expanded on the link', () => {
        cy.mount(html`<vl-link href="#details" aria-expanded="">Details</vl-link>`);

        cy.get('vl-link').shadow().find('a').should('not.have.attr', 'aria-expanded');
    });

    it('should reflect the ariaExpanded property to the host and the link', () => {
        cy.mount(html`<vl-link href="#details">Details</vl-link>`);

        cy.get('vl-link').then(($link) => {
            $link[0].ariaExpanded = 'true';
        });
        cy.get('vl-link').should('have.attr', 'aria-expanded', 'true');
        cy.get('vl-link').shadow().find('a').should('have.attr', 'aria-expanded', 'true');

        cy.get('vl-link').then(($link) => {
            $link[0].ariaExpanded = null;
        });
        cy.get('vl-link').should('not.have.attr', 'aria-expanded');
        cy.get('vl-link').shadow().find('a').should('not.have.attr', 'aria-expanded');
    });

    it('should be accessible with aria-expanded', () => {
        cy.mount(html`<vl-link href="#details" aria-expanded="false">Details</vl-link>`);
        cy.injectAxe();

        cy.checkA11y('vl-link');
    });

    it('should set icon', () => {
        cy.mount(html`<vl-link icon="pin">Vlaanderen</vl-link>`);

        cy.get('vl-link').should('have.attr', 'icon', 'pin');
        cy.get('vl-link')
            .shadow()
            .find('a')
            .find('span.vl-icon')
            .should('have.class', 'vl-icon--pin')
            .should('not.have.class', 'vl-icon--right-margin');

        cy.get('vl-link').invoke('attr', 'icon-placement', 'before');

        cy.get('vl-link').shadow().find('a').find('span.vl-icon').should('have.class', 'vl-icon--right-margin');
    });

    it('should set icon-placement', () => {
        cy.mount(html`<vl-link icon="pin" icon-placement=${ICON_PLACEMENT.AFTER}>Vlaanderen</vl-link>`);

        cy.get('vl-link').should('have.attr', 'icon', 'pin');
        cy.get('vl-link').should('have.attr', 'icon-placement', ICON_PLACEMENT.AFTER);
        cy.get('vl-link')
            .shadow()
            .find('a')
            .find('span.vl-icon')
            .should('have.class', 'vl-icon--pin')
            .should('not.have.class', 'vl-icon--right-margin');

        cy.get('vl-link').invoke('attr', 'icon-placement', 'before');

        cy.get('vl-link').shadow().find('a').find('span.vl-icon').should('have.class', 'vl-icon--right-margin');
    });

    it('should not render icon when no icon value is set', () => {
        cy.mount(html`<vl-link>Vlaanderen</vl-link>`);

        cy.get('vl-link').shadow().find('a').find('span.vl-icon').should('not.exist');
    });

    it('should set content', () => {
        cy.mount(html`<vl-link>Vlaanderen</vl-link>`);

        cy.get('vl-link').shadow().find('a').find('slot');
        cy.get('vl-link').contains('Vlaanderen');
    });

    it('should dispatch vl-click event', () => {
        cy.mount(html`<vl-link href="#vlaanderen">Vlaanderen</vl-link>`);
        cy.createStubForEvent('vl-link', 'vl-click');

        cy.get('vl-link').shadow().find('a').click({ force: true });
        cy.get('@vl-click').should('have.been.calledOnce');
    });

    it('should focus the inner link when focus() is called on the host', () => {
        cy.mount(html`<vl-link href="https://www.vlaanderen.be">Vlaanderen</vl-link>`);

        callFocusOnHost('a');

        cy.get('vl-link').shadow().find('a').should('have.focus');
        cy.get('vl-link').should(($host) => {
            const shadowRoot = $host[0].shadowRoot!;
            expect(shadowRoot.activeElement).to.equal(shadowRoot.querySelector('a'));
        });
    });

    it('should still focus the inner link via the shadow root', () => {
        cy.mount(html`<vl-link href="https://www.vlaanderen.be">Vlaanderen</vl-link>`);

        cy.get('vl-link')
            .shadow()
            .find('a')
            .then(($link) => $link[0].focus());

        cy.get('vl-link').shadow().find('a').should('have.focus');
    });

    it('should have a single tab stop', () => {
        cy.mount(html`
            <button id="before" type="button">Voor</button>
            <vl-link href="https://www.vlaanderen.be">Vlaanderen</vl-link>
            <button id="after" type="button">Na</button>
        `);

        cy.get('#before').focus();
        cy.press(Cypress.Keyboard.Keys.TAB);
        cy.get('vl-link').shadow().find('a').should('have.focus');
        cy.press(Cypress.Keyboard.Keys.TAB);
        cy.get('#after').should('have.focus');
    });
});

describe('cypress-component - atom components - vl-link - button as link', () => {
    it('should mount', () => {
        cy.mount(html`<vl-link button-as-link></vl-link>`);

        cy.get('vl-link').shadow().find('button');
    });

    it('should be accessible', () => {
        cy.mount(html`<vl-link button-as-link href="https://www.vlaanderen.be">Vlaanderen</vl-link>`);
        cy.injectAxe();

        cy.checkA11y('vl-link');
    });

    it('should set aria-label', () => {
        cy.mount(html`<vl-link button-as-link label="Annuleren van de inschrijving">Annuleren</vl-link>`);

        cy.get('vl-link').shadow().find('button').should('have.attr', 'aria-label', 'Annuleren van de inschrijving');
    });

    it('should be accessible when the label contains the visible text (label in name)', () => {
        cy.mount(html`<vl-link button-as-link label="Annuleren van de inschrijving">Annuleren</vl-link>`);
        cy.injectAxe();

        cy.checkA11y('vl-link', { runOnly: { type: 'rule', values: ['label-content-name-mismatch'] } });
    });

    it('should forward aria-current to the button and follow changes', () => {
        cy.mount(html`<vl-link button-as-link aria-current="true">Stap 2</vl-link>`);
        cy.get('vl-link').shadow().find('button').should('have.attr', 'aria-current', 'true');

        cy.get('vl-link').invoke('removeAttr', 'aria-current');
        cy.get('vl-link').shadow().find('button').should('not.have.attr', 'aria-current');
    });

    it('should forward aria-expanded to the button and follow changes', () => {
        cy.mount(html`<vl-link button-as-link aria-expanded="false">Lees meer</vl-link>`);
        cy.get('vl-link').shadow().find('button').should('have.attr', 'aria-expanded', 'false');

        cy.get('vl-link').invoke('attr', 'aria-expanded', 'true');
        cy.get('vl-link').shadow().find('button').should('have.attr', 'aria-expanded', 'true');

        cy.get('vl-link').invoke('removeAttr', 'aria-expanded');
        cy.get('vl-link').shadow().find('button').should('not.have.attr', 'aria-expanded');
    });

    it('should not set aria-expanded on the button when absent', () => {
        cy.mount(html`<vl-link button-as-link>Lees meer</vl-link>`);

        cy.get('vl-link').shadow().find('button').should('not.have.attr', 'aria-expanded');
    });

    it('should reflect the ariaExpanded property to the host and the button', () => {
        cy.mount(html`<vl-link button-as-link aria-expanded="false">Lees meer</vl-link>`);

        cy.get('vl-link').then(($link) => {
            $link[0].ariaExpanded = 'true';
        });
        cy.get('vl-link').should('have.attr', 'aria-expanded', 'true');
        cy.get('vl-link').shadow().find('button').should('have.attr', 'aria-expanded', 'true');

        cy.get('vl-link').then(($link) => {
            $link[0].ariaExpanded = null;
        });
        cy.get('vl-link').should('not.have.attr', 'aria-expanded');
        cy.get('vl-link').shadow().find('button').should('not.have.attr', 'aria-expanded');
    });

    it('should be accessible with aria-expanded', () => {
        cy.mount(html`<vl-link button-as-link aria-expanded="false">Lees meer</vl-link>`);
        cy.injectAxe();

        cy.checkA11y('vl-link');

        cy.get('vl-link').invoke('attr', 'aria-expanded', 'true');
        cy.get('vl-link').shadow().find('button').should('have.attr', 'aria-expanded', 'true');

        cy.checkA11y('vl-link');
    });

    it('should set href', () => {
        cy.mount(html`<vl-link button-as-link href="https://www.vlaanderen.be"></vl-link>`);

        cy.get('vl-link').should('have.attr', 'href', 'https://www.vlaanderen.be');
        cy.get('vl-link').shadow().find('button').should('not.have.attr', 'href');
    });

    it('should set bold', () => {
        cy.mount(html`<vl-link button-as-link bold>Vlaanderen</vl-link>`);

        cy.get('vl-link').should('have.attr', 'bold');
        cy.get('vl-link').shadow().find('button').should('have.class', 'bold');
    });

    it('should set small', () => {
        cy.mount(html`<vl-link button-as-link small>Vlaanderen</vl-link>`);

        cy.get('vl-link').should('have.attr', 'small');
        cy.get('vl-link').shadow().find('button').should('have.class', 'small');
    });

    it('should set large', () => {
        cy.mount(html`<vl-link button-as-link large>Vlaanderen</vl-link>`);

        cy.get('vl-link').should('have.attr', 'large');
        cy.get('vl-link').shadow().find('button').should('have.class', 'large');
    });

    it('should set error', () => {
        cy.mount(html`<vl-link button-as-link error>Vlaanderen</vl-link>`);

        cy.get('vl-link').should('have.attr', 'error');
        cy.get('vl-link').shadow().find('button').should('have.class', 'error');
    });

    it('should set external', () => {
        cy.mount(html`<vl-link button-as-link external>Vlaanderen</vl-link>`);

        cy.get('vl-link').should('have.attr', 'external');
        cy.get('vl-link').shadow().find('button').should('not.have.attr', 'target');
    });

    it('should not announce the new window hint (button does not open a new window)', () => {
        cy.mount(html`<vl-link button-as-link external>Vlaanderen</vl-link>`);

        cy.get('vl-link').shadow().find('button .vl-link__new-window-hint').should('not.exist');
    });

    it('should set icon', () => {
        cy.mount(html`<vl-link button-as-link icon="pin">Vlaanderen</vl-link>`);

        cy.get('vl-link').should('have.attr', 'icon', 'pin');
        cy.get('vl-link')
            .shadow()
            .find('button')
            .find('span.vl-icon')
            .should('have.class', 'vl-icon--pin')
            .should('not.have.class', 'vl-link__icon--before');

        cy.get('vl-link').invoke('attr', 'icon-placement', 'before');

        cy.get('vl-link').shadow().find('button').find('span.vl-icon').should('have.class', 'vl-link__icon--before');
    });

    it('should set icon-placement', () => {
        cy.mount(html`<vl-link button-as-link icon="pin" icon-placement=${ICON_PLACEMENT.AFTER}>Vlaanderen</vl-link>`);

        cy.get('vl-link').should('have.attr', 'icon', 'pin');
        cy.get('vl-link').should('have.attr', 'icon-placement', ICON_PLACEMENT.AFTER);
        cy.get('vl-link')
            .shadow()
            .find('button')
            .find('span.vl-icon')
            .should('have.class', 'vl-icon--pin')
            .should('not.have.class', 'vl-link__icon--before');

        cy.get('vl-link').invoke('attr', 'icon-placement', 'before');

        cy.get('vl-link').shadow().find('button').find('span.vl-icon').should('have.class', 'vl-link__icon--before');
    });

    it('should not render icon when no icon value is set', () => {
        cy.mount(html`<vl-link button-as-link>Vlaanderen</vl-link>`);

        cy.get('vl-link').shadow().find('button').find('span.vl-icon').should('not.exist');
    });

    it('should set content', () => {
        cy.mount(html`<vl-link button-as-link>Vlaanderen</vl-link>`);

        cy.get('vl-link').shadow().find('button').find('slot');
        cy.get('vl-link').contains('Vlaanderen');
    });

    it('should have default type button', () => {
        cy.mount(html`<vl-link button-as-link>Vlaanderen</vl-link>`);

        cy.get('vl-link').shadow().find('button').should('have.attr', 'type', 'button');
    });

    it('should set type submit', () => {
        cy.mount(html`<vl-link button-as-link type="submit">Vlaanderen</vl-link>`);

        cy.get('vl-link').shadow().find('button').should('have.attr', 'type', 'submit');
    });

    it('should set type reset', () => {
        cy.mount(html`<vl-link button-as-link type="reset">Vlaanderen</vl-link>`);

        cy.get('vl-link').shadow().find('button').should('have.attr', 'type', 'reset');
    });

    it('should dispatch vl-click event', () => {
        cy.mount(html`<vl-link button-as-link>Vlaanderen</vl-link>`);
        cy.createStubForEvent('vl-link', 'vl-click');

        cy.get('vl-link').shadow().find('button').click();
        cy.get('@vl-click').should('have.been.calledOnce');
    });

    it('should dispatch vl-click event once when the inner button is activated', () => {
        cy.mount(html`<vl-link button-as-link>Vlaanderen</vl-link>`);
        cy.createStubForEvent('vl-link', 'vl-click');

        cy.get('vl-link')
            .shadow()
            .find('button')
            .then(($button) => $button[0].click());
        cy.get('@vl-click').should('have.been.calledOnce');
    });

    it('should dispatch vl-click event when the host is clicked programmatically', () => {
        cy.mount(html`<vl-link button-as-link>Vlaanderen</vl-link>`);
        cy.createStubForEvent('vl-link', 'vl-click');

        cy.get('vl-link').then(($link) => $link[0].click());
        cy.get('@vl-click').should('have.been.calledOnce');
    });

    it('should dispatch vl-click event when activated with the enter key', () => {
        cy.mount(html`<vl-link button-as-link>Vlaanderen</vl-link>`);
        cy.createStubForEvent('vl-link', 'vl-click');

        cy.get('vl-link').shadow().find('button').focus().type('{enter}');
        cy.get('@vl-click').should('have.been.calledOnce');
    });

    it('should dispatch vl-click event when activated with the space key', () => {
        cy.mount(html`<vl-link button-as-link>Vlaanderen</vl-link>`);
        cy.createStubForEvent('vl-link', 'vl-click');

        cy.get('vl-link').shadow().find('button').focus();
        cy.press(Cypress.Keyboard.Keys.SPACE);
        cy.get('@vl-click').should('have.been.calledOnce');
    });

    it('should focus the inner button when focus() is called on the host', () => {
        cy.mount(html`<vl-link button-as-link>Vlaanderen</vl-link>`);

        callFocusOnHost('button');

        cy.get('vl-link').shadow().find('button').should('have.focus');
        cy.get('vl-link').should(($host) => {
            const shadowRoot = $host[0].shadowRoot!;
            expect(shadowRoot.activeElement).to.equal(shadowRoot.querySelector('button'));
        });
    });

    it('should visibly restore focus to the button when a dialog closes', () => {
        cy.mount(html`
            <vl-link id="open-dialog" button-as-link>Open dialog</vl-link>
            <div id="dialog">
                <button id="close-dialog" type="button">Sluiten</button>
            </div>
        `);
        cy.get('#dialog').then(($dialog) => {
            $dialog[0].addEventListener('vl-close', () => document.querySelector<HTMLElement>('#open-dialog')!.focus());
        });

        cy.get('vl-link').shadow().find('button').should('exist');

        cy.get('#close-dialog').focus();
        cy.get('#dialog').then(($dialog) => $dialog[0].dispatchEvent(new CustomEvent('vl-close')));

        cy.get('vl-link').shadow().find('button').should('have.focus').and('have.css', 'outline-style', 'solid');
    });
});

describe('cypress-component - atom components - vl-link - aria-controls', () => {
    it('should point the button to the element referenced by aria-controls', () => {
        cy.mount(html`
            <vl-link button-as-link aria-expanded="false" aria-controls="opmerking-tekst">Lees meer</vl-link>
            <div id="opmerking-tekst">Tekst van de opmerking</div>
        `);

        cy.get('vl-link')
            .shadow()
            .find('button')
            .should(($button) => {
                expect(controlledIdsOf($button)).to.deep.equal(['opmerking-tekst']);
            });
    });

    it('should point the link to the element referenced by aria-controls', () => {
        cy.mount(html`
            <vl-link href="#details" aria-expanded="false" aria-controls="details">Details</vl-link>
            <div id="details">Details van de aanvraag</div>
        `);

        cy.get('vl-link')
            .shadow()
            .find('a')
            .should(($link) => {
                expect(controlledIdsOf($link)).to.deep.equal(['details']);
            });
    });

    it('should not copy the id reference to the inner element', () => {
        cy.mount(html`
            <vl-link button-as-link aria-expanded="false" aria-controls="opmerking-tekst">Lees meer</vl-link>
            <div id="opmerking-tekst">Tekst van de opmerking</div>
        `);

        cy.get('vl-link')
            .shadow()
            .find('button')
            .should(($button) => {
                expect(controlledIdsOf($button)).to.deep.equal(['opmerking-tekst']);
                expect($button).to.have.attr('aria-controls', '');
            });
    });

    it('should point to every element referenced by aria-controls', () => {
        cy.mount(html`
            <vl-link button-as-link aria-expanded="false" aria-controls="samenvatting  toelichting">Lees meer</vl-link>
            <div id="samenvatting">Samenvatting</div>
            <div id="toelichting">Toelichting</div>
        `);

        cy.get('vl-link')
            .shadow()
            .find('button')
            .should(($button) => {
                expect(controlledIdsOf($button)).to.deep.equal(['samenvatting', 'toelichting']);
            });
    });

    it('should follow aria-controls changes after the first render', () => {
        cy.mount(html`
            <vl-link button-as-link aria-expanded="false">Lees meer</vl-link>
            <div id="samenvatting">Samenvatting</div>
            <div id="toelichting">Toelichting</div>
        `);
        cy.get('vl-link').shadow().find('button').should('not.have.attr', 'aria-controls');

        cy.get('vl-link').invoke('attr', 'aria-controls', 'samenvatting');
        cy.get('vl-link')
            .shadow()
            .find('button')
            .should(($button) => {
                expect(controlledIdsOf($button)).to.deep.equal(['samenvatting']);
            });

        cy.get('vl-link').invoke('attr', 'aria-controls', 'toelichting');
        cy.get('vl-link')
            .shadow()
            .find('button')
            .should(($button) => {
                expect(controlledIdsOf($button)).to.deep.equal(['toelichting']);
            });

        cy.get('vl-link').invoke('removeAttr', 'aria-controls');
        cy.get('vl-link')
            .shadow()
            .find('button')
            .should(($button) => {
                expect(controlledIdsOf($button)).to.deep.equal([]);
                expect($button).not.to.have.attr('aria-controls');
            });
    });

    it('should reflect the ariaControls property to the host and the button', () => {
        cy.mount(html`
            <vl-link button-as-link aria-expanded="false">Lees meer</vl-link>
            <div id="opmerking-tekst">Tekst van de opmerking</div>
        `);
        cy.get('vl-link').shadow().find('button').should('exist');

        cy.get('vl-link').then(($link) => {
            $link[0].ariaControls = 'opmerking-tekst';
        });
        cy.get('vl-link').should('have.attr', 'aria-controls', 'opmerking-tekst');
        cy.get('vl-link')
            .shadow()
            .find('button')
            .should(($button) => {
                expect(controlledIdsOf($button)).to.deep.equal(['opmerking-tekst']);
            });

        cy.get('vl-link').then(($link) => {
            $link[0].ariaControls = null;
        });
        cy.get('vl-link').should('not.have.attr', 'aria-controls');
        cy.get('vl-link')
            .shadow()
            .find('button')
            .should(($button) => {
                expect(controlledIdsOf($button)).to.deep.equal([]);
            });
    });

    it('should not point to anything when the referenced id does not exist', () => {
        cy.mount(html`<vl-link button-as-link aria-expanded="false" aria-controls="onbestaand">Lees meer</vl-link>`);

        cy.get('vl-link').shadow().find('button').should('have.attr', 'aria-expanded', 'false');
        cy.get('vl-link')
            .shadow()
            .find('button')
            .should(($button) => {
                expect(controlledIdsOf($button)).to.deep.equal([]);
                expect($button).not.to.have.attr('aria-controls');
            });
    });

    it('should find the referenced element in the shadow root of the parent component', () => {
        cy.mount(html`
            <div id="opmerking"></div>
            <div id="opmerking-tekst">Element met hetzelfde id buiten de scope van de link</div>
        `);
        cy.get('#opmerking').then(($opmerking) => {
            $opmerking[0].attachShadow({ mode: 'open' }).innerHTML = `
                <div id="opmerking-tekst">Tekst van de opmerking</div>
                <vl-link button-as-link aria-expanded="false" aria-controls="opmerking-tekst">Lees meer</vl-link>
            `;
        });

        cy.get('#opmerking')
            .shadow()
            .find('vl-link')
            .shadow()
            .find('button')
            .should(($button) => {
                const parentShadowRoot = document.querySelector('#opmerking')!.shadowRoot!;
                const controlledElements = controlledElementsOf($button);
                expect(controlledElements).to.have.length(1);
                expect(controlledElements[0]).to.equal(parentShadowRoot.getElementById('opmerking-tekst'));
            });
    });

    it('should keep pointing to the referenced element when button-as-link changes', () => {
        cy.mount(html`
            <vl-link href="#details" aria-expanded="false" aria-controls="details">Details</vl-link>
            <div id="details">Details van de aanvraag</div>
        `);
        cy.get('vl-link').shadow().find('a').should('exist');

        cy.get('vl-link').invoke('attr', 'button-as-link', '');

        cy.get('vl-link')
            .shadow()
            .find('button')
            .should(($button) => {
                expect(controlledIdsOf($button)).to.deep.equal(['details']);
            });
    });

    it('should find an element that is rendered together with an aria-expanded change', () => {
        cy.mount(html`
            <vl-link button-as-link aria-expanded="false" aria-controls="opmerking-tekst">Lees meer</vl-link>
            <div id="container"></div>
        `);
        cy.get('vl-link').shadow().find('button').should('have.attr', 'aria-expanded', 'false');

        cy.get('vl-link').then(($link) => {
            $link[0].setAttribute('aria-expanded', 'true');
            document.querySelector('#container')!.innerHTML = '<div id="opmerking-tekst">Tekst van de opmerking</div>';
        });

        cy.get('vl-link')
            .shadow()
            .find('button')
            .should(($button) => {
                expect(controlledIdsOf($button)).to.deep.equal(['opmerking-tekst']);
            });
    });

    it('should be accessible with aria-expanded and aria-controls', () => {
        cy.mount(html`
            <vl-link button-as-link aria-expanded="true" aria-controls="opmerking-tekst">Lees minder</vl-link>
            <div id="opmerking-tekst">Tekst van de opmerking</div>
        `);
        cy.injectAxe();
        cy.get('vl-link')
            .shadow()
            .find('button')
            .should(($button) => {
                expect(controlledIdsOf($button)).to.deep.equal(['opmerking-tekst']);
            });

        cy.checkA11y('vl-link');
    });
});
