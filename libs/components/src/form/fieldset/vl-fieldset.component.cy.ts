import { registerWebComponents } from '@domg-wc/common';
import { html } from 'lit';
import { VlLinkComponent } from '../../atom/link';
import { VlInputFieldComponent } from '../input-field/vl-input-field.component';
import { VlFieldsetComponent } from './vl-fieldset.component';

registerWebComponents([VlFieldsetComponent, VlInputFieldComponent, VlLinkComponent]);

describe('cypress-component - form components - vl-fieldset', () => {
    const mockLegend = 'Dit is een legend';
    it('should mount', () => {
        cy.mount(html`<vl-fieldset><span slot="legend">${mockLegend}</span></vl-fieldset>`);

        cy.get('vl-fieldset').shadow().find('fieldset');
    });

    it('should be accessible', () => {
        cy.mount(html`<vl-fieldset><span slot="legend">${mockLegend}</span></vl-fieldset>`);
        cy.injectAxe();

        cy.checkA11y('vl-fieldset');
    });

    it('should set legend', () => {
        cy.mount(html`<vl-fieldset><span slot="legend">${mockLegend}</span></vl-fieldset>`);

        cy.get('vl-fieldset').shadow().find('legend').should('contain.text', mockLegend);
        cy.get('vl-fieldset').shadow().find('vl-form-label').find('slot[name="legend"]').should('exist');
    });

    it('should set border', () => {
        cy.mount(html`<vl-fieldset border><span slot="legend">${mockLegend}</span></vl-fieldset>`);

        cy.get('vl-fieldset').should('have.attr', 'border');
        cy.get('vl-fieldset').shadow().find('fieldset').should('have.class', 'vl-fieldset--border');
    });

    it('should set horizontal', () => {
        cy.mount(html`<vl-fieldset horizontal><span slot="legend">${mockLegend}</span></vl-fieldset>`);

        cy.get('vl-fieldset').should('have.attr', 'horizontal');
        cy.get('vl-fieldset').shadow().find('fieldset').should('have.class', 'vl-grid');
        cy.get('vl-fieldset')
            .shadow()
            .find('vl-form-label')
            .should('have.class', 'vl-column')
            .and('have.class', 'vl-column--4')
            .and('have.class', 'vl-column--s-12');
    });

    it('should set legend-classes', () => {
        const mockClasses = ['vl-column--6', 'vl-column--m-12'];
        cy.mount(
            html`<vl-fieldset legend-classes=${mockClasses.join(' ')}
                ><span slot="legend">${mockLegend}</span></vl-fieldset
            >`
        );

        cy.get('vl-fieldset').should('have.attr', 'legend-classes', mockClasses.join(' '));
        cy.get('vl-fieldset')
            .shadow()
            .find('vl-form-label')
            .should('have.class', mockClasses[0])
            .and('have.class', mockClasses[1]);
    });

    it('should give content the font size of the text around the fieldset', () => {
        cy.mount(html`
            <div id="fieldset-font-size">
                <vl-link id="link-outside" href="#">Link naast de fieldset</vl-link>
                <vl-fieldset>
                    <span slot="legend">${mockLegend}</span>
                    <vl-link id="link-inside" href="#">Link in de fieldset</vl-link>
                </vl-fieldset>
            </div>
        `);

        cy.get('#link-outside')
            .shadow()
            .find('a')
            .then(($link) => getComputedStyle($link[0]).fontSize)
            .then((fontSize) => {
                cy.get('#link-inside')
                    .shadow()
                    .find('a')
                    .shouldHaveComputedStyle({ style: 'font-size', value: fontSize });
            });
    });

    it('should warn if no legend slot', () => {
        cy.window().then((win) => {
            cy.spy(win.console, 'warn').as('consoleWarn');
        });
        cy.mount(html`<vl-fieldset></vl-fieldset>`);

        cy.get('@consoleWarn').should('be.calledWith', 'vl-fieldset: De "legend" slot is vereist.');
    });

    it('should focus first focusable element on legend click', () => {
        cy.mount(html`
            <vl-fieldset>
                <span slot="legend">${mockLegend}</span>
                <vl-input-field label="input-label"></vl-input-field>
            </vl-fieldset>
        `);

        cy.get('vl-fieldset').shadow().find('vl-form-label').click({ force: true });
        cy.get('vl-input-field').shadow().find('input').should('be.focused');
    });
});
