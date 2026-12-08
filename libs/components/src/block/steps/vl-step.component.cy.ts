import { GlobalStyles, registerWebComponents } from '@domg-wc/common';
import { html } from 'lit';
import { VlDurationStepComponent } from './vl-duration-step.component';
import { VlStepComponent } from './vl-step.component';
import { VlStepsComponent } from './vl-steps.component';

registerWebComponents([VlStepsComponent, VlStepComponent, VlDurationStepComponent]);

describe('cypress-component - block components - vl-step - default', () => {
    beforeEach(() => {
        cy.viewport(960, 1440);
        cy.then(() => GlobalStyles.getInstance().register());
    });

    it('should mount', () => {
        cy.mount(html`
            <vl-steps>
                <vl-step>
                    <span slot="icon">1</span>
                    <span slot="title">Stap 1: eerste actie</span>
                    <span slot="subtitle">Dit is de eerste subtitel.</span>
                    <span slot="content">Dit is de eerste stap content.</span>
                </vl-step>
            </vl-steps>
        `);

        cy.get('vl-step').should('exist');
    });

    it('should contain step content', () => {
        cy.mount(html`
            <vl-steps>
                <vl-step>
                    <span slot="icon">1</span>
                    <span slot="title">Stap 1: eerste actie</span>
                    <span slot="subtitle">Dit is de eerste subtitel.</span>
                    <span slot="content">Dit is de eerste stap content.</span>
                </vl-step>
            </vl-steps>
        `);

        cy.get('vl-step').find('span[slot="icon"]').contains('1');
        cy.get('vl-step').find('span[slot="title"]').contains('Stap 1: eerste actie');
        cy.get('vl-step').find('span[slot="subtitle"]').contains('Dit is de eerste subtitel');
        cy.get('vl-step').find('span[slot="content"]').contains('Dit is de eerste stap content.');
    });

    it('should have default heading level h3', () => {
        cy.window().then((win) => cy.spy(win.console, 'warn').as('warn'));
        cy.mount(html`
            <vl-steps>
                <vl-step>
                    <span slot="icon">1</span>
                    <span slot="title">Stap 1: eerste actie</span>
                    <span slot="subtitle">Dit is de eerste subtitel.</span>
                    <span slot="content">Dit is de eerste stap content.</span>
                </vl-step>
            </vl-steps>
        `);

        cy.get('vl-step').shadow().find('h3.vl-step__title').should('exist');
        cy.get('@warn').should('not.have.been.calledWithMatch', /heading-level/);
    });

    it('should support custom heading level', () => {
        cy.mount(html`
            <vl-steps>
                <vl-step heading-level="2">
                    <span slot="icon">1</span>
                    <span slot="title">Stap 1: eerste actie</span>
                    <span slot="subtitle">Dit is de eerste subtitel.</span>
                    <span slot="content">Dit is de eerste stap content.</span>
                </vl-step>
            </vl-steps>
        `);

        cy.get('vl-step').shadow().find('h2.vl-step__title').should('exist');
        cy.get('vl-step').shadow().find('h3.vl-step__title').should('not.exist');
    });

    it('should fall back to heading level h3 and warn for an invalid heading level', () => {
        cy.window().then((win) => cy.spy(win.console, 'warn').as('warn'));
        cy.mount(html`
            <vl-steps>
                <vl-step heading-level="7">
                    <span slot="icon">1</span>
                    <span slot="title">Stap 1: eerste actie</span>
                    <span slot="subtitle">Dit is de eerste subtitel.</span>
                    <span slot="content">Dit is de eerste stap content.</span>
                </vl-step>
            </vl-steps>
        `);

        cy.get('vl-step').shadow().find('.vl-step__title').should('have.length', 1);
        cy.get('vl-step').shadow().find('h3.vl-step__title').should('exist');

        cy.get('vl-step').invoke('attr', 'heading-level', '2');
        cy.get('vl-step').shadow().find('h2.vl-step__title').should('exist');

        cy.get('vl-step').invoke('attr', 'heading-level', 'h2');
        cy.get('vl-step').shadow().find('h3.vl-step__title').should('exist');
        cy.get('vl-step').shadow().find('h2.vl-step__title').should('not.exist');
        cy.get('@warn').should(
            'have.been.calledWithMatch',
            /^vl-step: de waarde "7" van het attribuut "heading-level"/,
        );
        cy.get('@warn').should(
            'have.been.calledWithMatch',
            /^vl-step: de waarde "h2" van het attribuut "heading-level"/,
        );
    });

    it('should not set an id on the title heading without heading-id', () => {
        cy.mount(html`
            <vl-steps>
                <vl-step>
                    <span slot="icon">1</span>
                    <span slot="title">Stap 1: eerste actie</span>
                    <span slot="content">Dit is de eerste stap content.</span>
                </vl-step>
            </vl-steps>
        `);

        cy.get('vl-step').shadow().find('h3.vl-step__title').should('not.have.attr', 'id');
    });

    it('should set heading-id as the id of the title heading', () => {
        cy.mount(html`
            <vl-steps>
                <vl-step heading-id="stap-1" heading-level="2">
                    <span slot="icon">1</span>
                    <span slot="title">Stap 1: eerste actie</span>
                    <span slot="content">Dit is de eerste stap content.</span>
                </vl-step>
            </vl-steps>
        `);

        cy.get('vl-step').shadow().find('h2.vl-step__title').should('have.attr', 'id', 'stap-1');

        cy.get('vl-step').invoke('attr', 'heading-id', 'stap-een');
        cy.get('vl-step').shadow().find('h2.vl-step__title').should('have.attr', 'id', 'stap-een');
    });

    it('should set heading-id as the id of the title heading of a toggleable step', () => {
        cy.mount(html`
            <vl-steps>
                <vl-step toggleable heading-id="stap-1">
                    <span slot="icon">1</span>
                    <span slot="title">Stap 1: eerste actie</span>
                    <span slot="content">Dit is de eerste stap content.</span>
                </vl-step>
            </vl-steps>
        `);

        cy.get('vl-step').shadow().find('h3#stap-1').should('exist');
        cy.get('vl-step').shadow().find('button h3').should('not.exist');
    });

    it('should support icon aria-label', () => {
        cy.mount(html`
            <vl-steps>
                <vl-step icon-aria-label="1 maart">
                    <span slot="icon">1</span>
                    <span slot="title">Stap 1: eerste actie</span>
                    <span slot="subtitle">Dit is de eerste subtitel.</span>
                    <span slot="content">Dit is de eerste stap content.</span>
                </vl-step>
            </vl-steps>
        `);

        cy.get('vl-step').shadow().find('.vl-step__icon').should('have.attr', 'aria-label', '1 maart');
    });

    it('should not have aria-label when icon-aria-label is not set', () => {
        cy.mount(html`
            <vl-steps>
                <vl-step>
                    <span slot="icon">1</span>
                    <span slot="title">Stap 1: eerste actie</span>
                    <span slot="subtitle">Dit is de eerste subtitel.</span>
                    <span slot="content">Dit is de eerste stap content.</span>
                </vl-step>
            </vl-steps>
        `);

        cy.get('vl-step').shadow().find('.vl-step__icon').should('not.have.attr', 'aria-label');
    });

    it('should support timeline-aria-label', () => {
        cy.mount(html`
            <vl-steps timeline>
                <vl-step timeline-aria-label="1 maart, 12 uur tot 14 uur">
                    <span slot="icon">31</span>
                    <span slot="sub-icon">maa</span>
                    <span slot="title">Stap 1: eerste actie</span>
                    <span slot="title-annotation">12u00 - 14u00</span>
                    <span slot="subtitle">Dit is de eerste subtitel.</span>
                    <span slot="content">Dit is de eerste stap content.</span>
                </vl-step>
            </vl-steps>
        `);

        cy.get('vl-step')
            .shadow()
            .find('.vl-step__icon')
            .should('have.attr', 'aria-label', '1 maart, 12 uur tot 14 uur');
    });

    it('should render sub-icon slot', () => {
        cy.mount(html`
            <vl-steps timeline>
                <vl-step>
                    <span slot="icon">31</span>
                    <span slot="sub-icon">maa</span>
                    <span slot="title">Stap 1: eerste actie</span>
                    <span slot="content">Dit is de eerste stap content.</span>
                </vl-step>
            </vl-steps>
        `);

        cy.get('vl-step')
            .shadow()
            .find('slot[name="sub-icon"]')
            .then(([slot]) => {
                const assigned = (slot as HTMLSlotElement).assignedNodes({ flatten: true });
                const text = assigned
                    .map((n) => n.textContent)
                    .join('')
                    .trim();
                expect(text).to.equal('maa');
            });
    });

    it('should render title-annotation slot', () => {
        cy.mount(html`
            <vl-steps timeline>
                <vl-step>
                    <span slot="icon">31</span>
                    <span slot="title">Stap 1: eerste actie</span>
                    <span slot="title-annotation">12u00 - 14u00</span>
                    <span slot="content">Dit is de eerste stap content.</span>
                </vl-step>
            </vl-steps>
        `);

        cy.get('vl-step')
            .shadow()
            .find('slot[name="title-annotation"]')
            .then(([slot]) => {
                const assigned = (slot as HTMLSlotElement).assignedNodes({ flatten: true });
                const text = assigned
                    .map((n) => n.textContent)
                    .join('')
                    .trim();
                expect(text).to.equal('12u00 - 14u00');
            });
    });

    it('should render duration steps', () => {
        cy.mount(html`
            <vl-steps timeline>
                <vl-step>
                    <span slot="icon">31</span>
                    <span slot="title">Stap 1: eerste actie</span>
                    <span slot="content">Dit is de eerste stap content.</span>
                    <vl-duration-step slot="duration">Lunch: 1 uur</vl-duration-step>
                    <vl-duration-step slot="duration">Vrije tijd: 2 uur</vl-duration-step>
                </vl-step>
            </vl-steps>
        `);

        cy.get('vl-duration-step')
            .eq(0)
            .shadow()
            .find('li.vl-duration-step')
            .find('slot')
            .then(([slot]) => {
                const assigned = (slot as HTMLSlotElement).assignedNodes({ flatten: true });
                const text = assigned
                    .map((n) => n.textContent)
                    .join('')
                    .trim();
                expect(text).to.equal('Lunch: 1 uur');
            });

        cy.get('vl-duration-step')
            .eq(1)
            .shadow()
            .find('li.vl-duration-step')
            .find('slot')
            .then(([slot]) => {
                const assigned = (slot as HTMLSlotElement).assignedNodes({ flatten: true });
                const text = assigned
                    .map((n) => n.textContent)
                    .join('')
                    .trim();
                expect(text).to.equal('Vrije tijd: 2 uur');
            });
    });

    it('should render a black dot by default, a black dot + aria-current when selected and a blue dot when interactive', () => {
        cy.mount(html`
            <vl-steps timeline>
                <vl-step>
                    <span slot="icon">31</span>
                    <span slot="title">Stap 1: eerste actie</span>
                    <span slot="content">Dit is de eerste stap content.</span>
                    <vl-duration-step slot="duration">Standaard toestand</vl-duration-step>
                    <vl-duration-step slot="duration" selected>Geselecteerde toestand</vl-duration-step>
                    <vl-duration-step slot="duration" interactive>Interactieve toestand</vl-duration-step>
                </vl-step>
            </vl-steps>
        `);

        cy.get('vl-duration-step').eq(0).should('not.have.attr', 'aria-current');
        cy.get('vl-duration-step').eq(1).should('have.attr', 'selected');
        cy.get('vl-duration-step').eq(1).should('have.attr', 'aria-current', 'true');
        cy.get('vl-duration-step').eq(2).should('not.have.attr', 'aria-current');

        // default = zwart (grey-1000)
        cy.get('vl-duration-step')
            .eq(0)
            .shadow()
            .find('li.vl-duration-step')
            .should('have.attr', 'part', 'duration-step')
            .then(([li]) => {
                expect(getComputedStyle(li, '::after').backgroundColor).to.equal('rgb(51, 51, 50)');
            });

        // selected = zwart (grey-1000)
        cy.get('vl-duration-step')
            .eq(1)
            .shadow()
            .find('li.vl-duration-step')
            .then(([li]) => {
                expect(getComputedStyle(li, '::after').backgroundColor).to.equal('rgb(51, 51, 50)');
            });

        // interactive = blauw (action)
        cy.get('vl-duration-step')
            .eq(2)
            .shadow()
            .find('li.vl-duration-step')
            .then(([li]) => {
                expect(getComputedStyle(li, '::after').backgroundColor).to.equal('rgb(0, 85, 204)');
            });
    });

    it('should keep the dot black when a step is both selected and interactive', () => {
        cy.mount(html`
            <vl-steps timeline>
                <vl-step>
                    <span slot="title">Stap 1: eerste actie</span>
                    <span slot="content">Dit is de eerste stap content.</span>
                    <vl-duration-step slot="duration" selected interactive>Huidige toestand</vl-duration-step>
                </vl-step>
            </vl-steps>
        `);

        cy.get('vl-duration-step')
            .shadow()
            .find('li.vl-duration-step')
            .then(([li]) => {
                expect(getComputedStyle(li, '::after').backgroundColor).to.equal('rgb(51, 51, 50)');
            });
    });

    it('should toggle aria-current when the selected property changes', () => {
        cy.mount(html`
            <vl-steps timeline>
                <vl-step>
                    <span slot="title">Stap 1: eerste actie</span>
                    <span slot="content">Dit is de eerste stap content.</span>
                    <vl-duration-step slot="duration">Toestand</vl-duration-step>
                </vl-step>
            </vl-steps>
        `);

        cy.get('vl-duration-step').should('not.have.attr', 'aria-current');
        cy.get('vl-duration-step').then(([el]) => {
            (el as VlDurationStepComponent).selected = true;
        });
        cy.get('vl-duration-step').should('have.attr', 'aria-current', 'true');
        cy.get('vl-duration-step').then(([el]) => {
            (el as VlDurationStepComponent).selected = false;
        });
        cy.get('vl-duration-step').should('not.have.attr', 'aria-current');
    });

    it('should toggle the dot colour when the interactive property changes', () => {
        cy.mount(html`
            <vl-steps timeline>
                <vl-step>
                    <span slot="title">Stap 1: eerste actie</span>
                    <span slot="content">Dit is de eerste stap content.</span>
                    <vl-duration-step slot="duration">Toestand</vl-duration-step>
                </vl-step>
            </vl-steps>
        `);

        cy.get('vl-duration-step')
            .shadow()
            .find('li.vl-duration-step')
            .then(([li]) => {
                expect(getComputedStyle(li, '::after').backgroundColor).to.equal('rgb(51, 51, 50)');
            });

        cy.get('vl-duration-step').then(([el]) => {
            (el as VlDurationStepComponent).interactive = true;
        });
        cy.get('vl-duration-step').should('have.attr', 'interactive');
        cy.get('vl-duration-step')
            .shadow()
            .find('li.vl-duration-step')
            .then(([li]) => {
                expect(getComputedStyle(li, '::after').backgroundColor).to.equal('rgb(0, 85, 204)');
            });

        cy.get('vl-duration-step').then(([el]) => {
            (el as VlDurationStepComponent).interactive = false;
        });
        cy.get('vl-duration-step').should('not.have.attr', 'interactive');
        cy.get('vl-duration-step')
            .shadow()
            .find('li.vl-duration-step')
            .then(([li]) => {
                expect(getComputedStyle(li, '::after').backgroundColor).to.equal('rgb(51, 51, 50)');
            });
    });

    it('should let a consumer restyle the stip through the exposed part', () => {
        cy.mount(html`
            <style>
                vl-duration-step[interactive]::part(duration-step)::after {
                    background-color: rgb(255, 0, 0);
                }
            </style>
            <vl-steps timeline>
                <vl-step>
                    <span slot="title">Stap 1: eerste actie</span>
                    <span slot="content">Dit is de eerste stap content.</span>
                    <vl-duration-step slot="duration" interactive>Interactieve toestand</vl-duration-step>
                </vl-step>
            </vl-steps>
        `);

        cy.get('vl-duration-step')
            .shadow()
            .find('li.vl-duration-step')
            .then(([li]) => {
                expect(getComputedStyle(li, '::after').backgroundColor).to.equal('rgb(255, 0, 0)');
            });
    });

    it('should have disabled state', () => {
        cy.mount(html`
            <vl-steps>
                <vl-step type="disabled">
                    <span slot="icon">3</span>
                    <span slot="title">Disabled stap</span>
                    <span slot="content">Deze stap is uitgeschakeld.</span>
                </vl-step>
            </vl-steps>
        `);

        cy.get('vl-step').should('have.attr', 'type', 'disabled');
    });

    it('should be open by default when default-open is set', () => {
        cy.mount(html`
            <vl-steps>
                <vl-step toggleable default-open>
                    <span slot="icon">1</span>
                    <span slot="title">Toggleable stap</span>
                    <span slot="content">Deze stap is standaard geopend.</span>
                </vl-step>
            </vl-steps>
        `);

        cy.get('vl-step').shadow().find('li').should('have.class', 'js-vl-accordion--open');
    });
});

describe('cypress-component - block components - vl-step - vindbaar via zoeken in de pagina', () => {
    const toggleableStepHtml = html`
        <vl-steps>
            <vl-step toggleable>
                <span slot="icon">1</span>
                <span slot="title">Toggleable stap</span>
                <span slot="content" id="doel">Deze inhoud is ingeklapt.</span>
            </vl-step>
        </vl-steps>
    `;

    const shouldHaveContentHidden = (value: string | null) => {
        cy.get('vl-step')
            .shadow()
            .find('.vl-step__content-wrapper')
            .should(($wrapper) => expect($wrapper[0].getAttribute('hidden')).to.equal(value));
    };

    it('should be accessible when closed and when opened', () => {
        cy.mount(toggleableStepHtml);
        cy.injectAxe();
        cy.checkA11y('vl-step');

        cy.get('vl-step').shadow().find('button.vl-step__toggle').click();
        cy.get('vl-step').shadow().find('button.vl-step__toggle').should('have.attr', 'aria-expanded', 'true');
        cy.checkA11y('vl-step');
    });

    it('should hide closed content with hidden="until-found"', () => {
        cy.mount(toggleableStepHtml);
        shouldHaveContentHidden('until-found');
        cy.get('#doel').should(($content) => expect($content[0].checkVisibility()).to.be.false);
    });

    it('should open when the browser reveals the content', () => {
        cy.mount(toggleableStepHtml);
        cy.createStubForEvent('vl-step', 'vl-on-toggle');
        cy.get('vl-step')
            .shadow()
            .find('.vl-step__content-wrapper')
            .then(($wrapper) => $wrapper[0].dispatchEvent(new Event('beforematch')));
        cy.get('vl-step').shadow().find('li').should('have.class', 'js-vl-accordion--open');
        shouldHaveContentHidden(null);
        cy.get('#doel').should(($content) => expect($content[0].checkVisibility()).to.be.true);
        cy.get('@vl-on-toggle').should('have.been.calledOnce');
    });

    it('should not hide the content of a step that is not toggleable', () => {
        cy.mount(html`
            <vl-steps>
                <vl-step>
                    <span slot="icon">1</span>
                    <span slot="title">Stap</span>
                    <span slot="content">Altijd zichtbaar.</span>
                </vl-step>
            </vl-steps>
        `);
        shouldHaveContentHidden(null);
    });
});

const realPress = (key: 'Enter' | ' ') => {
    const code = key === 'Enter' ? 'Enter' : 'Space';
    const keyCode = key === 'Enter' ? 13 : 32;
    (['keyDown', 'keyUp'] as const).forEach((type) => {
        cy.then(() =>
            Cypress.automation('remote:debugger:protocol', {
                command: 'Input.dispatchKeyEvent',
                params: { type, key, code, windowsVirtualKeyCode: keyCode, text: key === 'Enter' ? '\r' : ' ' },
            }),
        );
    });
};

describe('cypress-component - block components - vl-step - toggleable', () => {
    const mountToggleableStep = () =>
        cy.mount(html`
            <vl-steps>
                <vl-step toggleable>
                    <span slot="icon">1</span>
                    <span slot="title" id="titel">Toggleable stap</span>
                    <span slot="content">Inhoud</span>
                </vl-step>
            </vl-steps>
        `);
    const header = () => cy.get('vl-step').shadow().find('button.vl-step__toggle');

    it('should toggle on click and fire vl-on-toggle with the open state', () => {
        mountToggleableStep();
        const toggle = cy.stub().as('toggle');
        cy.get('vl-step').then(($step) =>
            $step[0].addEventListener('vl-on-toggle', (event) => toggle((event as CustomEvent).detail)),
        );

        header().click();
        cy.get('@toggle').should('have.been.calledOnceWith', { open: true });
        header().should('have.attr', 'aria-expanded', 'true').and('have.attr', 'aria-controls', 'content');

        header().click();
        cy.get('@toggle').should('have.been.calledTwice').and('have.been.calledWith', { open: false });
        header().should('have.attr', 'aria-expanded', 'false');
    });

    it('should toggle when the title row is clicked', () => {
        mountToggleableStep();

        // De knop ligt als stretched button over de volledige header-box, dus de titel zelf is niet de klikdoelwit
        cy.get('vl-step').shadow().find('.vl-step__header').click();
        cy.get('vl-step').shadow().find('li').should('have.class', 'js-vl-accordion--open');
    });

    it('should toggle with Enter and Space', () => {
        mountToggleableStep();

        header().focus();
        realPress('Enter');
        header().should('have.attr', 'aria-expanded', 'true');
        realPress(' ');
        header().should('have.attr', 'aria-expanded', 'false');
    });

    it('should reach the toggle with Tab and toggle it with Enter', () => {
        mountToggleableStep();

        cy.press(Cypress.Keyboard.Keys.TAB);
        cy.get('vl-step').shadow().find('button.vl-step__toggle').should('have.focus');
        realPress('Enter');
        header().should('have.attr', 'aria-expanded', 'true');
        cy.get('vl-step').shadow().find('li').should('have.class', 'js-vl-accordion--open');
    });

    it('should name the toggle after the title and describe it with the subtitle', () => {
        cy.mount(html`
            <vl-steps>
                <vl-step toggleable>
                    <span slot="icon">1</span>
                    <span slot="title">Toggleable stap</span>
                    <span slot="subtitle">Ondertitel</span>
                    <span slot="content">Inhoud</span>
                </vl-step>
            </vl-steps>
        `);

        cy.get('vl-step')
            .shadow()
            .find('button.vl-step__toggle')
            .should('have.attr', 'aria-labelledby', 'vl-step-title')
            .and('have.attr', 'aria-describedby', 'vl-step-subtitle');
        cy.get('vl-step').then(($step) => {
            const shadowRoot = $step[0].shadowRoot!;
            const title = shadowRoot.getElementById('vl-step-title');
            const subtitle = shadowRoot.getElementById('vl-step-subtitle');
            expect(Boolean(title?.closest('.vl-step__title')), 'de naam komt uit de kop').to.equal(true);
            expect(subtitle).to.have.class('vl-step__subtitle');
            const titleSlot = title!.querySelector('slot') as HTMLSlotElement;
            expect(titleSlot.assignedNodes()[0].textContent).to.equal('Toggleable stap');
        });
    });

    it('should describe the toggle with a subtitle that is added after the first render', () => {
        mountToggleableStep();

        cy.get('vl-step').then(($step) => {
            const subtitle = document.createElement('span');
            subtitle.slot = 'subtitle';
            subtitle.textContent = 'Later toegevoegd';
            $step[0].append(subtitle);
        });

        header().should('have.attr', 'aria-describedby', 'vl-step-subtitle');
        cy.get('vl-step').then(($step) => {
            const subtitleSlot = $step[0].shadowRoot!.querySelector('#vl-step-subtitle slot') as HTMLSlotElement;
            expect(subtitleSlot.assignedNodes()[0].textContent).to.equal('Later toegevoegd');
        });
    });

    it('should pass the open state to the contentRenderer', () => {
        mountToggleableStep();
        const renderer = cy
            .stub()
            .as('renderer')
            .returns(html`<span>gerenderd</span>`);
        cy.get('vl-step').then(($step) => {
            ($step[0] as unknown as { contentRenderer: unknown }).contentRenderer = renderer;
            return ($step[0] as unknown as { updateComplete: Promise<unknown> }).updateComplete;
        });

        header().click();
        cy.get('@renderer').should('have.been.calledWith', true);
        header().click();
        cy.get('@renderer').should('have.been.calledWith', false);
    });

    it('should not fire vl-on-toggle when toggleable is set after the first render', () => {
        cy.mount(html`
            <vl-steps>
                <vl-step>
                    <span slot="icon">1</span>
                    <span slot="title">Stap</span>
                    <span slot="content">Inhoud</span>
                </vl-step>
            </vl-steps>
        `);
        const toggle = cy.stub().as('toggle');
        cy.get('vl-step').shadow().find('li').should('exist');
        cy.get('vl-step').then(($step) => {
            $step[0].addEventListener('vl-on-toggle', toggle);
            $step[0].setAttribute('toggleable', '');
            return ($step[0] as unknown as { updateComplete: Promise<unknown> }).updateComplete;
        });

        cy.get('vl-step').shadow().find('li').should('have.class', 'vl-step--accordion');
        cy.get('vl-step').shadow().find('li').should('not.have.class', 'js-vl-accordion--open');
        cy.get('@toggle').should('not.have.been.called');
    });
});
