import { registerWebComponents } from '@domg-wc/common';
import { html } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { VlProgressBarComponent } from './vl-progress-bar.component';

registerWebComponents([VlProgressBarComponent]);

// Cypress kan de accessible name niet opvragen; via het Chrome DevTools Protocol (enkel Chromium) krijg je de naam
// en de beschrijving zoals de browser die berekent, inclusief een verwijzing over de shadow DOM-grens heen.
const axNodeOfProgressBar = () => {
    const runnerWindow = window.top as Window & { vlProgressBarAxTarget?: Element };

    return cy
        .get('vl-progress-bar')
        .shadow()
        .find('.vl-progress-bar')
        .then(($element) => {
            runnerWindow.vlProgressBarAxTarget = $element[0];
        })
        .then(() =>
            Cypress.automation('remote:debugger:protocol', {
                command: 'Runtime.evaluate',
                params: { expression: 'window.vlProgressBarAxTarget' },
            })
        )
        .then(({ result }) => {
            delete runnerWindow.vlProgressBarAxTarget;
            return Cypress.automation('remote:debugger:protocol', {
                command: 'Accessibility.getPartialAXTree',
                params: { objectId: result.objectId, fetchRelatives: false },
            });
        })
        .its('nodes.0');
};

const shouldHaveAccessibleName = (expectedName: string) =>
    axNodeOfProgressBar().its('name.value').should('equal', expectedName);

const shouldHaveAccessibleDescription = (expectedDescription: string) =>
    axNodeOfProgressBar().its('description.value').should('equal', expectedDescription);

const mountDefault = ({
    value,
    indeterminate,
    label,
    labelledby,
    statusText,
    error,
    success,
}: {
    value?: number;
    indeterminate?: boolean;
    label?: string;
    labelledby?: string;
    statusText?: string;
    error?: boolean;
    success?: boolean;
} = {}) => {
    return cy.mount(html`
        ${labelledby ? html`<span id=${labelledby}>Progress bar label</span>` : ''}
        <vl-progress-bar
            value=${ifDefined(indeterminate ? undefined : value || 0)}
            ?indeterminate=${indeterminate}
            label=${ifDefined(label)}
            labelledby=${ifDefined(labelledby)}
            status-text=${ifDefined(statusText)}
            ?error=${error}
            ?success=${success}
        ></vl-progress-bar>
    `);
};

describe('cypress-component - block components - vl-progress-bar', () => {
    beforeEach(() => {
        cy.spy(console, 'warn').as('consoleWarn');
    });

    it('should mount', () => {
        mountDefault();

        cy.get('vl-progress-bar').shadow().find('.vl-progress-bar');
    });

    it('should be accessible', () => {
        mountDefault();

        cy.injectAxe();
        cy.checkA11y('vl-progress-bar');
    });

    it('should be accessible with an announced outcome', () => {
        mountDefault({ label: 'Bestanden uploaden', error: true, value: 50 });

        cy.injectAxe();
        cy.checkA11y('vl-progress-bar');
    });

    it('should reflect value correctly', () => {
        const value = 65;
        mountDefault({ value });

        cy.get('vl-progress-bar')
            .shadow()
            .find('.vl-progress-bar')
            .should('have.attr', 'aria-valuenow', String(value));
    });

    it('should set correct ARIA attributes for a determinate progress bar', () => {
        const value = 50;
        mountDefault({ value });

        cy.get('vl-progress-bar')
            .shadow()
            .find('.vl-progress-bar')
            .should('have.attr', 'role', 'progressbar')
            .should('have.attr', 'aria-valuenow', String(value));
    });

    it('should set aria-label', () => {
        const label = 'Bestanden uploaden';
        mountDefault({ label });

        cy.get('vl-progress-bar').shadow().find('.vl-progress-bar').should('have.attr', 'aria-label', label);
    });

    it('should use the text of the element referenced by labelledby as accessible name', () => {
        mountDefault({ labelledby: 'progress-label' });

        shouldHaveAccessibleName('Progress bar label');
    });

    it('should copy the text of the element referenced by labelledby to aria-label', () => {
        mountDefault({ labelledby: 'progress-label' });

        cy.get('vl-progress-bar')
            .shadow()
            .find('.vl-progress-bar')
            .should('have.attr', 'aria-label', 'Progress bar label');
    });

    it('should fall back to "Voortgang" when labelledby references an unknown element', () => {
        cy.mount(html`<vl-progress-bar value="20" labelledby="bestaat-niet"></vl-progress-bar>`);

        shouldHaveAccessibleName('Voortgang');
    });

    it('should warn when no accessible name is provided', () => {
        mountDefault({});

        cy.get('@consoleWarn').should('have.been.called');
    });

    it('should display correctly in indeterminate state', () => {
        mountDefault({ indeterminate: true });

        cy.get('vl-progress-bar')
            .shadow()
            .find('.vl-progress-bar')
            .should('not.have.attr', 'aria-valuenow');
    });

    it('should not have aria-valuenow when indeterminate', () => {
        mountDefault({ indeterminate: true, value: 50 });

        cy.get('vl-progress-bar').shadow().find('.vl-progress-bar').should('not.have.attr', 'aria-valuenow');
    });

    it('should have correct width for the progress indicator', () => {
        const value = 75;
        mountDefault({ value });

        cy.get('vl-progress-bar').shadow().find('.vl-progress-bar').then(([progressBar]) => {
            const trackWidth = progressBar.querySelector('.vl-progress-bar__track')?.getBoundingClientRect().width;
            const progressWidth = progressBar.querySelector('.vl-progress-bar__progress')?.getBoundingClientRect().width;

            if (trackWidth && progressWidth) {
                expect(trackWidth / 100 * value).to.equal(progressWidth)
                return;
            }

            throw new Error('trackWidth or progressWidth is undefined')

        });
    });

    it('should add the error class when error attribute is set', () => {
        mountDefault({ error: true, value: 50 });
        cy.get('vl-progress-bar').shadow().find('.vl-progress-bar').should('have.class', 'vl-progress-bar--error');
    });

    it('should add the success class when success attribute is set', () => {
        mountDefault({ success: true, value: 100 });
        cy.get('vl-progress-bar').shadow().find('.vl-progress-bar').should('have.class', 'vl-progress-bar--success');
    });
});

describe('cypress-component - block components - vl-progress-bar - status', () => {
    it('should announce "Voltooid" when the progress succeeded', () => {
        mountDefault({ label: 'Bestanden uploaden', success: true, value: 100 });

        cy.get('vl-progress-bar').shadow().find('[role="status"]').should('have.text', 'Voltooid');
    });

    it('should announce the outcome of a status change after the first render', () => {
        mountDefault({ label: 'Bestanden uploaden', value: 50 });

        cy.get('vl-progress-bar').invoke('attr', 'error', '');

        cy.get('vl-progress-bar').shadow().find('[role="status"]').should('have.text', 'Mislukt');
    });

    it('should use status-text instead of the standard outcome text', () => {
        mountDefault({ label: 'Bestanden uploaden', error: true, statusText: 'Upload mislukt', value: 50 });

        cy.get('vl-progress-bar').shadow().find('[role="status"]').should('have.text', 'Upload mislukt');
    });

    it('should describe the progress bar with the outcome', () => {
        mountDefault({ label: 'Bestanden uploaden', error: true, value: 50 });

        shouldHaveAccessibleDescription('Mislukt');
    });
});
