import { registerWebComponents } from '@domg-wc/common';
import { html } from 'lit';
import { VlInfotextComponent } from './vl-infotext.component';

registerWebComponents([VlInfotextComponent]);

describe('cypress-component - block components - vl-infotext', () => {
    it('should mount', () => {
        cy.mount(html`<vl-infotext></vl-infotext>`);

        cy.get('vl-infotext').shadow();
    });

    it('should be accessible', () => {
        cy.mount(html`
            <vl-infotext>
                <span slot="value">32</span>
                <span slot="text">Bezoekers per dag</span>
            </vl-infotext>
        `);
        cy.injectAxe();

        cy.checkA11y('vl-infotext');
    });

    it('should set value', () => {
        cy.mount(html`
            <vl-infotext>
                <span slot="value">32</span>
                <span slot="text">Bezoekers per dag</span>
            </vl-infotext>
        `);

        cy.get('vl-infotext').find('span[slot="value"]').contains('32');
        cy.get('vl-infotext').shadow().find('.vl-infotext__value').contains('32');
    });

    it('should set text', () => {
        cy.mount(html`
            <vl-infotext>
                <span slot="value">32</span>
                <span slot="text">Bezoekers per dag</span>
            </vl-infotext>
        `);

        cy.get('vl-infotext').find('span[slot="text"]').contains('Bezoekers per dag');
        cy.get('vl-infotext').shadow().find('.vl-infotext__text').find('slot[name="text"]');
    });

    it('should set href', () => {
        cy.mount(html`
            <vl-infotext href="https://www.vlaanderen.be">
                <span slot="value">32</span>
                <span slot="text">Bezoekers per dag</span>
            </vl-infotext>
        `);

        cy.get('vl-infotext').should('have.attr', 'href', 'https://www.vlaanderen.be');
        cy.get('vl-infotext').shadow().find('a[href="https://www.vlaanderen.be"]');
    });

    it('should set external', () => {
        cy.mount(html`
            <vl-infotext href="https://www.vlaanderen.be" external>
                <span slot="value">32</span>
                <span slot="text">Bezoekers per dag</span>
            </vl-infotext>
        `);

        cy.get('vl-infotext').should('have.attr', 'external', '');
        cy.get('vl-infotext')
            .shadow()
            .find('a[target="_blank"]')
            .should('have.attr', 'rel', 'noopener noreferrer nofollow');
        cy.get('vl-infotext').shadow().find('.vl-infotext__external-icon.vl-icon--external').should('exist');
    });

    it('should announce the new window hint for external links', () => {
        cy.mount(html`
            <vl-infotext href="https://www.vlaanderen.be" external>
                <span slot="value">32</span>
                <span slot="text">Bezoekers per dag</span>
            </vl-infotext>
        `);

        cy.get('vl-infotext')
            .shadow()
            .find('a .vl-infotext__new-window-hint')
            .should('exist')
            .should('contain.text', '(opent in een nieuw venster)');
        cy.get('vl-infotext').shadow().find('a .vl-infotext__external-icon').should('have.attr', 'aria-hidden', 'true');
    });

    it('should name the external link after the visible value and text, followed by the new window hint', () => {
        cy.mount(html`
            <vl-infotext href="https://www.vlaanderen.be" external>
                <span slot="value">32</span>
                <span slot="text">Bezoekers per dag</span>
            </vl-infotext>
        `);

        cy.get('vl-infotext').shadow().find('a').should('not.have.attr', 'aria-label');
        cy.get('vl-infotext')
            .shadow()
            .find('a > :first-child')
            .should('have.class', 'vl-infotext__value')
            .should('have.text', '32');
        cy.get('vl-infotext')
            .shadow()
            .find('.vl-infotext__text > :last-child')
            .should('have.class', 'vl-infotext__new-window-hint');
    });

    it('should not announce the new window hint for non-external links', () => {
        cy.mount(html`
            <vl-infotext href="https://www.vlaanderen.be">
                <span slot="value">32</span>
                <span slot="text">Bezoekers per dag</span>
            </vl-infotext>
        `);

        cy.get('vl-infotext').shadow().find('a').should('exist');
        cy.get('vl-infotext').shadow().find('.vl-infotext__new-window-hint').should('not.exist');
    });

    it('should not announce the new window hint without href', () => {
        cy.mount(html`
            <vl-infotext external>
                <span slot="value">32</span>
                <span slot="text">Bezoekers per dag</span>
            </vl-infotext>
        `);

        cy.get('vl-infotext').shadow().find('div.vl-infotext').should('exist');
        cy.get('vl-infotext').shadow().find('.vl-infotext__new-window-hint').should('not.exist');
    });

    it('should not announce the new window hint when link-label is set', () => {
        cy.mount(html`
            <vl-infotext
                href="https://www.vlaanderen.be"
                link-label="32 Bezoekers per dag in Vlaanderen (opent in een nieuw venster)"
                external
            >
                <span slot="value">32</span>
                <span slot="text">Bezoekers per dag</span>
            </vl-infotext>
        `);

        cy.get('vl-infotext').shadow().find('a').should('exist');
        cy.get('vl-infotext').shadow().find('.vl-infotext__new-window-hint').should('not.exist');
    });

    it('should be accessible as an external link', () => {
        cy.mount(html`
            <vl-infotext href="https://www.vlaanderen.be" external>
                <span slot="value">3200</span>
                <span slot="text">Bezoekers per dag</span>
            </vl-infotext>
        `);
        cy.injectAxe();

        cy.checkA11y('vl-infotext');
    });

    it('should set link-label', () => {
        cy.mount(html`
            <vl-infotext
                href="https://www.vlaanderen.be"
                link-label="32 Bezoekers per dag in Vlaanderen (opent in een nieuw venster)"
                external
            >
                <span slot="value">32</span>
                <span slot="text">Bezoekers per dag</span>
            </vl-infotext>
        `);

        cy.get('vl-infotext').should(
            'have.attr',
            'link-label',
            '32 Bezoekers per dag in Vlaanderen (opent in een nieuw venster)'
        );
        cy.get('vl-infotext')
            .shadow()
            .find('a')
            .should('have.attr', 'aria-label', '32 Bezoekers per dag in Vlaanderen (opent in een nieuw venster)');
    });

    it('should format value', () => {
        cy.mount(html`
            <vl-infotext>
                <span slot="value">32000</span>
                <span slot="text">Bezoekers per dag</span>
            </vl-infotext>
        `);

        cy.get('vl-infotext').find('span[slot="value"]').contains('32000');
        cy.get('vl-infotext').shadow().find('.vl-infotext__value').contains('32 000');
    });

    it('should alter font-size based on value length', () => {
        cy.mount(html`
            <vl-infotext>
                <span slot="value">32</span>
                <span slot="text">Bezoekers per dag</span>
            </vl-infotext>
        `);

        cy.get('vl-infotext')
            .shadow()
            .find('.vl-infotext__value')
            .shouldHaveComputedStyle({ style: 'font-size', value: '24px' });
        cy.get('vl-infotext').find('span[slot="value"]').invoke('text', '320000');
        cy.get('vl-infotext')
            .shadow()
            .find('.vl-infotext__value')
            .shouldHaveComputedStyle({ style: 'font-size', value: '24px', not: true });
    });
});
