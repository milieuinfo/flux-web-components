import { registerWebComponents } from '@domg-wc/common';
import { html } from 'lit';
import { VlTextComponent } from './vl-text.component';

registerWebComponents([VlTextComponent]);

const longText =
    'De omgevingsvergunning is een vergunning voor projecten met stedenbouwkundige handelingen, verkavelingen ' +
    'of de exploitatie van ingedeelde inrichtingen. Je vraagt ze aan via het omgevingsloket.';

describe('cypress-component - atom components - vl-text', () => {
    it('should mount', () => {
        cy.mount(html` <vl-text></vl-text>`);
        cy.get('vl-text').shadow().find('span');
    });

    it('should be accessible', () => {
        cy.mount(html` <vl-text>tekst</vl-text>`);
        cy.injectAxe();
        cy.checkA11y('vl-text');
    });

    it('should set bold', () => {
        cy.mount(html` <vl-text bold>tekst - bold</vl-text>`);
        cy.get('vl-text').should('have.attr', 'bold');
        cy.get('vl-text').shadow().find('span').should('have.class', 'vl-text--bold');
    });

    it('should set italic', () => {
        cy.mount(html` <vl-text italic>tekst - italic</vl-text>`);
        cy.get('vl-text').should('have.attr', 'italic');
        cy.get('vl-text').shadow().find('span').should('have.class', 'vl-text--italic');
    });

    it('should set underline', () => {
        cy.mount(html` <vl-text underline>tekst - underline</vl-text>`);
        cy.get('vl-text').should('have.attr', 'underline');
        cy.get('vl-text').shadow().find('span').should('have.class', 'vl-text--underline');
    });

    it('should set success', () => {
        cy.mount(html` <vl-text success>tekst - success</vl-text>`);
        cy.get('vl-text').should('have.attr', 'success');
        cy.get('vl-text').shadow().find('span').should('have.class', 'vl-text--success');
    });

    it('should set warning', () => {
        cy.mount(html` <vl-text warning>tekst - warning</vl-text>`);
        cy.get('vl-text').should('have.attr', 'warning');
        cy.get('vl-text').shadow().find('span').should('have.class', 'vl-text--warning');
    });

    it('should set error', () => {
        cy.mount(html` <vl-text error>tekst - error</vl-text>`);
        cy.get('vl-text').should('have.attr', 'error');
        cy.get('vl-text').shadow().find('span').should('have.class', 'vl-text--error');
    });

    it('should set annotation', () => {
        cy.mount(html` <vl-text annotation>tekst - annotation</vl-text>`);
        cy.get('vl-text').should('have.attr', 'annotation');
        cy.get('vl-text').shadow().find('span').should('have.class', 'vl-text--annotation');
    });

    it('should set small', () => {
        cy.mount(html` <vl-text small>tekst - small</vl-text>`);
        cy.get('vl-text').should('have.attr', 'small');
        cy.get('vl-text').shadow().find('span').should('have.class', 'vl-text--small');
    });

    it('should show at most max-lines lines, ending in an ellipsis', () => {
        cy.mount(html`
            <div id="max-lines-container" style="width: 200px; line-height: 20px">
                <vl-text max-lines="2">${longText}</vl-text>
            </div>
        `);
        cy.get('vl-text')
            .shadow()
            .find('span')
            .should(([span]) => {
                expect(getComputedStyle(span).getPropertyValue('-webkit-line-clamp')).to.equal('2');
                expect(span.clientHeight).to.equal(40);
                expect(span.scrollHeight).to.be.greaterThan(span.clientHeight);
            });
    });

    it('should break a word that is wider than the container when max-lines is set', () => {
        cy.mount(html`
            <div id="max-lines-container" style="width: 150px">
                <vl-text max-lines="2">Omgevingsvergunningsaanvraag</vl-text>
            </div>
        `);
        cy.get('vl-text')
            .shadow()
            .find('span')
            .should(([span]) => {
                expect(span.scrollWidth).to.equal(span.clientWidth);
            });
    });

    it('should stay hidden with the hidden attribute and max-lines', () => {
        cy.mount(html` <vl-text hidden max-lines="2">${longText}</vl-text>`);
        cy.get('vl-text').shadow().find('span.vl-text--max-lines');
        cy.get('vl-text').should('have.css', 'display', 'none');
    });
});
