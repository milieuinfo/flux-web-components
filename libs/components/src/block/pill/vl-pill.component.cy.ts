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
    handleCheck,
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
    handleCheck?: (event: CustomEvent) => void;
    handleClick?: (event: MouseEvent) => void;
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
            @check=${handleCheck || nothing}
            @click=${handleClick || nothing}
        >
            ${content}
        </vl-pill>
    `);

// Lang genoeg om het midden van de pill op de tekst te leggen: daar stuurt Cypress in Chromium de klik naar de host.
const TEXT = 'Kenmerk';

const CLICKS_ON_THE_PILL: Record<string, () => void> = {
    'a click on the pill': () => cy.get('vl-pill').click(),
    'click() from code': () => cy.get('vl-pill').then(($pill) => $pill[0].click()),
};

// cy.click() bootst events na op één element. Via het Chrome DevTools Protocol verloopt de klik als echte muisinvoer
// en kiest de browser zelf het element onder de muis.
const realClick = (getRect: (pill: HTMLElement) => DOMRect) => {
    cy.get('vl-pill').shadow().find('label').should('be.visible');
    cy.get('vl-pill').then(($pill) => {
        const autWindow = $pill[0].ownerDocument.defaultView!;
        const frame = autWindow.frameElement!.getBoundingClientRect();
        const scale = frame.width / autWindow.innerWidth;
        const rect = getRect($pill[0]);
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

const USER_INPUT: Record<string, () => void> = {
    'a real mouse click on the text': () =>
        realClick((pill) => {
            const text = pill.ownerDocument.createRange();
            text.selectNodeContents(pill);
            return text.getBoundingClientRect();
        }),
    'a real mouse click on the check box': () =>
        realClick((pill) => pill.shadowRoot!.querySelector('.vl-icon')!.getBoundingClientRect()),
    'the space bar on the checkbox': () => {
        cy.get('vl-pill').shadow().find('input').focus();
        cy.press(Cypress.Keyboard.Keys.SPACE);
    },
    'a forced click on the label, the existing workaround': () =>
        cy.get('vl-pill').shadow().find('label').click({ force: true }),
};

const OTHER_VARIANTS = {
    default: {},
    closable: { closable: true },
    clickable: { clickable: true },
    'closable and checkable': { closable: true, checkable: true },
};

const shouldHaveChecked = (handleCheck: sinon.SinonStub, checks: boolean[]) =>
    cy.get('vl-pill').should(($pill) => {
        expect(handleCheck.args.map(([event]) => event.detail.checked)).to.deep.equal(checks);
        expect($pill).to.have.prop('checked', checks[checks.length - 1] ?? false);
    });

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

        cy.getDataCy('pill').click();

        cy.getDataCy('pill').shadow().find('input.vl-pill--checkable__checkbox').should('have.attr', 'checked');
    });

    it('should contain a checkable pill that is disabled and when clicking, does not enable the checkbox', () => {
        const handleCheck = cy.stub();
        mount({ checkable: true, disabled: true, handleCheck });
        cy.getDataCy('pill')
            .shadow()
            .find('.vl-pill')
            .should('have.class', 'vl-pill--checkable')
            .find('input.vl-pill--checkable__checkbox')
            .should(($input) => {
                expect($input).to.have.attr('disabled');
                expect($input).to.not.have.attr('checked');
            });

        CLICKS_ON_THE_PILL['click() from code']();

        cy.getDataCy('pill').shadow().find('input.vl-pill--checkable__checkbox').should('not.have.attr', 'checked');
        shouldHaveChecked(handleCheck, []);
    });

    Object.entries({ ...CLICKS_ON_THE_PILL, ...USER_INPUT }).forEach(([name, click]) =>
        it(`should check and uncheck a checkable pill exactly once per action with ${name}`, () => {
            const handleCheck = cy.stub();
            mount({ checkable: true, content: TEXT, handleCheck });

            click();
            shouldHaveChecked(handleCheck, [true]);

            click();
            shouldHaveChecked(handleCheck, [true, false]);
        }),
    );

    Object.entries(OTHER_VARIANTS).forEach(([variant, attributes]) =>
        it(`should not check a ${variant} pill with a click on the pill or click() from code`, () => {
            const handleCheck = cy.stub();
            mount({ ...attributes, content: TEXT, handleCheck });
            cy.get('vl-pill').shadow().find('.vl-pill').should('exist');

            Object.values(CLICKS_ON_THE_PILL).forEach((click) => click());

            shouldHaveChecked(handleCheck, []);
        }),
    );

    it('should check a checkable pill with click() right after the pill is added', () => {
        const handleCheck = cy.stub();
        cy.mount(html`<div id="pill-container"></div>`);

        cy.get('#pill-container').then(($container) => {
            const pill = $container[0].ownerDocument.createElement('vl-pill');
            pill.setAttribute('checkable', '');
            pill.textContent = TEXT;
            pill.addEventListener('check', handleCheck);
            $container[0].append(pill);

            pill.click();
        });

        shouldHaveChecked(handleCheck, [true]);
    });

    Object.entries(CLICKS_ON_THE_PILL).forEach(([name, click]) =>
        it(`should not check a checkable pill while a click listener calls preventDefault, with ${name}`, () => {
            const handleCheck = cy.stub();
            const veto = { active: true };
            const handleClick = (event: MouseEvent) => {
                if (veto.active) {
                    event.preventDefault();
                }
            };
            mount({ checkable: true, content: TEXT, handleCheck, handleClick });

            click();
            shouldHaveChecked(handleCheck, []);

            cy.then(() => (veto.active = false));
            click();
            shouldHaveChecked(handleCheck, [true]);
        }),
    );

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

    it('should call the click listener of a clickable pill once when the inner button is activated', () => {
        const handleClick = cy.stub();
        mount({ clickable: true, handleClick });
        cy.getDataCy('pill')
            .shadow()
            .find('button')
            .then(($button) => $button[0].click())
            .then(() => expect(handleClick).to.be.calledOnce);
    });

    it('should call the click listener of a clickable pill once when the pill is clicked', () => {
        const handleClick = cy.stub();
        mount({ clickable: true, handleClick });
        cy.getDataCy('pill')
            .click()
            .then(() => expect(handleClick).to.be.calledOnce);
    });

    it('should call the click listener of a clickable pill once when activated with the enter key', () => {
        const handleClick = cy.stub();
        mount({ clickable: true, handleClick });
        cy.getDataCy('pill').shadow().find('button').focus().type('{enter}');
        cy.getDataCy('pill').then(() => expect(handleClick).to.be.calledOnce);
    });

    it('should call the click listener of a clickable pill once when activated with the space key', () => {
        const handleClick = cy.stub();
        mount({ clickable: true, handleClick });
        cy.getDataCy('pill').shadow().find('button').focus();
        cy.press(Cypress.Keyboard.Keys.SPACE);
        cy.getDataCy('pill').then(() => expect(handleClick).to.be.calledOnce);
    });

    it('should not call the click listener of a disabled clickable pill', () => {
        const handleClick = cy.stub();
        mount({ clickable: true, handleClick, disabled: true });
        cy.getDataCy('pill').then(($pill) => $pill[0].click());
        cy.getDataCy('pill')
            .click({ force: true })
            .then(() => expect(handleClick).not.to.be.called);
    });

    it('should call the click listener again once a clickable pill is no longer disabled', () => {
        const handleClick = cy.stub();
        mount({ clickable: true, handleClick, disabled: true });
        cy.getDataCy('pill')
            .then(($pill) => $pill[0].click())
            .then(() => expect(handleClick).not.to.be.called);
        cy.getDataCy('pill').invoke('removeAttr', 'disabled');
        cy.getDataCy('pill')
            .then(($pill) => $pill[0].click())
            .then(() => expect(handleClick).to.be.calledOnce);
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
