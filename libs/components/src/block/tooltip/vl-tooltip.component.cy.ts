import { registerWebComponents } from '@domg-wc/common';
import { html } from 'lit';
import { VlButtonComponent } from '../../atom/button';
import { VlTooltipComponent } from './vl-tooltip.component';

registerWebComponents([VlTooltipComponent, VlButtonComponent]);

const mountDefault = () => {
    cy.mount(html`
        <vl-button id="btn-acties">Hover over me</vl-button>
        <vl-tooltip id="tooltip-default" for="btn-acties"> Een boodschap die context geeft. </vl-tooltip>
    `);
};

const mountDelay = () => {
    cy.mount(html`
        <vl-button id="btn-delay">Hover me</vl-button>
        <vl-tooltip id="tooltip-delay" for="btn-delay">Een korte uitleg</vl-tooltip>
    `);
};

// ARIA element reflection zit nog niet in de DOM-typings van TypeScript 5.4.
type AriaDescribedByTarget = HTMLElement & { ariaDescribedByElements?: Element[] | null };

const tooltip = (id: string) => cy.get(`vl-tooltip#${id}`);
const triggerButton = (id: string) => cy.get(`#${id}`).shadow().find('button');

// cy.click() focust programmatisch. Via het Chrome DevTools Protocol verloopt de klik als echte muisinvoer, zodat de
// focus net als bij een gebruiker geen :focus-visible krijgt.
const realClick = (id: string) => {
    triggerButton(id).then(($button) => {
        const autWindow = $button[0].ownerDocument.defaultView!;
        const frame = autWindow.frameElement!.getBoundingClientRect();
        const scale = frame.width / autWindow.innerWidth;
        const rect = $button[0].getBoundingClientRect();
        const x = frame.left + (rect.left + rect.width / 2) * scale;
        const y = frame.top + (rect.top + rect.height / 2) * scale;
        (['mousePressed', 'mouseReleased'] as const).forEach((type) =>
            cy.then(() =>
                Cypress.automation('remote:debugger:protocol', {
                    command: 'Input.dispatchMouseEvent',
                    params: { type, x, y, button: 'left', clickCount: 1 },
                }),
            ),
        );
    });
};

describe('cypress-component - block components - vl-tooltip', () => {
    beforeEach(() => {
        mountDefault();
    });

    it('should be accessible', () => {
        cy.injectAxe();
        cy.get('#btn-acties').trigger('mouseover');

        cy.get('#btn-acties').should('not.have.attr', 'aria-haspopup', 'true');
        cy.get('#btn-acties').should('not.have.attr', 'aria-controls', 'tooltip-default');
        cy.get('#btn-acties').should('have.attr', 'aria-describedby', 'tooltip-default');
        cy.checkA11y('vl-tooltip');
    });

    it('should have the correct layout', () => {
        cy.get('#btn-acties').trigger('focus');
        cy.get('vl-tooltip').shadow().find('.popover-content').shouldHaveComputedStyle({
            style: 'font-size',
            value: '14px',
        });
        cy.get('vl-tooltip').shadow().find('.popover-content').shouldHaveComputedStyle({
            style: 'padding',
            value: '3px 10px',
        });
    });
});

describe('cypress-component - block components - vl-tooltip - type', () => {
    it('should have aria-describedby by default', () => {
        mountDefault();
        cy.get('#btn-acties').should('have.attr', 'aria-describedby', 'tooltip-default');
        cy.get('#btn-acties').should('not.have.attr', 'aria-labelledby');
    });

    it('should have aria-labelledby when type is label', () => {
        cy.mount(html`
            <vl-button id="btn-label">Hover me</vl-button>
            <vl-tooltip id="tooltip-label" for="btn-label" type="label">Een label</vl-tooltip>
        `);
        cy.get('#btn-label').should('have.attr', 'aria-labelledby', 'tooltip-label');
        cy.get('#btn-label').should('not.have.attr', 'aria-describedby');
    });

    it('should describe the focusable element inside the trigger', () => {
        mountDefault();

        tooltip('tooltip-default').then(($tooltip) => {
            triggerButton('btn-acties').should(($button) => {
                const describedBy = ($button[0] as AriaDescribedByTarget).ariaDescribedByElements;
                expect(describedBy).to.have.length(1);
                expect(describedBy?.[0]).to.equal($tooltip[0]);
            });
        });
    });

    it('should describe the focusable element when the tooltip comes before the trigger', () => {
        cy.mount(html`
            <vl-tooltip id="tooltip-before" for="btn-after">Een boodschap die context geeft.</vl-tooltip>
            <vl-button id="btn-after">Hover over me</vl-button>
        `);

        tooltip('tooltip-before').then(($tooltip) => {
            triggerButton('btn-after').should(($button) => {
                const describedBy = ($button[0] as AriaDescribedByTarget).ariaDescribedByElements;
                expect(describedBy).to.have.length(1);
                expect(describedBy?.[0]).to.equal($tooltip[0]);
            });
        });
    });

    it('should not describe the trigger when the tooltip is aria-hidden', () => {
        cy.mount(html`
            <vl-button id="btn-described">Beschreven</vl-button>
            <vl-tooltip id="tooltip-described" for="btn-described">Een uitleg</vl-tooltip>
            <vl-button id="btn-hidden-tooltip" label="Instellingen" icon="cog"></vl-button>
            <vl-tooltip id="tooltip-hidden" for="btn-hidden-tooltip" aria-hidden="true">Instellingen</vl-tooltip>
        `);
        // de beschrijving komt asynchroon op de knop: wacht tot de gewone tooltip ze gezet heeft
        triggerButton('btn-described').should(($button) => {
            expect(($button[0] as AriaDescribedByTarget).ariaDescribedByElements).to.have.length(1);
        });

        cy.get('#btn-hidden-tooltip').should('not.have.attr', 'aria-describedby');
        triggerButton('btn-hidden-tooltip').should(($button) => {
            expect(($button[0] as AriaDescribedByTarget).ariaDescribedByElements ?? []).to.have.length(0);
            expect($button[0]).not.to.have.attr('aria-description');
        });
    });
});

describe('cypress-component - block components - vl-tooltip - dismiss with Escape', () => {
    it('should hide on Escape when hover opened it while the focus is elsewhere', () => {
        mountDefault();

        cy.get('#btn-acties').trigger('mouseover');
        tooltip('tooltip-default').should('have.attr', 'open');

        cy.focused().should('not.exist');
        cy.press(Cypress.Keyboard.Keys.ESC);
        tooltip('tooltip-default').should('not.have.attr', 'open');
    });

    it('should hide on Escape when the open attribute opened it', () => {
        cy.mount(html`
            <vl-button id="btn-acties">Hover over me</vl-button>
            <vl-tooltip id="tooltip-open" for="btn-acties" open>Een boodschap die context geeft.</vl-tooltip>
        `);
        tooltip('tooltip-open').should('have.attr', 'open');

        cy.press(Cypress.Keyboard.Keys.ESC);
        tooltip('tooltip-open').should('not.have.attr', 'open');
    });

    it('should hide on Escape when a consumer reopened it after hiding it', () => {
        mountDefault();

        tooltip('tooltip-default').then(($tooltip) => ($tooltip[0] as VlTooltipComponent).show());
        tooltip('tooltip-default').should('have.attr', 'open');
        tooltip('tooltip-default').then(($tooltip) => ($tooltip[0] as VlTooltipComponent).hide());
        tooltip('tooltip-default').should('not.have.attr', 'open');
        tooltip('tooltip-default').then(($tooltip) => ($tooltip[0] as VlTooltipComponent).show());
        tooltip('tooltip-default').should('have.attr', 'open');

        cy.press(Cypress.Keyboard.Keys.ESC);
        tooltip('tooltip-default').should('not.have.attr', 'open');
    });

    it('should hide on Escape when the open attribute opened it and it moved in the DOM', () => {
        cy.mount(html`
            <vl-button id="btn-acties">Hover over me</vl-button>
            <vl-tooltip id="tooltip-open" for="btn-acties" open>Een boodschap die context geeft.</vl-tooltip>
        `);
        // Wacht op de eerste update: pas dan bestaat de controller die de document-listeners beheert.
        tooltip('tooltip-open').then(($tooltip) => ($tooltip[0] as VlTooltipComponent).updateComplete);
        tooltip('tooltip-open').then(($tooltip) => $tooltip[0].parentElement!.appendChild($tooltip[0]));
        tooltip('tooltip-open').should('have.attr', 'open');

        cy.press(Cypress.Keyboard.Keys.ESC);
        tooltip('tooltip-open').should('not.have.attr', 'open');
    });
});

describe('cypress-component - block components - vl-tooltip - dismiss with a click outside', () => {
    it('should hide on a click outside when the open attribute opened it', () => {
        cy.mount(html`
            <vl-button id="btn-acties">Hover over me</vl-button>
            <vl-tooltip id="tooltip-open" for="btn-acties" open>Een boodschap die context geeft.</vl-tooltip>
        `);
        tooltip('tooltip-open').should('have.attr', 'open');

        cy.get('body').click('bottomRight');
        tooltip('tooltip-open').should('not.have.attr', 'open');
    });
});

describe('cypress-component - block components - vl-tooltip - strategy', () => {
    it('should position a fixed tooltip next to its reference inside a positioned container', () => {
        cy.mount(html`
            <div style="position: relative; margin: 200px 0 0 100px; width: 200px; overflow: hidden">
                <vl-button id="btn-fixed">Hover me</vl-button>
                <vl-tooltip id="tooltip-fixed" for="btn-fixed" placement="right" strategy="fixed"
                    >Een uitleg</vl-tooltip
                >
            </div>
        `);

        cy.get('#btn-fixed').trigger('mouseover');

        cy.get('vl-tooltip#tooltip-fixed').should('be.visible').and('have.css', 'position', 'fixed');
        cy.get('vl-tooltip#tooltip-fixed').then(([tooltip]) => {
            const button = document.querySelector('#btn-fixed')!.getBoundingClientRect();
            const tooltipRect = tooltip.getBoundingClientRect();

            expect(tooltipRect.left).to.be.at.least(button.right);
            expect(tooltipRect.top + tooltipRect.height / 2).to.be.closeTo(button.top + button.height / 2, 1);
        });
    });
});

describe('cypress-component - block components - vl-tooltip - shadow root', () => {
    it('should not throw when a tooltip in a shadow root is removed', () => {
        cy.mount(html`<div id="shadow-host"></div>`);
        cy.get('#shadow-host').then(([host]) => {
            host.attachShadow({ mode: 'open' }).innerHTML = `
                <button id="btn-shadow">Hover me</button>
                <vl-tooltip for="btn-shadow">Een uitleg</vl-tooltip>
            `;
        });
        cy.get('#shadow-host').shadow().find('#btn-shadow').should('have.attr', 'aria-describedby');

        cy.get('#shadow-host').then(([host]) => host.shadowRoot!.querySelector('vl-tooltip')!.remove());

        cy.get('#shadow-host').shadow().find('vl-tooltip').should('not.exist');
    });

    it('should prefer the reference in its own shadow root over an element with the same id in the document', () => {
        cy.mount(html`
            <span id="btn-same-id">Ander element</span>
            <div id="shadow-host"></div>
        `);
        cy.get('#shadow-host').then(([host]) => {
            host.attachShadow({ mode: 'open' }).innerHTML = `
                <button id="btn-same-id">Hover me</button>
                <vl-tooltip for="btn-same-id">Een uitleg</vl-tooltip>
            `;
        });

        cy.get('#shadow-host').shadow().find('#btn-same-id').should('have.attr', 'aria-describedby');
        cy.get('span#btn-same-id').should('not.have.attr', 'aria-describedby');
    });
});

describe('cypress-component - block components - vl-tooltip - hover behavior', () => {
    beforeEach(() => {
        mountDelay();
    });

    it('should show on hover and hide after mouseout', () => {
        cy.get('#btn-delay').trigger('mouseover');
        cy.get('vl-tooltip#tooltip-delay').should('have.attr', 'open');

        cy.get('#btn-delay').trigger('mouseout');
        cy.get('vl-tooltip#tooltip-delay', { timeout: 500 }).should('not.have.attr', 'open');
    });

    it('should stay open after mouseout while the trigger has keyboard focus', () => {
        cy.press(Cypress.Keyboard.Keys.TAB);
        triggerButton('btn-delay').should('have.focus');
        cy.get('#btn-delay').trigger('mouseover');
        tooltip('tooltip-delay').should('have.attr', 'open');

        cy.get('#btn-delay').trigger('mouseout');
        // WCAG 1.4.13 (persistent): ruim meer dan de hide delay van 100ms, zodat een hide niet gemist wordt.
        cy.wait(400);
        tooltip('tooltip-delay').should('have.attr', 'open');
    });

    it('should hide when the focus leaves the trigger after a mouseout', () => {
        cy.mount(html`
            <vl-button id="btn-delay">Hover me</vl-button>
            <vl-button id="btn-elders">Elders</vl-button>
            <vl-tooltip id="tooltip-delay" for="btn-delay">Een korte uitleg</vl-tooltip>
        `);

        triggerButton('btn-delay').focus();
        cy.get('#btn-delay').trigger('mouseover');
        tooltip('tooltip-delay').should('have.attr', 'open');
        cy.get('#btn-delay').trigger('mouseout');

        triggerButton('btn-elders').focus();
        tooltip('tooltip-delay').should('not.have.attr', 'open');
    });

    it('should hide after mouseout when a mouse click focused the trigger', () => {
        cy.get('#btn-delay').trigger('mouseover');
        tooltip('tooltip-delay').should('have.attr', 'open');
        realClick('btn-delay');
        triggerButton('btn-delay').should('have.focus');

        cy.get('#btn-delay').trigger('mouseout');
        cy.get('vl-tooltip#tooltip-delay', { timeout: 500 }).should('not.have.attr', 'open');
    });
});
