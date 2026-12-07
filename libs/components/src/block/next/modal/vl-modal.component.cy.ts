import { registerWebComponents } from '@domg-wc/common';
import { html, TemplateResult } from 'lit';
import { VlButtonComponent } from '../../../atom/button';
import { VlIconComponent } from '../../../atom/icon';
import { VlLinkComponent } from '../../../atom/link';
import { VlDatepickerComponent } from '../../../form/datepicker';
import { VlInputFieldComponent } from '../../../form/input-field';
import { VlModalComponent } from './vl-modal.component';

registerWebComponents([
    VlModalComponent,
    VlButtonComponent,
    VlIconComponent,
    VlLinkComponent,
    VlDatepickerComponent,
    VlInputFieldComponent,
]);

const renderOpenButton = () => html`<vl-button modal-open="modal-vt" data-cy="button-modal-toggle"> Open </vl-button>`;

const renderModal = ({
    title = 'Modal',
    open = false,
    closable = false,
    notAutoClosable = false,
    notCancellable = false,
    allowOverflow = false,
    content = html`<p>Modal content</p>
        <p>Lorem ipsum dolor sit amet.</p>`,
    button = html`<vl-button>button</vl-button>`,
    size = 'default',
    position = 'center',
}: {
    title?: string;
    open?: boolean;
    closable?: boolean;
    notAutoClosable?: boolean;
    notCancellable?: boolean;
    allowOverflow?: boolean;
    content?: TemplateResult;
    button?: TemplateResult;
    size?: 'default' | 'medium' | 'large' | 'full-screen';
    position?: 'center' | 'left' | 'right';
}) => html`<vl-modal-next
    id="modal-vt"
    title-label=${title}
    ?open=${open}
    ?closable=${closable}
    ?not-cancellable=${notCancellable}
    ?not-auto-closable=${notAutoClosable}
    ?allow-overflow=${allowOverflow}
    data-cy="modal"
    size="${size}"
    position="${position}"
>
    <span slot="content"> ${content} </span>
    <span slot="button">${button}</span>
</vl-modal-next>`;

const otherActionButton = html` <vl-link button-as-link class="custom-action-button">
    <vl-icon right-margin="" modal-close=""></vl-icon>
    Andere actie
</vl-link>`;

const openModal = () => {
    cy.getDataCy('button-modal-toggle').click();
};

const getDialog = () => {
    return cy.getDataCy('modal').shadow().find('.vl-modal-dialog');
};

const isDialogHidden = () => {
    getDialog().should('have.attr', 'aria-hidden', 'true').and('not.have.attr', 'open');
};

const isDialogVisible = () => {
    getDialog().should('have.attr', 'aria-hidden', 'false').and('have.attr', 'open');
};

const checkDialogClass = (className: string) => {
    getDialog().should('have.class', className);
};

const getCancelButton = () => {
    return cy.getDataCy('modal').shadow().find('#modal-toggle-cancellable');
};

const closeWithCancelButton = () => {
    getCancelButton().click();
};

const closeWithCloseButton = () => {
    cy.getDataCy('modal').shadow().find('#close').click();
};

const clickActionButton = () => {
    cy.getDataCy('modal').find('vl-button').click();
};

const clickCustomActionButton = () => {
    cy.getDataCy('modal').find('.custom-action-button').click();
};

const clickBackdrop = () => {
    getDialog().trigger('pointerdown', { clientX: 1, clientY: 1, force: true });
    getDialog().trigger('click', { clientX: 1, clientY: 1, force: true });
};

const waitForPendingEvents = () => {
    cy.window().then(
        (win) => new Cypress.Promise<void>((resolve) => win.requestAnimationFrame(() => win.setTimeout(resolve)))
    );
};

const pressEnter = () => {
    (['keyDown', 'keyUp'] as const).forEach((type) => {
        cy.then(() =>
            Cypress.automation('remote:debugger:protocol', {
                command: 'Input.dispatchKeyEvent',
                params: {
                    type,
                    key: 'Enter',
                    code: 'Enter',
                    windowsVirtualKeyCode: 13,
                    text: type === 'keyDown' ? '\r' : undefined,
                },
            })
        );
    });
};

const blurActiveElement = () => {
    cy.document().then((doc) => {
        let active = doc.activeElement;
        while (active?.shadowRoot?.activeElement) {
            active = active.shadowRoot.activeElement;
        }
        (active as HTMLElement | null)?.blur();
        expect(doc.activeElement).to.equal(doc.body);
    });
};

const pressEscapeTwiceWithoutPause = () => {
    cy.then(async () => {
        for (let i = 0; i < 2; i++) {
            for (const type of ['keyDown', 'keyUp'] as const) {
                await Cypress.automation('remote:debugger:protocol', {
                    command: 'Input.dispatchKeyEvent',
                    params: { type, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 },
                });
            }
        }
    });
};

const pressEscape = () => {
    (['keyDown', 'keyUp'] as const).forEach((type) => {
        cy.then(() =>
            Cypress.automation('remote:debugger:protocol', {
                command: 'Input.dispatchKeyEvent',
                params: { type, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 },
            })
        );
    });
};

describe('cypress-component - block components - vl-modal-next', () => {
    it('should mount', () => {
        cy.mount(renderModal({ open: true }));
        cy.injectAxe();

        cy.get('vl-modal-next').shadow().find('dialog.vl-modal-dialog');
    });

    it('should be accessible', () => {
        cy.mount(renderModal({ open: true }));
        cy.injectAxe();

        cy.get('vl-modal-next');
        cy.checkA11y('vl-modal-next');
    });

    it('should be able to open by default', () => {
        cy.mount(renderModal({ open: true }));
        cy.injectAxe();

        isDialogVisible();
    });

    it('should render the cancel action as a secondary button without an icon', () => {
        cy.mount(renderModal({ open: true }));
        cy.injectAxe();

        getCancelButton().should('match', 'vl-button[secondary][modal-close]').and('have.text', 'Annuleren');
        getCancelButton().shadow().find('button').should('have.class', 'secondary');
        getCancelButton().shadow().find('.vl-icon').should('not.exist');
        cy.checkA11y('vl-modal-next');
    });

    it('should be able to close the modal by using the cancel button', () => {
        cy.mount(html`${renderOpenButton()} ${renderModal({})}`);
        cy.injectAxe();

        isDialogHidden();
        openModal();
        cy.checkA11y('vl-modal-next');

        isDialogVisible();
        closeWithCancelButton();
        isDialogHidden();
        cy.checkA11y('vl-modal-next');
    });

    it('should be able to close the modal by using the close button', () => {
        // Test met desktop viewport omdat de close button verborgen wordt op mobiel
        cy.viewport(1024, 768);
        cy.mount(html`${renderOpenButton()} ${renderModal({ closable: true })}`);
        cy.injectAxe();

        isDialogHidden();
        openModal();
        cy.checkA11y('vl-modal-next');

        isDialogVisible();
        closeWithCloseButton();
        isDialogHidden();
        cy.checkA11y('vl-modal-next');
    });

    it('should close a closable modal by pressing escape', () => {
        cy.mount(html`${renderOpenButton()} ${renderModal({ closable: true })}`);
        cy.injectAxe();

        isDialogHidden();
        openModal();
        cy.checkA11y('vl-modal-next');

        isDialogVisible();
        pressEscape();
        isDialogHidden();
        cy.checkA11y('vl-modal-next');
    });

    it('should not close a non-closable modal by pressing escape', () => {
        cy.mount(html`${renderOpenButton()} ${renderModal({})}`);

        openModal();
        isDialogVisible();
        pressEscape();
        isDialogVisible();
    });

    it('should not close a non-closable modal by pressing escape when the focus is outside the dialog', () => {
        cy.mount(html`<button modal-open="modal-vt" data-cy="native-trigger">Open</button> ${renderModal({})}`);

        cy.getDataCy('native-trigger').focus();
        pressEnter();
        isDialogVisible();
        blurActiveElement();
        pressEscape();
        isDialogVisible();
    });

    it('should close a closable modal by pressing escape when the focus is outside the dialog', () => {
        cy.mount(html`<button modal-open="modal-vt" data-cy="native-trigger">Open</button>
            ${renderModal({ closable: true })}`);

        cy.getDataCy('native-trigger').focus();
        pressEnter();
        isDialogVisible();
        blurActiveElement();
        pressEscape();
        isDialogHidden();
    });

    it('should be able to render a medium sized modal', () => {
        cy.viewport(1024, 768);
        cy.mount(html`${renderOpenButton()} ${renderModal({ size: 'medium' })}`);

        openModal();
        checkDialogClass('vl-modal-dialog--medium');
    });

    it('should be able to render a large sized modal', () => {
        cy.viewport(1024, 768);
        cy.mount(html`${renderOpenButton()} ${renderModal({ size: 'large' })}`);

        openModal();
        checkDialogClass('vl-modal-dialog--large');
    });

    it('should be able to render a full-screen sized modal', () => {
        cy.viewport(1024, 768);
        cy.mount(html`${renderOpenButton()} ${renderModal({ size: 'full-screen', closable: true })}`);

        openModal();
        checkDialogClass('vl-modal-dialog--full-screen');
    });

    it('should be able to render a left positioned modal', () => {
        cy.viewport(1024, 768);
        cy.mount(html`${renderOpenButton()} ${renderModal({ position: 'left', closable: true })}`);

        openModal();
        checkDialogClass('vl-modal-dialog--left');
    });

    it('should be able to render a right positioned modal', () => {
        cy.viewport(1024, 768);
        cy.mount(html`${renderOpenButton()} ${renderModal({ position: 'right', closable: true })}`);

        openModal();
        checkDialogClass('vl-modal-dialog--right');
    });

    // Tests voor de centering na de transform: translate(-50%, -50%) → margin: auto wijziging.
    // Verifieert dat de modal nog steeds correct gecentreerd is zonder transform.
    it('should center the default modal horizontally on the viewport', () => {
        cy.viewport(1024, 768);
        cy.mount(html`${renderOpenButton()} ${renderModal({})}`);

        openModal();
        getDialog().then(($dialog) => {
            const dialogRect = $dialog[0].getBoundingClientRect();
            const viewportCenter = 1024 / 2;
            const dialogCenter = dialogRect.left + dialogRect.width / 2;
            // Modal moet horizontaal gecentreerd zijn (50px tolerantie)
            expect(Math.abs(dialogCenter - viewportCenter)).to.be.lessThan(50);
        });
    });

    it('should center the medium modal horizontally on the viewport', () => {
        cy.viewport(1024, 768);
        cy.mount(html`${renderOpenButton()} ${renderModal({ size: 'medium' })}`);

        openModal();
        getDialog().then(($dialog) => {
            const dialogRect = $dialog[0].getBoundingClientRect();
            const viewportCenter = 1024 / 2;
            const dialogCenter = dialogRect.left + dialogRect.width / 2;
            expect(Math.abs(dialogCenter - viewportCenter)).to.be.lessThan(50);
        });
    });

    it('should center the large modal horizontally on the viewport', () => {
        cy.viewport(1024, 768);
        cy.mount(html`${renderOpenButton()} ${renderModal({ size: 'large' })}`);

        openModal();
        getDialog().then(($dialog) => {
            const dialogRect = $dialog[0].getBoundingClientRect();
            const viewportCenter = 1024 / 2;
            const dialogCenter = dialogRect.left + dialogRect.width / 2;
            expect(Math.abs(dialogCenter - viewportCenter)).to.be.lessThan(50);
        });
    });

    it('should position the left modal on the left side of the viewport', () => {
        cy.viewport(1024, 768);
        cy.mount(html`${renderOpenButton()} ${renderModal({ position: 'left', closable: true })}`);

        openModal();
        getDialog().then(($dialog) => {
            const dialogRect = $dialog[0].getBoundingClientRect();
            // Left modal moet links staan (left < 50px)
            expect(dialogRect.left).to.be.lessThan(50);
        });
    });

    it('should position the right modal on the right side of the viewport', () => {
        cy.viewport(1024, 768);
        cy.mount(html`${renderOpenButton()} ${renderModal({ position: 'right', closable: true })}`);

        openModal();
        getDialog().then(($dialog) => {
            const dialogRect = $dialog[0].getBoundingClientRect();
            // Right modal moet rechts staan (right edge dicht bij viewport rechterrand)
            expect(1024 - dialogRect.right).to.be.lessThan(50);
        });
    });

    it('should not have a transform on the center modal dialog', () => {
        cy.viewport(1024, 768);
        cy.mount(html`${renderOpenButton()} ${renderModal({})}`);

        openModal();
        getDialog().then(($dialog) => {
            const transform = getComputedStyle($dialog[0]).transform;
            // transform moet 'none' zijn (geen translate(-50%, -50%) meer)
            expect(transform).to.equal('none');
        });
    });

    it('should wrap a long word in the title instead of scrolling horizontally', () => {
        cy.viewport(1280, 800);
        cy.mount(renderModal({ open: true, title: 'een.heel.lange.code.zonder.spaties.die.niet.afbreekt' }));

        isDialogVisible();
        getDialog()
            .find('.vl-modal-dialog__wrapper')
            .should(([wrapper]) => {
                const title = wrapper.querySelector<HTMLElement>('.vl-modal-dialog__title')!;
                expect(title.scrollWidth).to.be.at.most(title.clientWidth);
                expect(wrapper.scrollWidth).to.be.at.most(wrapper.clientWidth);
                expect(title.getBoundingClientRect().right).to.be.at.most(wrapper.getBoundingClientRect().right);
            });
    });

    it('should open via a data-modal-open trigger', () => {
        cy.mount(html`<button data-modal-open="modal-vt" data-cy="data-trigger">Open</button> ${renderModal({})}`);

        isDialogHidden();
        cy.getDataCy('data-trigger').click();
        isDialogVisible();
    });

    it('should focus the dialog itself when focus-on-modal is set', () => {
        cy.mount(html`${renderOpenButton()}
            <vl-modal-next id="modal-vt" title-label="Modal" focus-on-modal data-cy="modal">
                <span slot="content"><button>Eerste knop</button></span>
            </vl-modal-next>`);

        openModal();
        isDialogVisible();
        cy.getDataCy('modal').shadow().find('dialog').should('have.focus');
    });

    it('should focus the first focusable element without focus-on-modal', () => {
        cy.mount(html`${renderOpenButton()}
            <vl-modal-next id="modal-vt" title-label="Modal" data-cy="modal">
                <span slot="content"><button data-cy="first-focusable">Eerste knop</button></span>
            </vl-modal-next>`);

        openModal();
        isDialogVisible();
        cy.getDataCy('first-focusable').should('have.focus');
    });

    it('should label the dialog with aria-label when only label is set', () => {
        cy.mount(html`<vl-modal-next id="modal-vt" label="Modal zonder titel" open data-cy="modal">
            <span slot="content">Modal content</span>
        </vl-modal-next>`);
        cy.injectAxe();

        isDialogVisible();
        getDialog().should('have.attr', 'aria-label', 'Modal zonder titel').and('not.have.attr', 'aria-labelledby');
        cy.checkA11y('vl-modal-next');
    });

    it('should label the dialog with aria-labelledby when title is set', () => {
        cy.mount(renderModal({ title: 'Modal met titel', open: true }));

        isDialogVisible();
        getDialog().should('have.attr', 'aria-labelledby', 'modal-toggle-title').and('not.have.attr', 'aria-label');
        cy.getDataCy('modal').shadow().find('#modal-toggle-title').should('have.text', 'Modal met titel');
    });

    it('should stop the page behind the modal from scrolling while the modal is open', () => {
        cy.mount(html`${renderOpenButton()} ${renderModal({})}`);

        cy.get('body').should('not.have.class', 'vl-u-no-overflow').and('have.css', 'overflow', 'visible');
        openModal();
        isDialogVisible();
        cy.get('body').should('have.class', 'vl-u-no-overflow').and('have.css', 'overflow', 'hidden');
        closeWithCancelButton();
        isDialogHidden();
        cy.get('body').should('not.have.class', 'vl-u-no-overflow').and('have.css', 'overflow', 'visible');
    });

});

describe('cypress-component - block components - vl-modal-next - reactive open attribuut', () => {
    it('should close the modal when the open attribuut is removed', () => {
        cy.mount(renderModal({ open: true }));
        cy.injectAxe();

        isDialogVisible();
        cy.getDataCy('modal').invoke('removeAttr', 'open');
        isDialogHidden();
        cy.checkA11y('vl-modal-next');
    });

    it('should open the modal when the open attribuut is added', () => {
        cy.mount(renderModal({}));
        cy.injectAxe();

        isDialogHidden();
        cy.getDataCy('modal').invoke('attr', 'open', '');
        isDialogVisible();
        cy.checkA11y('vl-modal-next');
    });

    it('should remove the open attribuut from the host when closing via the cancel button', () => {
        cy.mount(html`${renderOpenButton()} ${renderModal({})}`);

        openModal();
        isDialogVisible();
        cy.getDataCy('modal').should('have.attr', 'open');
        closeWithCancelButton();
        isDialogHidden();
        cy.getDataCy('modal').should('not.have.attr', 'open');
    });
});

describe('cypress-component - block components - vl-modal-next - events', () => {
    it('should dispatch vl-open when opening via the open attribuut', () => {
        cy.mount(renderModal({}));
        cy.get('vl-modal-next').then(($el) => {
            $el[0].addEventListener('vl-open', cy.stub().as('vlOpen'));
        });

        cy.getDataCy('modal').invoke('attr', 'open', '');
        isDialogVisible();
        cy.get('@vlOpen').should('have.been.calledOnce');
    });

    it('should dispatch vl-close when closing via the open attribuut', () => {
        cy.mount(renderModal({ open: true }));
        cy.get('vl-modal-next').then(($el) => {
            $el[0].addEventListener('vl-close', cy.stub().as('vlClose'));
        });

        isDialogVisible();
        cy.getDataCy('modal').invoke('removeAttr', 'open');
        isDialogHidden();
        cy.get('@vlClose').should('have.been.calledOnce');
    });

    it('should dispatch vl-open via a trigger and vl-close via the cancel button', () => {
        cy.mount(html`${renderOpenButton()} ${renderModal({})}`);
        cy.get('vl-modal-next').then(($el) => {
            $el[0].addEventListener('vl-open', cy.stub().as('vlOpen'));
            $el[0].addEventListener('vl-close', cy.stub().as('vlClose'));
        });

        openModal();
        isDialogVisible();
        cy.get('@vlOpen').should('have.been.calledOnce');
        closeWithCancelButton();
        isDialogHidden();
        cy.get('@vlClose').should('have.been.calledOnce');
    });

    it('should dispatch vl-close when closing by pressing escape', () => {
        cy.mount(html`${renderOpenButton()} ${renderModal({ closable: true })}`);
        cy.get('vl-modal-next').then(($el) => {
            $el[0].addEventListener('vl-close', cy.stub().as('vlClose'));
        });

        openModal();
        isDialogVisible();
        pressEscape();
        isDialogHidden();
        cy.get('@vlClose').should('have.been.calledOnce');
    });
});

describe('cypress-component - block components - vl-modal-next - notAutoClosable (true)', () => {
    it('should NOT automatically close the modal when using the action button', () => {
        cy.mount(html`${renderOpenButton()} ${renderModal({ notAutoClosable: true })}`);
        cy.injectAxe();

        isDialogHidden();
        openModal();
        cy.checkA11y('vl-modal-next');

        isDialogVisible();
        clickActionButton();
        isDialogVisible();
        closeWithCancelButton();
        isDialogHidden();
        cy.checkA11y('vl-modal-next');
    });

    it('should NOT automatically close the modal when using a custom action', () => {
        cy.mount(html`${renderOpenButton()} ${renderModal({ notAutoClosable: true, button: otherActionButton })}`);
        cy.injectAxe();

        isDialogHidden();
        openModal();
        cy.checkA11y('vl-modal-next');

        isDialogVisible();
        clickCustomActionButton();
        isDialogVisible();
        closeWithCancelButton();
        isDialogHidden();
        cy.checkA11y('vl-modal-next');
    });
});

describe('cypress-component - block components - vl-modal-next - notAutoClosable (false)', () => {
    it('should automatically close the modal when using the action button', () => {
        cy.mount(html`${renderOpenButton()} ${renderModal({ notAutoClosable: false })}`);
        cy.injectAxe();

        isDialogHidden();
        openModal();
        cy.checkA11y('vl-modal-next');

        isDialogVisible();
        clickActionButton();
        isDialogHidden();
        cy.checkA11y('vl-modal-next');
    });

    it('should automatically close the modal when using a custom action', () => {
        cy.mount(html`${renderOpenButton()} ${renderModal({ notAutoClosable: false, button: otherActionButton })}`);
        cy.injectAxe();

        isDialogHidden();
        openModal();
        cy.checkA11y('vl-modal-next');

        isDialogVisible();
        clickCustomActionButton();
        isDialogHidden();
        cy.checkA11y('vl-modal-next');
    });
});

describe('cypress-component - block components - vl-modal-next - closing behaviour', () => {
    it('should close a closable modal when clicking on the backdrop', () => {
        cy.viewport(1024, 768);
        cy.mount(html`${renderOpenButton()} ${renderModal({ closable: true })}`);

        openModal();
        isDialogVisible();
        clickBackdrop();
        isDialogHidden();
    });

    it('should not close a non-closable modal when clicking on the backdrop', () => {
        cy.viewport(1024, 768);
        cy.mount(html`${renderOpenButton()} ${renderModal({})}`);

        openModal();
        isDialogVisible();
        clickBackdrop();
        isDialogVisible();
    });

    it('should return focus to the trigger after closing', () => {
        cy.mount(html`<button modal-open="modal-vt" data-cy="native-trigger">Open</button> ${renderModal({})}`);

        cy.getDataCy('native-trigger').click();
        isDialogVisible();
        closeWithCancelButton();
        isDialogHidden();
        cy.focused().should('have.attr', 'data-cy', 'native-trigger');
    });

    it('should return focus into a vl-button trigger that had no focus when the modal opened', () => {
        cy.mount(html`${renderOpenButton()} ${renderModal({})}`);

        cy.getDataCy('button-modal-toggle').then(($button) => $button[0].click());
        isDialogVisible();
        closeWithCancelButton();
        isDialogHidden();
        cy.getDataCy('button-modal-toggle').should(($button) => {
            expect($button[0].matches(':focus-within')).to.equal(true);
        });
    });

    it('should call listeners registered with on() before the modal was rendered', () => {
        const onClose = cy.stub().as('onClose');
        cy.mount(html`<div data-cy="container"></div>`);
        cy.getDataCy('container').then(($container) => {
            const modal = document.createElement('vl-modal-next');
            modal.setAttribute('title-label', 'Modal');
            modal.setAttribute('data-cy', 'modal');
            modal.on('close', onClose);
            $container[0].appendChild(modal);
            modal.open();
        });

        isDialogVisible();
        closeWithCancelButton();
        isDialogHidden();
        cy.get('@onClose').should('have.been.calledOnce');
    });
});

describe('cypress-component - block components - vl-modal-next - api', () => {
    it('should stay open when close() and open() are called in the same tick', () => {
        cy.mount(renderModal({ open: true }));
        isDialogVisible();
        cy.get('vl-modal-next').then(($el) => {
            $el[0].addEventListener('vl-open', cy.stub().as('vlOpen'));
            $el[0].addEventListener('vl-close', cy.stub().as('vlClose'));
            const modal = $el[0] as VlModalComponent;
            modal.on('close', cy.stub().as('nativeClose'));
            modal.close();
            modal.open();
        });
        cy.get('@nativeClose').should('have.been.calledOnce');
        cy.get('@vlClose').should('have.been.calledOnce');
        cy.get('@vlOpen').should('have.been.calledOnce');
        isDialogVisible();
        cy.getDataCy('modal').should('have.attr', 'open');
    });

    it('should clean up when the modal is removed while open', () => {
        cy.mount(html`<div data-cy="container">${renderModal({ open: true })}</div>`);
        isDialogVisible();
        let modal: VlModalComponent;
        cy.get('vl-modal-next').then(($el) => {
            modal = $el[0] as VlModalComponent;
            modal.addEventListener('vl-close', cy.stub().as('vlClose'));
            modal.remove();
        });
        cy.get('@vlClose').should('have.been.calledOnce');
        cy.get('body').should('not.have.class', 'vl-u-no-overflow');
        cy.wrap(null).should(() => {
            expect(modal.isOpen()).to.equal(false);
            expect(modal.hasAttribute('open')).to.equal(false);
        });
    });

    it('should not call listeners removed with off()', () => {
        const onClose = cy.stub().as('onClose');
        cy.mount(renderModal({ open: true }));
        cy.get('vl-modal-next').then(($el) => {
            const modal = $el[0] as VlModalComponent;
            modal.on('close', onClose);
            modal.off('close', onClose);
        });

        isDialogVisible();
        closeWithCancelButton();
        isDialogHidden();
        cy.get('@onClose').should('not.have.been.called');
    });

    it('should open via a trigger in the same shadow root', () => {
        cy.mount(html`<div data-cy="shadow-host"></div>`);
        cy.getDataCy('shadow-host').then(($host) => {
            $host[0].attachShadow({ mode: 'open' }).innerHTML = `
                <button modal-open="modal-shadow" data-cy="shadow-trigger">Open</button>
                <vl-modal-next id="modal-shadow" title-label="Modal" data-cy="modal">
                    <span slot="content">Modal content</span>
                </vl-modal-next>`;
        });

        cy.getDataCy('shadow-host').shadow().find('[data-cy="shadow-trigger"]').click();
        cy.getDataCy('shadow-host').shadow().find('vl-modal-next').shadow().find('dialog').should('have.attr', 'open');
    });

    it('should open via a trigger inside an element that stops click propagation', () => {
        cy.mount(html`<div data-cy="stopper"><button modal-open="modal-vt" data-cy="stopped-trigger">Open</button></div>
            ${renderModal({})}`);
        cy.getDataCy('stopper').then(($stopper) => {
            $stopper[0].addEventListener('click', (event) => event.stopPropagation());
        });

        cy.getDataCy('stopped-trigger').click();
        isDialogVisible();
    });

    it('should open via a trigger in the same closed shadow root', () => {
        let modal: VlModalComponent;
        let trigger: HTMLButtonElement;
        cy.mount(html`<div data-cy="closed-host"></div>`);
        cy.getDataCy('closed-host').then(($host) => {
            const root = $host[0].attachShadow({ mode: 'closed' });
            root.innerHTML = `
                <button modal-open="modal-closed">Open</button>
                <vl-modal-next id="modal-closed" title-label="Modal">
                    <span slot="content">Modal content</span>
                </vl-modal-next>`;
            modal = root.querySelector('vl-modal-next') as VlModalComponent;
            trigger = root.querySelector('button') as HTMLButtonElement;
        });

        cy.then(() => modal.updateComplete);
        cy.then(() => trigger.click());
        cy.wrap(null).should(() => expect(modal.isOpen()).to.equal(true));
    });

    it('should bind the triggers of the new id when the id changes', () => {
        cy.mount(html`<button modal-open="modal-vt" data-cy="old-trigger">Oud</button>
            <button modal-open="modal-nieuw" data-cy="new-trigger">Nieuw</button>
            ${renderModal({})}`);

        cy.getDataCy('modal').invoke('attr', 'id', 'modal-nieuw');
        cy.getDataCy('old-trigger').click();
        isDialogHidden();
        cy.getDataCy('new-trigger').click();
        isDialogVisible();
    });

    it('should open once via a trigger after the modal was reconnected', () => {
        cy.mount(html`<div data-cy="container">${renderOpenButton()} ${renderModal({})}</div>`);
        cy.get('vl-modal-next').then(($el) => {
            const modal = $el[0] as VlModalComponent;
            const container = modal.parentElement!;
            modal.remove();
            container.append(modal);
            modal.addEventListener('vl-open', cy.stub().as('vlOpen'));
        });

        openModal();
        isDialogVisible();
        cy.get('@vlOpen').should('have.been.calledOnce');
    });

    it('should close a closable modal opened from a non-closable modal by pressing escape', () => {
        cy.mount(html`<button modal-open="modal-outer" data-cy="outer-trigger">Open buiten</button>
            <vl-modal-next id="modal-outer" title-label="Buiten" not-cancellable data-cy="modal-outer">
                <div slot="content">
                    <button modal-open="modal-inner" data-cy="inner-trigger">Open binnen</button>
                </div>
            </vl-modal-next>
            <vl-modal-next id="modal-inner" title-label="Binnen" closable data-cy="modal-inner"></vl-modal-next>`);

        cy.getDataCy('outer-trigger').focus();
        pressEnter();
        cy.getDataCy('modal-outer').shadow().find('dialog').should('have.attr', 'open');
        cy.focused().should('have.attr', 'data-cy', 'inner-trigger');
        pressEnter();
        cy.getDataCy('modal-inner').shadow().find('dialog').should('have.attr', 'open');
        pressEscape();
        cy.getDataCy('modal-inner').shadow().find('dialog').should('not.have.attr', 'open');
        cy.getDataCy('modal-outer').shadow().find('dialog').should('have.attr', 'open');
        pressEscape();
        cy.getDataCy('modal-outer').shadow().find('dialog').should('have.attr', 'open');
    });

    it('should close a closable modal nested in a non-closable modal by pressing escape', () => {
        cy.mount(html`<button modal-open="modal-outer" data-cy="outer-trigger">Open buiten</button>
            <vl-modal-next id="modal-outer" title-label="Buiten" not-cancellable data-cy="modal-outer">
                <div slot="content">
                    <button modal-open="modal-inner" data-cy="inner-trigger">Open binnen</button>
                    <vl-modal-next id="modal-inner" title-label="Binnen" closable data-cy="modal-inner"></vl-modal-next>
                </div>
            </vl-modal-next>`);

        cy.getDataCy('outer-trigger').focus();
        pressEnter();
        cy.getDataCy('modal-outer').shadow().find('dialog').should('have.attr', 'open');
        cy.focused().should('have.attr', 'data-cy', 'inner-trigger');
        pressEnter();
        cy.getDataCy('modal-inner').shadow().find('dialog').should('have.attr', 'open');
        pressEscape();
        cy.getDataCy('modal-inner').shadow().find('dialog').should('not.have.attr', 'open');
        cy.getDataCy('modal-outer').shadow().find('dialog').should('have.attr', 'open');
        pressEscape();
        cy.getDataCy('modal-outer').shadow().find('dialog').should('have.attr', 'open');
    });

    it('should open when open() is called while the modal is detached from the DOM', () => {
        cy.mount(html`<div data-cy="container">${renderModal({})}</div>`);
        isDialogHidden();
        let modal: VlModalComponent;
        let container: HTMLElement;
        cy.get('vl-modal-next').then(($el) => {
            modal = $el[0] as VlModalComponent;
            container = modal.parentElement!;
            modal.remove();
            modal.open();
            return modal.updateComplete;
        });
        cy.then(() => container.append(modal));

        cy.getDataCy('modal').should('have.attr', 'open');
        getDialog().should('have.attr', 'open');
    });

    it('should stay closed when close() follows open() while the modal is detached', () => {
        cy.mount(html`<div data-cy="container">${renderModal({})}</div>`);
        isDialogHidden();
        let modal: VlModalComponent;
        let container: HTMLElement;
        cy.get('vl-modal-next').then(($el) => {
            modal = $el[0] as VlModalComponent;
            container = modal.parentElement!;
            modal.remove();
            modal.open();
            modal.close();
            return modal.updateComplete;
        });
        cy.then(() => container.append(modal));

        cy.getDataCy('modal').should('not.have.attr', 'open');
        isDialogHidden();
    });

    it('should stay closed when close() follows open() before the first render', () => {
        let modal: VlModalComponent;
        cy.mount(html`<div data-cy="container"></div>`);
        cy.getDataCy('container').then(($container) => {
            modal = document.createElement('vl-modal-next');
            modal.setAttribute('title-label', 'Modal');
            modal.setAttribute('data-cy', 'modal');
            modal.open();
            modal.close();
            $container[0].append(modal);
        });

        cy.getDataCy('modal').should('not.have.attr', 'open');
        isDialogHidden();
    });

    it('should stay open as a modal dialog when an open modal is moved in the same tick', () => {
        cy.mount(html`<div data-cy="from">${renderModal({ open: true })}</div>
            <div data-cy="to"></div>`);
        isDialogVisible();
        cy.get('vl-modal-next').then(($el) => {
            const modal = $el[0] as VlModalComponent;
            modal.addEventListener('vl-close', cy.stub().as('vlClose'));
            modal.on('close', cy.stub().as('nativeClose'));
            cy.$$('[data-cy="to"]')[0].append(modal);
        });

        cy.getDataCy('to').find('vl-modal-next').should('have.attr', 'open');
        isDialogVisible();
        getDialog().should(($dialog) => expect($dialog[0].matches(':modal')).to.equal(true));
        waitForPendingEvents();
        cy.get('@vlClose').should('not.have.been.called');
        cy.get('@nativeClose').should('not.have.been.called');
    });

    it('should keep vl-u-no-overflow on the body while another modal is still open', () => {
        cy.mount(html`<vl-modal-next id="outer" title-label="Buiten" open data-cy="outer"></vl-modal-next>
            <vl-modal-next id="inner" title-label="Binnen" data-cy="inner"></vl-modal-next>`);

        cy.getDataCy('outer').shadow().find('dialog').should('have.attr', 'open');
        cy.getDataCy('inner').then(($inner) => ($inner[0] as VlModalComponent).open());
        cy.getDataCy('inner').shadow().find('dialog').should('have.attr', 'open');
        cy.getDataCy('inner').then(($inner) => ($inner[0] as VlModalComponent).close());
        cy.getDataCy('inner').shadow().find('dialog').should('not.have.attr', 'open');
        cy.get('body').should('have.class', 'vl-u-no-overflow');
        cy.getDataCy('outer').then(($outer) => ($outer[0] as VlModalComponent).close());
        cy.get('body').should('not.have.class', 'vl-u-no-overflow');
    });

    it('should not close a closable modal when a text selection inside ends on the backdrop', () => {
        cy.viewport(1024, 768);
        cy.mount(html`${renderOpenButton()} ${renderModal({ closable: true })}`);

        openModal();
        isDialogVisible();
        cy.getDataCy('modal').find('[slot="content"]').trigger('pointerdown');
        getDialog().trigger('click', { clientX: 1, clientY: 1, force: true });
        isDialogVisible();
    });

    it('should update the heading when the titleLabel property changes', () => {
        cy.mount(renderModal({ title: 'Oud' }));

        cy.getDataCy('modal').then(($el) => {
            ($el[0] as VlModalComponent).titleLabel = 'Nieuw';
        });
        cy.getDataCy('modal').shadow().find('#modal-toggle-title').should('have.text', 'Nieuw');
    });

    it('should bind the triggers of the new id when the id is set via the id property', () => {
        cy.mount(html`<button modal-open="modal-nieuw" data-cy="new-trigger">Nieuw</button> ${renderModal({})}`);

        cy.getDataCy('modal').then(($el) => {
            $el[0].id = 'modal-nieuw';
        });
        cy.getDataCy('new-trigger').click();
        isDialogVisible();
    });

    it('should keep the focus on the same element when an open modal is moved', () => {
        cy.mount(html`<div data-cy="from">
                <vl-modal-next id="modal-vt" title-label="Modal" open data-cy="modal">
                    <span slot="content">
                        <button data-cy="first">Eerste</button>
                        <button data-cy="second">Tweede</button>
                    </span>
                </vl-modal-next>
            </div>
            <div data-cy="to"></div>`);
        isDialogVisible();
        cy.getDataCy('second').focus();
        cy.getDataCy('modal').then(($el) => {
            cy.$$('[data-cy="to"]')[0].append($el[0]);
        });

        isDialogVisible();
        cy.focused().should('have.attr', 'data-cy', 'second');
    });

    it('should return the focus to the element that had it before open() after the modal was moved', () => {
        cy.mount(html`<button data-cy="outside">Buiten</button>
            <div data-cy="from">${renderModal({})}</div>
            <div data-cy="to"></div>`);
        cy.getDataCy('outside').focus();
        cy.getDataCy('modal').then(($el) => ($el[0] as VlModalComponent).open());
        isDialogVisible();
        cy.getDataCy('modal').then(($el) => {
            cy.$$('[data-cy="to"]')[0].append($el[0]);
        });
        isDialogVisible();
        closeWithCancelButton();
        isDialogHidden();
        cy.focused().should('have.attr', 'data-cy', 'outside');
    });

    it('should update the size and position classes after the first render', () => {
        cy.mount(renderModal({ open: true }));
        isDialogVisible();

        cy.getDataCy('modal').invoke('attr', 'size', 'large');
        checkDialogClass('vl-modal-dialog--large');
        cy.getDataCy('modal').invoke('attr', 'position', 'right');
        checkDialogClass('vl-modal-dialog--right');
        cy.getDataCy('modal').invoke('removeAttr', 'size');
        getDialog().should('not.have.class', 'vl-modal-dialog--large');
    });

    it('should add and remove the close button when closable changes after the first render', () => {
        cy.mount(renderModal({ open: true }));
        isDialogVisible();

        cy.getDataCy('modal').shadow().find('#close').should('not.exist');
        cy.getDataCy('modal').invoke('attr', 'closable', '');
        cy.getDataCy('modal').shadow().find('#close').should('exist');
        cy.getDataCy('modal').invoke('removeAttr', 'closable');
        cy.getDataCy('modal').shadow().find('#close').should('not.exist');
    });

    it('should add and remove the cancel button when not-cancellable changes after the first render', () => {
        cy.mount(renderModal({ open: true }));
        isDialogVisible();

        getCancelButton().should('exist');
        cy.getDataCy('modal').invoke('attr', 'not-cancellable', '');
        getCancelButton().should('not.exist');
        cy.getDataCy('modal').invoke('removeAttr', 'not-cancellable');
        getCancelButton().should('exist');
    });

    it('should switch between aria-labelledby and aria-label when title and label change after the first render', () => {
        cy.mount(renderModal({ title: 'Titel', open: true }));
        isDialogVisible();

        getDialog().should('have.attr', 'aria-labelledby', 'modal-toggle-title');
        cy.getDataCy('modal').invoke('attr', 'label', 'Label');
        cy.getDataCy('modal').invoke('removeAttr', 'title-label');
        getDialog().should('have.attr', 'aria-label', 'Label').and('not.have.attr', 'aria-labelledby');
        cy.getDataCy('modal').shadow().find('#modal-toggle-title').should('not.exist');
        cy.getDataCy('modal').invoke('attr', 'title-label', 'Nieuwe titel');
        getDialog().should('have.attr', 'aria-labelledby', 'modal-toggle-title').and('not.have.attr', 'aria-label');
        cy.getDataCy('modal').shadow().find('#modal-toggle-title').should('have.text', 'Nieuwe titel');
    });

    it('should not put a title attribute on the host, so the browser shows no native tooltip', () => {
        cy.mount(renderModal({ title: 'Titel', open: true }));

        isDialogVisible();
        cy.getDataCy('modal').should('not.have.attr', 'title');
        cy.getDataCy('modal').shadow().find('#modal-toggle-title').should('have.text', 'Titel');
    });

    it('should keep blocking escape for a non-closable modal that is moved above a closable modal', () => {
        cy.mount(html`<button modal-open="modal-a" data-cy="trigger-a">Open A</button>
            <div data-cy="from">
                <vl-modal-next id="modal-a" title-label="A" not-cancellable data-cy="modal-a">
                    <div slot="content"><button modal-open="modal-b" data-cy="trigger-b">Open B</button></div>
                </vl-modal-next>
            </div>
            <vl-modal-next id="modal-b" title-label="B" closable data-cy="modal-b"></vl-modal-next>
            <div data-cy="to"></div>`);

        cy.getDataCy('trigger-a').focus();
        pressEnter();
        cy.getDataCy('modal-a').shadow().find('dialog').should('have.attr', 'open');
        cy.focused().should('have.attr', 'data-cy', 'trigger-b');
        pressEnter();
        cy.getDataCy('modal-b').shadow().find('dialog').should('have.attr', 'open');
        cy.getDataCy('modal-a').then(($a) => {
            cy.$$('[data-cy="to"]')[0].append($a[0]);
        });
        cy.getDataCy('modal-a').shadow().find('dialog').should('have.attr', 'open');
        pressEscape();
        cy.getDataCy('modal-a').shadow().find('dialog').should('have.attr', 'open');
    });

    it('should keep a non-closable modal open when escape is pressed twice quickly with a closable modal on top', () => {
        cy.mount(html`<button modal-open="modal-outer" data-cy="outer-trigger">Open buiten</button>
            <vl-modal-next id="modal-outer" title-label="Buiten" not-cancellable data-cy="modal-outer">
                <div slot="content">
                    <button modal-open="modal-inner" data-cy="inner-trigger">Open binnen</button>
                </div>
            </vl-modal-next>
            <vl-modal-next id="modal-inner" title-label="Binnen" closable data-cy="modal-inner"></vl-modal-next>`);

        cy.getDataCy('outer-trigger').focus();
        pressEnter();
        cy.getDataCy('modal-outer').shadow().find('dialog').should('have.attr', 'open');
        cy.focused().should('have.attr', 'data-cy', 'inner-trigger');
        pressEnter();
        cy.getDataCy('modal-inner').shadow().find('dialog').should('have.attr', 'open');
        pressEscapeTwiceWithoutPause();
        cy.getDataCy('modal-inner').shadow().find('dialog').should('not.have.attr', 'open');
        waitForPendingEvents();
        cy.getDataCy('modal-outer').shadow().find('dialog').should('have.attr', 'open');
    });

    it('should let the content overflow the dialog when allow-overflow is set', () => {
        cy.mount(renderModal({ open: true, allowOverflow: true }));

        isDialogVisible();
        getDialog().should('have.css', 'overflow', 'visible');
    });

    it('should let the content overflow the dialog when the allowOverflow property is set', () => {
        cy.mount(renderModal({ open: true }));

        isDialogVisible();
        getDialog().should('not.have.css', 'overflow', 'visible');
        cy.get('vl-modal-next').then(($modal) => {
            ($modal[0] as VlModalComponent).allowOverflow = true;
        });
        cy.get('vl-modal-next').should('have.attr', 'allow-overflow');
        getDialog().should('have.css', 'overflow', 'visible');
    });

    it('should close a closable modal on a synthetic escape keydown from its content', () => {
        cy.mount(renderModal({ open: true, closable: true, content: html`<input data-cy="input" />` }));

        isDialogVisible();
        cy.getDataCy('input').type('{esc}');
        isDialogHidden();
    });

    it('should not close a non-closable modal on a synthetic escape keydown from its content', () => {
        cy.mount(renderModal({ open: true, content: html`<input data-cy="input" />` }));

        isDialogVisible();
        cy.getDataCy('input').type('{esc}');
        isDialogVisible();
    });

    it('should close only the inner closable modal on a synthetic escape keydown from its content', () => {
        cy.mount(html`<vl-modal-next id="modal-outer" title-label="Buiten" closable open data-cy="modal-outer">
            <div slot="content">
                <vl-modal-next id="modal-inner" title-label="Binnen" closable data-cy="modal-inner">
                    <div slot="content"><input data-cy="input" /></div>
                </vl-modal-next>
            </div>
        </vl-modal-next>`);

        cy.getDataCy('modal-outer').shadow().find('dialog').should('have.attr', 'open');
        cy.getDataCy('modal-inner').then(($el) => ($el[0] as VlModalComponent).open());
        cy.getDataCy('modal-inner').shadow().find('dialog').should('have.attr', 'open');
        cy.getDataCy('input').type('{esc}');
        cy.getDataCy('modal-inner').shadow().find('dialog').should('not.have.attr', 'open');
        cy.getDataCy('modal-outer').shadow().find('dialog').should('have.attr', 'open');
    });

    it('should reflect the open attribute before vl-open and vl-close are dispatched', () => {
        cy.mount(renderModal({ closable: true }));
        cy.get('vl-modal-next').shadow().find('dialog');
        cy.get('vl-modal-next').then(($el) => {
            const modal = $el[0] as VlModalComponent;
            const openAttribute: boolean[] = [];
            modal.addEventListener('vl-open', () => openAttribute.push(modal.hasAttribute('open')));
            modal.addEventListener('vl-close', () => openAttribute.push(modal.hasAttribute('open')));
            modal.open();
            modal.close();
            expect(openAttribute).to.deep.equal([true, false]);
        });
    });
});

// Firefox en Safari zoeken bij showModal() het eerste focusbare element enkel in de shadow tree van de modal, niet in
// de inhoud van de slots, en focussen zo de sluitknop. Cypress draait in Chromium; deze stub bootst dat gedrag na.
const emulateShowModalFocusingCloseButton = () => {
    cy.window().then((autWindow) => {
        const showModal = autWindow.HTMLDialogElement.prototype.showModal;
        cy.stub(autWindow.HTMLDialogElement.prototype, 'showModal').callsFake(function (this: HTMLDialogElement) {
            showModal.call(this);
            this.querySelector<HTMLElement>('#close')?.focus();
        });
    });
};

describe('cypress-component - block components - vl-modal-next - initial focus', () => {
    beforeEach(() => {
        // desktop viewport omdat de sluitknop verborgen wordt op mobiel
        cy.viewport(1024, 768);
    });

    it('should focus the first focusable element in the content when the browser focuses the close button', () => {
        emulateShowModalFocusingCloseButton();
        cy.mount(
            html`${renderOpenButton()}
            ${renderModal({ closable: true, content: html`<input data-cy="first-focusable" />` })}`,
        );

        openModal();
        isDialogVisible();
        cy.getDataCy('first-focusable').should('have.focus');
    });

    it('should focus the first focusable element in a slotted datepicker when the browser focuses the close button', () => {
        emulateShowModalFocusingCloseButton();
        cy.mount(
            html`${renderOpenButton()}
            ${renderModal({
                closable: true,
                content: html`<vl-datepicker block label="Kies een datum" data-cy="datepicker"></vl-datepicker>`,
            })}`,
        );

        openModal();
        isDialogVisible();
        cy.getDataCy('datepicker').should(($datepicker) => {
            const activeElement = $datepicker[0].shadowRoot!.activeElement;
            expect(activeElement?.tagName).to.equal('INPUT');
            expect(activeElement!.getBoundingClientRect().width).to.be.greaterThan(0);
        });
    });

    it('should focus the first focusable element in the content when the modal opens with the open attribute', () => {
        emulateShowModalFocusingCloseButton();
        cy.mount(renderModal({ open: true, closable: true, content: html`<input data-cy="first-focusable" />` }));

        isDialogVisible();
        cy.getDataCy('first-focusable').should('have.focus');
    });

    it('should focus the element with autofocus in the content', () => {
        emulateShowModalFocusingCloseButton();
        cy.mount(
            html`${renderOpenButton()}
            ${renderModal({
                closable: true,
                content: html`<input /> <input autofocus data-cy="autofocus" />`,
            })}`,
        );

        openModal();
        isDialogVisible();
        cy.getDataCy('autofocus').should('have.focus');
    });

    it('should focus an element with autofocus and tabindex -1 in the content', () => {
        emulateShowModalFocusingCloseButton();
        cy.mount(
            html`${renderOpenButton()}
            ${renderModal({
                closable: true,
                content: html`<h3 tabindex="-1" autofocus data-cy="autofocus">Titel</h3>
                    <input />`,
            })}`,
        );

        openModal();
        isDialogVisible();
        cy.getDataCy('autofocus').should('have.focus');
    });

    it('should focus the dialog itself when focus-on-modal is set and the browser focuses the close button', () => {
        emulateShowModalFocusingCloseButton();
        cy.mount(
            html`${renderOpenButton()}
                <vl-modal-next id="modal-vt" title-label="Modal" closable focus-on-modal data-cy="modal">
                    <span slot="content"><input /></span>
                </vl-modal-next>`,
        );

        openModal();
        isDialogVisible();
        getDialog().should('have.focus');
    });

    it('should expose the dialog to assistive technology before the initial focus moves into it', () => {
        cy.mount(
            html`${renderOpenButton()}
            ${renderModal({ closable: true, content: html`<input data-cy="first-focusable" />` })}`,
        );
        let ariaHiddenOnFocus: string | null = null;
        getDialog().then(($dialog) => {
            cy.getDataCy('modal').then(($modal) => {
                $modal[0].addEventListener(
                    'focusin',
                    () => (ariaHiddenOnFocus = $dialog[0].getAttribute('aria-hidden')),
                    { once: true },
                );
            });
        });

        openModal();
        isDialogVisible();
        cy.getDataCy('first-focusable').should('have.focus');
        cy.wrap(null).should(() => expect(ariaHiddenOnFocus).to.equal('false'));
    });

    it('should hide the dialog again when it is closed and opened in the same tick', () => {
        cy.mount(renderModal({ open: true }));
        isDialogVisible();
        cy.getDataCy('modal').then(($modal) => {
            const modal = $modal[0] as VlModalComponent;
            modal.close();
            modal.open();
            modal.close();
        });

        isDialogHidden();
    });

    it('should keep the start of long content in view instead of focusing a focusable element further down', () => {
        cy.viewport(1024, 400);
        cy.mount(
            html`${renderOpenButton()}
            ${renderModal({
                closable: true,
                content: html`<p data-cy="first-paragraph">Begin van de inhoud</p>
                    ${Array.from({ length: 20 }, () => html`<p>Lorem ipsum dolor sit amet.</p>`)}
                    <input data-cy="last-input" />`,
            })}`,
        );

        openModal();
        isDialogVisible();
        getDialog().should('have.focus');
        getDialog().then(($dialog) => {
            const dialogTop = $dialog[0].getBoundingClientRect().top;
            cy.getDataCy('first-paragraph').should(($paragraph) => {
                expect($paragraph[0].getBoundingClientRect().top).to.be.at.least(dialogTop);
            });
        });
    });

    it('should focus the dialog itself when it contains no focusable element', () => {
        cy.mount(
            html`${renderOpenButton()}
                <vl-modal-next id="modal-vt" title-label="Modal" not-cancellable data-cy="modal">
                    <span slot="content"><p>Enkel tekst</p></span>
                </vl-modal-next>`,
        );

        openModal();
        isDialogVisible();
        getDialog().should('have.focus');
    });
});

describe('cypress-component - block components - vl-modal-next - reflow', () => {
    (['medium', 'large'] as const).forEach((size) => {
        it(`should fit a ${size} modal with a datepicker within a narrow viewport`, () => {
            cy.viewport(320, 640);
            cy.mount(
                html`${renderOpenButton()}
                ${renderModal({
                    size,
                    content: html`<vl-datepicker block label="Kies een datum" data-cy="datepicker"></vl-datepicker>`,
                })}`,
            );

            openModal();
            isDialogVisible();
            getDialog().then(($dialog) => {
                const dialogRect = $dialog[0].getBoundingClientRect();
                expect(dialogRect.left).to.be.at.least(0);
                expect(dialogRect.right).to.be.at.most(320);
            });
            cy.getDataCy('datepicker')
                .shadow()
                .find('#toggle-calendar')
                .then(($button) => {
                    const buttonRect = $button[0].getBoundingClientRect();
                    expect(buttonRect.left).to.be.at.least(0);
                    expect(buttonRect.right).to.be.at.most(320);
                });
        });
    });
});

describe('cypress-component - block components - vl-modal-next - left and right on a narrow viewport', () => {
    const renderLongModal = (position: 'left' | 'right', allowOverflow = false) =>
        html`${renderOpenButton()}
        ${renderModal({
            title: 'Een titel die tot onder de sluitknop loopt',
            closable: true,
            allowOverflow,
            position,
            content: html`${Array.from({ length: 40 }, () => html`<p>Lorem ipsum dolor sit amet.</p>`)}
                <input data-cy="last-input" />`,
        })}`;

    const getTitle = () => cy.getDataCy('modal').shadow().find('#modal-toggle-title');

    beforeEach(() => {
        cy.viewport(375, 667);
    });

    (['left', 'right'] as const).forEach((position) => {
        [false, true].forEach((allowOverflow) => {
            const variant = `${position} modal${allowOverflow ? ' with allow-overflow' : ''}`;

            it(`should open a ${variant} at the top and scroll its content to the last element`, () => {
                cy.mount(renderLongModal(position, allowOverflow));

                openModal();
                isDialogVisible();
                getDialog().should(($dialog) => {
                    expect($dialog[0].getBoundingClientRect().top).to.equal(0);
                });
                getTitle().should(($title) => {
                    expect($title[0].getBoundingClientRect().top).to.be.at.least(0);
                });
                // Cypress' scrollIntoView zoekt de scrollcontainer in de light DOM en vindt de wrapper niet.
                cy.getDataCy('last-input').then(($input) => $input[0].scrollIntoView());
                cy.getDataCy('last-input').should(($input) => {
                    expect($input[0].getBoundingClientRect().bottom).to.be.at.most(667);
                });
            });
        });

        it(`should show the close button of a closable ${position} modal above the title and close with it`, () => {
            cy.mount(renderLongModal(position));

            openModal();
            isDialogVisible();
            cy.getDataCy('modal')
                .shadow()
                .find('#close')
                .should('be.visible')
                .then(($close) => {
                    const closeBottom = $close[0].getBoundingClientRect().bottom;
                    getTitle().should(($title) => {
                        expect($title[0].getBoundingClientRect().top).to.be.at.least(closeBottom);
                    });
                });
            closeWithCloseButton();
            isDialogHidden();
        });
    });
});

describe('cypress-component - block components - vl-modal-next - autofocus', () => {
    const renderConfirmModal = ({ open = false, focusOnModal = false, disabled = false } = {}) =>
        html`<vl-modal-next
            id="modal-vt"
            title-label="Wijzigingen verwerpen?"
            not-cancellable
            ?open=${open}
            ?focus-on-modal=${focusOnModal}
            data-cy="modal"
        >
            <span slot="content">Je wijzigingen gaan verloren.</span>
            <vl-button slot="button" error data-cy="discard">Verwerpen</vl-button>
            <vl-button slot="button" autofocus ?disabled=${disabled} data-cy="keep-editing">Verder bewerken</vl-button>
        </vl-modal-next>`;

    const shouldFocusButton = (dataCy: string) => {
        cy.getDataCy(dataCy).shadow().find('button').should('have.focus');
    };

    it('should focus the slotted element with autofocus when opening via a trigger', () => {
        cy.mount(html`${renderOpenButton()} ${renderConfirmModal()}`);
        cy.injectAxe();

        openModal();
        isDialogVisible();
        shouldFocusButton('keep-editing');
        cy.checkA11y('vl-modal-next');
    });

    it('should not focus the first focusable element before the element with autofocus', () => {
        cy.mount(html`${renderOpenButton()} ${renderConfirmModal()}`);
        cy.getDataCy('discard').then(($el) => $el[0].addEventListener('focusin', cy.stub().as('discardFocusin')));

        openModal();
        isDialogVisible();
        shouldFocusButton('keep-editing');
        cy.get('@discardFocusin').should('not.have.been.called');
    });

    it('should focus the slotted element with autofocus when the open attribute is added', () => {
        cy.mount(renderConfirmModal());

        isDialogHidden();
        cy.getDataCy('modal').invoke('attr', 'open', '');
        isDialogVisible();
        shouldFocusButton('keep-editing');
    });

    it('should focus the slotted element with autofocus when opening via open()', () => {
        cy.mount(renderConfirmModal());

        isDialogHidden();
        cy.getDataCy('modal').then(($el) => ($el[0] as VlModalComponent).open());
        isDialogVisible();
        shouldFocusButton('keep-editing');
    });

    it('should focus the slotted element with autofocus when the modal is open from the start', () => {
        cy.mount(renderConfirmModal({ open: true }));

        isDialogVisible();
        shouldFocusButton('keep-editing');
    });

    it('should move the focus to the element with autofocus once it is rendered', () => {
        cy.mount(
            html`<vl-modal-next id="modal-vt" title-label="Naam wijzigen" open data-cy="modal">
                <button slot="content" data-cy="first-focusable">Hulp</button>
                <vl-button slot="button" autofocus data-cy="save">Bewaren</vl-button>
            </vl-modal-next>`,
        );

        isDialogVisible();
        shouldFocusButton('save');
    });

    it('should focus the first element with autofocus when the modal is open from the start', () => {
        cy.mount(
            html`<vl-modal-next id="modal-vt" title-label="Naam wijzigen" open data-cy="modal">
                <vl-input-field slot="content" id="naam" label="Naam" autofocus data-cy="name"></vl-input-field>
                <button slot="button" autofocus>Bewaren</button>
            </vl-modal-next>`,
        );

        isDialogVisible();
        cy.getDataCy('name').shadow().find('input').should('have.focus');
    });

    it('should focus an element with autofocus in the content slot before one in the button slot', () => {
        cy.mount(
            html`${renderOpenButton()}
                <vl-modal-next id="modal-vt" title-label="Naam wijzigen" data-cy="modal">
                    <div slot="content">
                        <button data-cy="first-focusable">Hulp</button>
                        <vl-input-field id="naam" label="Naam" autofocus data-cy="name"></vl-input-field>
                    </div>
                    <vl-button slot="button" autofocus>Bewaren</vl-button>
                </vl-modal-next>`,
        );

        openModal();
        isDialogVisible();
        cy.getDataCy('name').shadow().find('input').should('have.focus');
    });

    it('should focus the dialog itself when focus-on-modal is set next to an element with autofocus', () => {
        cy.mount(html`${renderOpenButton()} ${renderConfirmModal({ focusOnModal: true })}`);

        openModal();
        isDialogVisible();
        getDialog().should('have.focus');
    });

    it('should focus the first focusable element when the element with autofocus is disabled', () => {
        cy.mount(html`${renderOpenButton()} ${renderConfirmModal({ disabled: true })}`);

        openModal();
        isDialogVisible();
        shouldFocusButton('discard');
    });

    it('should skip an element with autofocus that cannot receive focus', () => {
        cy.mount(
            html`${renderOpenButton()}
                <vl-modal-next id="modal-vt" title-label="Modal" data-cy="modal">
                    <div slot="content" autofocus>
                        Niet focusbaar
                        <input autofocus hidden />
                    </div>
                    <vl-button slot="button" data-cy="first-focusable">Bewaren</vl-button>
                </vl-modal-next>`,
        );

        openModal();
        isDialogVisible();
        shouldFocusButton('first-focusable');
    });

    it('should ignore an element with autofocus in a nested modal', () => {
        cy.mount(
            html`<button modal-open="modal-outer" data-cy="outer-trigger">Open buiten</button>
                <vl-modal-next id="modal-outer" title-label="Buiten" data-cy="modal-outer">
                    <div slot="content">
                        <button modal-open="modal-inner" data-cy="inner-trigger">Open binnen</button>
                        <vl-modal-next id="modal-inner" title-label="Binnen" data-cy="modal-inner">
                            <vl-button slot="button">Eerste</vl-button>
                            <vl-button slot="button" autofocus data-cy="inner-autofocus">Tweede</vl-button>
                        </vl-modal-next>
                    </div>
                </vl-modal-next>`,
        );

        cy.getDataCy('outer-trigger').click();
        cy.getDataCy('modal-outer').shadow().find('dialog').should('have.attr', 'open');
        cy.getDataCy('inner-trigger').should('have.focus');
        cy.getDataCy('inner-trigger').click();
        cy.getDataCy('modal-inner').shadow().find('dialog').should('have.attr', 'open');
        shouldFocusButton('inner-autofocus');
    });

    it('should keep the focus where a vl-open handler moved it', () => {
        cy.mount(html`${renderOpenButton()} ${renderConfirmModal()}`);
        cy.getDataCy('modal').then(($el: JQuery<HTMLElement>) => {
            const discard = $el[0].querySelector<HTMLElement>('[data-cy="discard"]')!;
            $el[0].addEventListener('vl-open', () => discard.focus());
        });

        openModal();
        isDialogVisible();
        shouldFocusButton('discard');
    });

    it('should keep the focus where a vl-open handler moved it when the modal is open from the start', () => {
        const focusHelp = (event: Event) =>
            (event.currentTarget as HTMLElement).querySelector<HTMLElement>('[data-cy="help"]')!.focus();
        cy.mount(
            html`<vl-modal-next id="modal-vt" title-label="Naam wijzigen" open data-cy="modal" @vl-open=${focusHelp}>
                <div slot="content">
                    <button data-cy="first-focusable">Eerste knop</button>
                    <button data-cy="help">Hulp</button>
                </div>
                <vl-button slot="button" autofocus data-cy="save">Bewaren</vl-button>
            </vl-modal-next>`,
        );

        isDialogVisible();
        cy.getDataCy('save').shadow().find('button').should('exist');
        cy.getDataCy('help').should('have.focus');
    });

    it('should keep the focus on the same element when an open modal with an autofocus element is moved', () => {
        cy.mount(
            html`<div data-cy="from">${renderConfirmModal({ open: true })}</div>
                <div data-cy="to"></div>`,
        );
        isDialogVisible();
        shouldFocusButton('keep-editing');
        cy.getDataCy('discard').shadow().find('button').focus();
        cy.getDataCy('modal').then(($el) => {
            cy.$$('[data-cy="to"]')[0].append($el[0]);
        });

        isDialogVisible();
        shouldFocusButton('discard');
    });

    it('should return focus to the trigger after closing a modal with an autofocus element', () => {
        cy.mount(html`<button modal-open="modal-vt" data-cy="native-trigger">Open</button> ${renderConfirmModal()}`);

        cy.getDataCy('native-trigger').click();
        isDialogVisible();
        shouldFocusButton('keep-editing');
        cy.getDataCy('keep-editing').click();
        isDialogHidden();
        cy.getDataCy('native-trigger').should('have.focus');
    });
});
