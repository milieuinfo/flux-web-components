import { registerWebComponents } from '@domg-wc/common';
import { html, nothing } from 'lit';
import { VlPillComponent } from './vl-pill.component';

registerWebComponents([VlPillComponent]);

const PILL_TYPES = ['success', 'warning', 'error'] as const;

// Cypress kan de accessible name niet opvragen; via het Chrome DevTools Protocol (enkel Chromium) krijg je de naam
// zoals de browser die berekent, inclusief de slot-content over de shadow DOM-grens heen.
const shouldHaveAccessibleName = (element: Element, expectedName: string) => {
    const runnerWindow = window.top as Window & { vlPillAxTarget?: Element };
    runnerWindow.vlPillAxTarget = element;

    return cy
        .then(() =>
            Cypress.automation('remote:debugger:protocol', {
                command: 'Runtime.evaluate',
                params: { expression: 'window.vlPillAxTarget' },
            })
        )
        .then(({ result }) => {
            delete runnerWindow.vlPillAxTarget;
            return Cypress.automation('remote:debugger:protocol', {
                command: 'Accessibility.getPartialAXTree',
                params: { objectId: result.objectId, fetchRelatives: false },
            });
        })
        .its('nodes.0.name.value')
        .should('equal', expectedName);
};

const mount = ({
    checkable,
    checked,
    clickable,
    closable,
    disabled,
    isInMap,
    type,
    content = 'Pill',
    handleClick,
}: {
    checkable?: boolean;
    checked?: boolean;
    clickable?: boolean;
    closable?: boolean;
    disabled?: boolean;
    isInMap?: boolean;
    type?: (typeof PILL_TYPES)[number];
    content?: string;
    handleClick?: () => void;
}) =>
    cy.mount(html`
        <vl-pill
            data-cy="pill"
            checkable=${checkable || nothing}
            clickable=${clickable || nothing}
            closable=${closable || nothing}
            disabled=${disabled || nothing}
            type=${type || nothing}
            checked=${checked || nothing}
            isInMap=${isInMap || nothing}
            @click=${handleClick || nothing}
        >
            ${content}
        </vl-pill>
    `);

describe('cypress-component - block components - vl-pill', () => {
    it('should contain a text', () => {
        const mockContent = 'Optie 1';
        mount({ content: mockContent });
        cy.getDataCy('pill').contains(mockContent);
    });

    PILL_TYPES.forEach((type) =>
        it(`should contain a ${type} pill`, () => {
            mount({ type });
            cy.getDataCy('pill').shadow().find('.vl-pill').should('have.class', `vl-pill--${type}`);
        })
    );

    it('should contain a disabled pill', () => {
        mount({ disabled: true });
        cy.getDataCy('pill').shadow().find('.vl-pill').should('have.class', 'vl-pill--disabled');
    });

    it('should contain a closable pill', () => {
        mount({ closable: true });
        cy.getDataCy('pill')
            .shadow()
            .find('.vl-pill')
            .should('have.class', 'vl-pill--closable')
            .find('button')
            .should('have.class', 'vl-pill__close');
    });

    it('should contain a checkable pill that by default is unchecked but when clicked, becomes checked', () => {
        mount({ checkable: true });
        cy.getDataCy('pill')
            .shadow()
            .find('.vl-pill')
            .should('have.class', 'vl-pill--checkable')
            .find('input.vl-pill--checkable__checkbox')
            .should('not.have.attr', 'checked');

        cy.getDataCy('pill').shadow().find('.vl-pill').click({ force: true });

        cy.getDataCy('pill').shadow().find('input.vl-pill--checkable__checkbox').should('have.attr', 'checked');
    });

    it('should contain a checkable pill that is disabled and when clicking, does not enable the checkbox', () => {
        mount({ checkable: true, disabled: true });
        cy.getDataCy('pill')
            .shadow()
            .find('.vl-pill')
            .should('have.class', 'vl-pill--checkable')
            .find('input.vl-pill--checkable__checkbox')
            .should(($input) => {
                expect($input).to.have.attr('disabled');
                expect($input).to.not.have.attr('checked');
            });

        cy.getDataCy('pill').shadow().find('.vl-pill').click({ force: true });

        cy.getDataCy('pill').shadow().find('input.vl-pill--checkable__checkbox').should('not.have.attr', 'checked');
    });

    it('should contain a checkable pill that is disabled and checked, as it is checked, should show a checkmark', () => {
        mount({ checkable: true, disabled: true, checked: true });
        cy.getDataCy('pill')
            .shadow()
            .find('.vl-pill')
            .should('have.class', 'vl-pill--checkable')
            .find('input.vl-pill--checkable__checkbox')
            .should(($input) => {
                expect($input).to.have.attr('disabled');
                expect($input).to.have.attr('checked');
            });
    });

    it('should contain a clickable pill', () => {
        const handleClick = cy.stub();
        mount({ clickable: true, handleClick });
        cy.getDataCy('pill')
            .click()
            .then(() => expect(handleClick).to.be.called);
    });

    it('should contain a disabled clickable pill', () => {
        const handleClick = cy.stub();
        mount({ clickable: true, handleClick, disabled: true });
        cy.getDataCy('pill').shadow().find('button').should('be.disabled');
    });
});

describe('cypress-component - block components - vl-pill - close button', () => {
    it('should name each close button after the label of its pill', () => {
        cy.mount(html`
            <vl-pill closable data-cy="pill-1">Optie 1</vl-pill>
            <vl-pill closable data-cy="pill-2">Optie 2</vl-pill>
        `);

        cy.getDataCy('pill-1')
            .shadow()
            .find('.vl-pill__close')
            .then(($button) => shouldHaveAccessibleName($button[0], 'Verwijder Optie 1'));
        cy.getDataCy('pill-2')
            .shadow()
            .find('.vl-pill__close')
            .then(($button) => shouldHaveAccessibleName($button[0], 'Verwijder Optie 2'));
    });

    it('should update the name of the close button when the label of the pill changes', () => {
        mount({ closable: true, content: 'Optie 1' });

        cy.getDataCy('pill').then(($pill) => {
            $pill[0].textContent = '12.34 m';
        });

        cy.getDataCy('pill')
            .shadow()
            .find('.vl-pill__close')
            .then(($button) => shouldHaveAccessibleName($button[0], 'Verwijder 12.34 m'));
    });

    it('should lay out slotted elements next to each other', () => {
        cy.mount(html`
            <vl-pill closable data-cy="pill">
                <div data-cy="line-1">Regel 1</div>
                <div data-cy="line-2">Regel 2</div>
            </vl-pill>
        `);

        cy.getDataCy('pill').should(($pill) => {
            const line1 = $pill[0].querySelector('[data-cy="line-1"]')!.getBoundingClientRect();
            const line2 = $pill[0].querySelector('[data-cy="line-2"]')!.getBoundingClientRect();

            expect(line1.width).to.be.greaterThan(0);
            expect(line2.top).to.equal(line1.top);
            expect(line2.left).to.be.at.least(line1.right);
        });
    });

    it('should be accessible', () => {
        mount({ closable: true, content: 'Optie 1' });
        cy.injectAxe();

        cy.checkA11y('vl-pill');
    });
});
