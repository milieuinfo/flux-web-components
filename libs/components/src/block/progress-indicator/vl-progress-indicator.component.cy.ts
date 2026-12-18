import { registerWebComponents } from '@domg-wc/common';
import { html } from 'lit';
import { VlTooltipComponent } from '../tooltip';
import { VlProgressIndicatorComponent } from './vl-progress-indicator.component';

registerWebComponents([VlProgressIndicatorComponent, VlTooltipComponent]);

type MountDefaultProps = {
    activeStep: number;
    focusOnChange: boolean;
    numeric?: boolean;
    steps: string[];
    showLabels: boolean;
    staticSteps?: boolean;
    onClickStep: (event: CustomEvent) => void;
};

const props: MountDefaultProps = {
    activeStep: 1,
    focusOnChange: false,
    numeric: false,
    steps: [],
    showLabels: false,
    staticSteps: false,
    onClickStep: (event) => {
        console.log(event);
    },
};

const mountDefault = (props: MountDefaultProps) =>
    cy.mount(html` <vl-progress-indicator
        active-step=${props.activeStep}
        ?show-labels=${props.showLabels}
        ?focus-on-change=${props.focusOnChange}
        ?numeric=${props.numeric}
        ?static-steps=${props.staticSteps}
        .steps=${props.steps}
        @vl-click-step=${(event: CustomEvent) => props.onClickStep(event.detail)}
    >
    </vl-progress-indicator>`);

const VlProgressIndicatorTestUtils = {
    changeActiveStep: function changeActiveStep(stepNumber: number) {
        cy.get('vl-progress-indicator').invoke('attr', 'active-step', stepNumber);
    },

    verifyActiveStepChange: function verifyActiveStepChange(stepNumber: number) {
        this.changeActiveStep(stepNumber);

        cy.get('vl-progress-indicator')
            .shadow()
            .find('.vl-progress-indicator__segment')
            .eq(stepNumber - 1)
            .should('have.class', 'vl-progress-indicator__segment--active');
    },
    shouldHaveVisibleTooltipForStep: function shouldHaveVisibleTooltipForStep(stepNumber: number) {
        cy.get('vl-progress-indicator')
            .shadow()
            .find('.vl-progress-indicator__segment')
            .eq(stepNumber - 1)
            .find('button.vl-progress-indicator__step')
            .click();
        cy.get('vl-progress-indicator')
            .shadow()
            .find(`vl-tooltip[for="step-${stepNumber}"]`)
            .should('have.attr', 'open');
    },
    shouldHaveAriaCurrentOnlyOnStep: function shouldHaveAriaCurrentOnlyOnStep(stepNumber: number) {
        cy.get('vl-progress-indicator')
            .shadow()
            .find('[aria-current]')
            .should('have.length', 1)
            .and('have.class', 'vl-progress-indicator__step')
            .and('have.attr', 'id', `step-${stepNumber}`)
            .and('have.attr', 'aria-current', 'step');
    },
};

describe('cypress-component - block components - vl-progress-indicator - default', () => {
    const steps = ['Step 1', 'Step 2', 'Step 3'];

    beforeEach(() => {
        mountDefault({ ...props, steps: steps });
    });

    it('should mount', () => {
        cy.get('vl-progress-indicator').shadow();
    });

    it('should be accessible', () => {
        cy.injectAxe();
        cy.checkA11y('vl-progress-indicator');
    });

    it('should render steps correctly', () => {
        cy.get('vl-progress-indicator')
            .shadow()
            .find('.vl-progress-indicator__segment')
            .should('have.length', steps.length);

        steps.forEach((step, index) => {
            cy.get('vl-progress-indicator')
                .shadow()
                .find(`.vl-progress-indicator__segment:nth-child(${index + 1}) `)
                .find('vl-tooltip')
                .contains(step);
        });
    });
});

describe('cypress-component - block components - vl-progress-indicator - properties default ', () => {
    it('should have default values for properties', () => {
        mountDefault(props);

        cy.get('vl-progress-indicator').should('have.attr', 'active-step', props.activeStep);
        cy.get('vl-progress-indicator').should('not.have.attr', 'focus-on-change', props.focusOnChange);
        cy.get('vl-progress-indicator').should('not.have.attr', 'numeric');
        cy.get('vl-progress-indicator').should('not.have.attr', 'show-labels');
    });
});

describe('cypress-component - block components - vl-progress-indicator - properties reflect', () => {
    const steps = ['Step 1', 'Step 2', 'Step 3'];

    it('should have active step class on the correct step when <activeStep> property is set', () => {
        const activeStep = 2;

        mountDefault({ ...props, steps, activeStep });

        cy.get('vl-progress-indicator')
            .shadow()
            .find(`.vl-progress-indicator__segment:nth-child(${activeStep})`)
            .should('have.class', 'vl-progress-indicator__segment--active');
    });

    it('should add the <.vl-progress-indicator--numeric> class when <numeric> property is true', () => {
        mountDefault({ ...props, steps, numeric: true });
        cy.get('vl-progress-indicator').shadow().find('.vl-progress-indicator--numeric').should('exist');
    });

    it('should set the steps when the <steps> property is passed', () => {
        mountDefault({ ...props, steps });
        cy.get('vl-progress-indicator')
            .shadow()
            .find('.vl-progress-indicator__segment')
            .should('have.length', steps.length);
    });

    it('should always show the labels when <showLabels> property is true', () => {
        mountDefault({ ...props, steps, showLabels: true });

        cy.get('vl-progress-indicator')
            .shadow()
            .find('.vl-progress-indicator__label')
            .should('have.length', steps.length);
    });

    it('should dynamically update the active step', () => {
        mountDefault({ ...props, steps });

        VlProgressIndicatorTestUtils.verifyActiveStepChange(1);
        VlProgressIndicatorTestUtils.verifyActiveStepChange(2);
        VlProgressIndicatorTestUtils.verifyActiveStepChange(3);
    });

    it('should have visible tooltip for active step', () => {
        mountDefault({ ...props, steps, focusOnChange: true });

        VlProgressIndicatorTestUtils.shouldHaveVisibleTooltipForStep(1);

        VlProgressIndicatorTestUtils.changeActiveStep(2);
        VlProgressIndicatorTestUtils.shouldHaveVisibleTooltipForStep(2);

        VlProgressIndicatorTestUtils.changeActiveStep(3);
        VlProgressIndicatorTestUtils.shouldHaveVisibleTooltipForStep(3);
    });

    it('should emit vl-click-step event when a step is clicked', () => {
        mountDefault({ ...props, steps });

        cy.createStubForEvent('vl-progress-indicator', 'vl-click-step');

        cy.get('vl-progress-indicator').shadow().find('.vl-progress-indicator__segment:nth-child(1) button').click();

        cy.get('@vl-click-step').should('have.been.calledWithMatch', { detail: { step: steps[0], number: 1 } });
    });
});

describe('cypress-component - block components - vl-progress-indicator - aria-current', () => {
    const steps = ['Step 1', 'Step 2', 'Step 3'];

    it('should set aria-current="step" only on the button of the active step', () => {
        mountDefault({ ...props, steps, activeStep: 2 });

        cy.get('vl-progress-indicator').shadow().find('button.vl-progress-indicator__step').should('have.length', 3);
        VlProgressIndicatorTestUtils.shouldHaveAriaCurrentOnlyOnStep(2);
    });

    it('should move aria-current to the new active step when <activeStep> changes', () => {
        mountDefault({ ...props, steps });
        VlProgressIndicatorTestUtils.shouldHaveAriaCurrentOnlyOnStep(1);

        VlProgressIndicatorTestUtils.changeActiveStep(3);
        VlProgressIndicatorTestUtils.shouldHaveAriaCurrentOnlyOnStep(3);

        VlProgressIndicatorTestUtils.changeActiveStep(2);
        VlProgressIndicatorTestUtils.shouldHaveAriaCurrentOnlyOnStep(2);
    });

    it('should set and move aria-current on the active step when <staticSteps> property is true', () => {
        mountDefault({ ...props, steps, activeStep: 2, staticSteps: true });

        cy.get('vl-progress-indicator').shadow().find('div.vl-progress-indicator__step').should('have.length', 3);
        VlProgressIndicatorTestUtils.shouldHaveAriaCurrentOnlyOnStep(2);

        VlProgressIndicatorTestUtils.changeActiveStep(3);
        VlProgressIndicatorTestUtils.shouldHaveAriaCurrentOnlyOnStep(3);
    });
});

describe('cypress-component - block components - vl-progress-indicator - labels binnen de container', () => {
    const steps = ['Type onderdeel', 'Gegevens', 'Verbindingen'];

    const mountInContainer = (display: string) =>
        cy.mount(
            html` <div id="container" style="display: ${display}; width: 600px;">
                <vl-progress-indicator active-step="1" show-labels .steps=${steps}></vl-progress-indicator>
            </div>`
        );

    const waitForFirstRender = () =>
        cy.get('vl-progress-indicator').then(($host) =>
            cy.wrap(($host[0] as VlProgressIndicatorComponent).updateComplete)
        );

    const shouldHaveLastLabelWithinContainer = () => {
        cy.get('vl-progress-indicator')
            .shadow()
            .find('.vl-progress-indicator__segment:last-child .vl-progress-indicator__label')
            .should(($label) => {
                const containerRight = Cypress.$('#container')[0].getBoundingClientRect().right;

                expect($label[0].getBoundingClientRect().right).to.be.closeTo(containerRight, 1);
            });
    };

    it('should keep the last label within the container when rendered in a visible container', () => {
        mountInContainer('block');
        waitForFirstRender();

        shouldHaveLastLabelWithinContainer();
    });

    it('should keep the last label within the container when the container becomes visible after rendering', () => {
        mountInContainer('none');
        waitForFirstRender();

        cy.get('#container').invoke('css', 'display', 'block');

        shouldHaveLastLabelWithinContainer();
    });
});

describe('cypress-component - block components - vl-progress-indicator - track achter een ondoorzichtige voorouder', () => {
    const steps = ['Type onderdeel', 'Gegevens', 'Verbindingen'];

    it('should render the track inside its own stacking context', () => {
        cy.mount(
            html` <div style="isolation: isolate;">
                <div style="background: #ffffff;">
                    <vl-progress-indicator active-step="1" show-labels .steps=${steps}></vl-progress-indicator>
                </div>
            </div>`
        );

        cy.get('vl-progress-indicator')
            .shadow()
            .find('.vl-progress-indicator__segment')
            .first()
            .should(($segment) => {
                const segment = $segment[0];

                expect(getComputedStyle(segment, '::before').zIndex).to.equal('-1');
                expect(getComputedStyle(segment).isolation).to.equal('isolate');
            });
    });
});
