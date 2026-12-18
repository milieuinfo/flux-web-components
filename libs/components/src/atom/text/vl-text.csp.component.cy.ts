import { registerWebComponents } from '@domg-wc/common';
import { watchStyleAttributeCspViolations } from '@resources/utils-test';
import { html } from 'lit';
import { VlTextComponent } from './vl-text.component';

registerWebComponents([VlTextComponent]);

describe('cypress-component - atom components - vl-text - strict CSP', () => {
    it('should limit the text to max-lines lines without CSP violations', () => {
        const cspWatcher = watchStyleAttributeCspViolations();
        cy.mount(html`<vl-text max-lines="2">tekst - max-lines</vl-text>`);

        cy.get('vl-text')
            .shadow()
            .find('span')
            .should(([span]) => {
                expect(getComputedStyle(span).getPropertyValue('-webkit-line-clamp')).to.equal('2');
            });

        cy.then(() => cspWatcher.stop()).should('deep.equal', []);
    });
});
