import { findElementsThroughShadowRoot, isSafari } from '@domg-wc/common';
import {
    arrow,
    computePosition,
    flip,
    Middleware,
    offset,
    platform,
    shift,
    size,
    Strategy,
    type Placement,
} from '@floating-ui/dom';
import { offsetParent } from 'composed-offset-position';
import { LitElement, ReactiveController, ReactiveElement } from 'lit';
import { POPOVER_ARIA_TYPE, POPOVER_TYPE } from './vl-popover.model';

export type FloatingControllerOptions = {
    reference: string;
    trigger: string;
    placement: Placement;
    distance: number;
    showDelay: number;
    hideDelay: number;
    hideOnClick: boolean;
    strategy: Strategy;
    maxHeight: string;
    type: POPOVER_TYPE;
    // Een tooltip kan dienst doen als "label" van de trigger knop of als extra "description" voor de trigger
    ariaType?: POPOVER_ARIA_TYPE;
};

interface FloatingElement extends LitElement {
    open: boolean;
    hide: () => void;
    show: () => void;
    toggle: () => void;
}

// ARIA element reflection zit nog niet in de DOM-typings van TypeScript 5.4.
type AriaDescribedByTarget = HTMLElement & { ariaDescribedByElements: Element[] | null };

// Het element binnen de trigger dat de focus krijgt: bij vl-button is dat de button of de cta-link in zijn shadow root.
const FOCUSABLE_TRIGGER_SELECTOR = 'button, a[href], [role="button"]';

export default class FloatingController implements ReactiveController {
    private host: FloatingElement;
    private hoverTimeout = 0;
    private options!: FloatingControllerOptions;
    private hostHover = false;
    private ignoreNextClick = false;
    private ignoreFocusIn = false;
    // Met trigger="click hover" opent hover de popover vlak voor de klik; die klik mag hem dan niet meteen sluiten.
    private openedByHover = false;
    private listenedReference: HTMLElement | undefined = undefined;
    private listenedTrigger: HTMLElement | undefined = undefined;

    constructor(host: FloatingElement, options: FloatingControllerOptions) {
        this.setOptions(options);
        this.host = host;
        this.host.addController(this);
    }

    get isTooltip() {
        return this.options.type === POPOVER_TYPE.TOOLTIP;
    }

    hostConnected(): void {
        this.addEventListeners();
        // Een open popover die opnieuw in de DOM komt (bv. verplaatst), krijgt zijn document-listeners terug.
        this.syncDocumentListeners();
        if (!this.host.id) {
            this.host.id = `popover-${Math.random().toString().substring(2, 10)}`;
        }
        if (this.isTooltip) {
            this.host.shadowRoot?.querySelector('.popover-content')?.setAttribute('role', 'tooltip');
            // een tooltip met aria-hidden herhaalt de naam van zijn trigger: als beschrijving zou die twee keer voorgelezen worden
            if (
                this.options.ariaType === POPOVER_ARIA_TYPE.DESCRIPTION &&
                this.host.getAttribute('aria-hidden') !== 'true'
            ) {
                this.addAttributeToTrigger('aria-describedby', this.host.id);
                this.describeFocusableTrigger();
            } else if (
                this.options.ariaType === POPOVER_ARIA_TYPE.LABEL &&
                !this.getReferenceElement()?.hasAttribute('aria-label')
            ) {
                this.addAttributeToTrigger('aria-labelledby', this.host.id);
            }
        } else {
            // Geen aria-haspopup: de popover is een disclosure (knop + aria-expanded), geen ARIA-menu met pijltoetsen.
            this.addAttributeToTrigger('aria-controls', this.host.id);
        }
    }

    hostDisconnected(): void {
        // De retry van handleMouseOut blijft anders doorlopen zolang de trigger de focus heeft, ook na het verwijderen.
        clearTimeout(this.hoverTimeout);
        this.removeEventListeners();
    }

    // For popovers that are not tooltips, we need to distinguish between the reference element itself and the trigger button
    // The trigger button:
    // - captures the events
    // - is the button on which we need to set the aria attributes and the event listeners
    // The reference element:
    // - is the element that is used to position the popover
    // - captures the keydown event to close the popover on 'Escape'
    // They are the same element if the reference element is a button
    get triggerButton(): HTMLElement {
        if (this.isTooltip) {
            // For tooltips, if the reference element is not a button, we can use the reference element itself as the trigger
            return this.referenceElement;
        }

        if (this.referenceElement instanceof HTMLButtonElement) {
            return this.referenceElement;
        }

        if (this.referenceElement instanceof HTMLElement && this.referenceElement.getAttribute('role') === 'button') {
            return this.referenceElement;
        }

        // If the reference element is not a button, then find the first button within the reference element.
        // This is necessary to place the aria attributes. These must be on the button itself.
        const firstButton: HTMLElement | null =
            this.referenceElement.querySelector<HTMLButtonElement>('button') ||
            this.referenceElement.shadowRoot?.querySelector<HTMLButtonElement>('button') ||
            this.referenceElement.querySelector<HTMLElement>('[role="button"]') ||
            this.referenceElement.shadowRoot?.querySelector<HTMLElement>('[role="button"]') ||
            null;

        if (!firstButton) {
            const message = `Het referentie element (#${this.options.reference}) bevat geen button. Gebruik een button of pas \`role="button"\` correct toe (https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/button_role).`;
            console.warn(this.host.tagName, message);
            return this.referenceElement;
        }

        return firstButton;
    }

    get referenceElement(): HTMLElement {
        return this.getReferenceElement();
    }

    getReferenceElement(): HTMLElement {
        const referenceId = `#${this.options.reference}`;
        const hostRootNode = this.host.getRootNode() as Element;
        const referenceElement =
            hostRootNode.querySelector<HTMLElement>(referenceId) || document.querySelector<HTMLElement>(referenceId);

        if (!referenceElement) {
            const message = `Het referentie element (#${this.options.reference}) kon niet gevonden worden.`;
            console.warn(this.host.tagName, message);
            // Fallback to the parent element of the host if the reference element is not found
            return this.host.parentElement as HTMLElement;
        }

        return referenceElement;
    }

    private getArrowElement(): HTMLElement {
        return this.host.shadowRoot!.querySelector('i#popover-arrow')!;
    }

    private getScrollElement(): HTMLElement | null {
        return this.host.shadowRoot?.querySelector('.popover-scroll') ?? null;
    }

    private buildMiddlewares(): Middleware[] {
        return [
            // https://floating-ui.com/docs/offset
            // offset() should generally be placed at the beginning of your middleware array.
            offset(this.options.distance),
            // https://floating-ui.com/docs/flip
            flip(),
            // https://floating-ui.com/docs/shift
            shift(),
            // https://floating-ui.com/docs/size
            // size() na flip(), zodat de beschikbare hoogte voor de uiteindelijk gekozen kant wordt gemeten.
            size({
                padding: 16,
                apply: ({ availableHeight }) => {
                    this.applyMaxHeight(availableHeight);
                },
            }),
            // https://floating-ui.com/docs/arrow
            // arrow() should generally be placed toward the end of your middleware array, after shift().
            arrow({ element: this.getArrowElement(), padding: 8 }),
        ];
    }

    async updatePosition(): Promise<void> {
        // vóór computePosition: Floating UI leidt het offsetParent af van de position van de popover
        this.host.style.position = this.options.strategy;
        const { x, y, placement, middlewareData } = await computePosition(this.referenceElement, this.host, {
            placement: this.options.placement,
            strategy: this.options.strategy,
            middleware: this.buildMiddlewares(),
            platform: {
                ...platform,
                getOffsetParent: (element) => platform.getOffsetParent(element, offsetParent),
            },
        });

        Object.assign(this.host.style, {
            left: `${x}px`,
            top: `${y}px`,
        });

        const staticSide = { top: 'bottom', right: 'left', bottom: 'top', left: 'right' }[placement.split('-')[0]];

        if (middlewareData.arrow && this.getArrowElement()) {
            const { x, y } = middlewareData.arrow;
            Object.assign(this.getArrowElement().style, {
                left: x != null ? `${x}px` : '',
                top: y != null ? `${y}px` : '',
                [staticSide!]: `${-this.getArrowElement().offsetWidth / 2}px`,
            });
        }

        this.updateScrollableState();
    }

    // Beperkt de inhoud op het minimum van het optionele max-height attribuut en de beschikbare viewport-ruimte.
    private applyMaxHeight(availableHeight: number): void {
        const scrollElement = this.getScrollElement();
        if (!scrollElement) return;

        const available = `${Math.max(0, Math.round(availableHeight))}px`;
        const maxHeight = this.options.maxHeight;
        scrollElement.style.maxHeight = maxHeight ? `min(${maxHeight}, ${available})` : available;
    }

    // Zorgt dat de focus op het scrollable-element (of op het eerste kind erin) kan komen - WCAG 2.1.1.
    private updateScrollableState(): void {
        const scrollElement = this.getScrollElement();
        if (!scrollElement) return;

        const isScrollable = scrollElement.scrollHeight > scrollElement.clientHeight;
        if (isScrollable && !this.hasFocusableContent(scrollElement)) {
            scrollElement.setAttribute('tabindex', '0');
        } else {
            scrollElement.removeAttribute('tabindex');
        }
    }

    private hasFocusableContent(scrollElement: HTMLElement): boolean {
        return (
            findElementsThroughShadowRoot(
                scrollElement,
                'a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])',
            ).length > 0
        );
    }

    setOptions(options: FloatingControllerOptions): void {
        this.options = options;
    }

    show(): void {
        this.host.show();
    }

    hide(): void {
        this.openedByHover = false;
        this.host.hide();
    }

    // De host meldt elke wijziging van `open`, ook die via het open-attribuut of een `.open` van de consumer. Daardoor
    // hangen de document-listeners altijd aan een open popover en blijven ze nooit achter op een gesloten popover.
    syncDocumentListeners(): void {
        if (this.host.open) {
            document.addEventListener('click', this.handleClickOutside, true);
            document.addEventListener('keydown', this.handleDocumentKeyDown);
        } else {
            this.removeDocumentListeners();
        }
    }

    private removeDocumentListeners(): void {
        document.removeEventListener('click', this.handleClickOutside, true);
        document.removeEventListener('keydown', this.handleDocumentKeyDown);
    }

    toggle(): void {
        if (this.host.open) {
            this.hide();
        } else {
            this.show();
        }
    }

    private addEventListeners(): void {
        // onthouden: een losgekoppelde popover in een shadow root vindt zijn referentie-element niet meer terug
        this.listenedReference = this.referenceElement;
        this.listenedTrigger = this.triggerButton;
        this.listenedReference.addEventListener('keydown', this.handleKeyDown);

        if (this.hasTrigger('click')) {
            this.listenedTrigger.addEventListener('click', this.handleClick);
        }
        if (this.options.hideOnClick) {
            this.host.addEventListener('click', this.handleHideOnClick);
        }

        if (this.hasTrigger('hover')) {
            this.listenedTrigger.addEventListener('mouseover', this.handleMouseOver);
            this.listenedTrigger.addEventListener('mouseout', this.handleMouseOut);
        }

        this.host.addEventListener('mouseover', this.handleHostMouseOver);
        this.host.addEventListener('mouseout', this.handleHostMouseOut);

        if (this.hasTrigger('focus')) {
            // Show the popover/tooltip on focus
            this.listenedTrigger.addEventListener('focusin', this.handleFocusIn, true);
        }
        // Hide the popover/tooltip on focusout (also without the "focus" trigger)
        // This makes sure the popover doesn't stay open when opening another popover
        this.listenedTrigger.addEventListener('focusout', this.handleFocusOut, true);

        this.host.addEventListener('focusout', this.handleHostFocusOut);
        this.host.addEventListener('keydown', this.handleKeyDown);

        window.addEventListener('resize', this.handleResize);
    }

    private removeEventListeners(): void {
        this.listenedReference?.removeEventListener('keydown', this.handleKeyDown);

        if (this.hasTrigger('click')) {
            this.listenedTrigger?.removeEventListener('click', this.handleClick);
        }
        this.host.removeEventListener('click', this.handleHideOnClick);

        if (this.hasTrigger('hover')) {
            this.listenedTrigger?.removeEventListener('mouseover', this.handleMouseOver);
            this.listenedTrigger?.removeEventListener('mouseout', this.handleMouseOut);
        }

        this.host.removeEventListener('mouseover', this.handleHostMouseOver);
        this.host.removeEventListener('mouseout', this.handleHostMouseOut);

        if (this.hasTrigger('focus')) {
            this.listenedTrigger?.removeEventListener('focusin', this.handleFocusIn, true);
        }
        this.listenedTrigger?.removeEventListener('focusout', this.handleFocusOut, true);
        this.listenedReference = undefined;
        this.listenedTrigger = undefined;

        this.host.removeEventListener('focusout', this.handleHostFocusOut);
        this.host.removeEventListener('keydown', this.handleKeyDown);
        this.removeDocumentListeners();

        window.removeEventListener('resize', this.handleResize);
    }

    private hasTrigger(trigger: string): boolean {
        return this.options.trigger.includes(trigger);
    }

    private handleClick = (): void => {
        if (this.ignoreNextClick) {
            this.ignoreNextClick = false;
            return;
        }
        if (this.openedByHover && this.host.open) {
            this.openedByHover = false;
            return;
        }

        this.host.toggle();
    };

    private handleHideOnClick = (): void => {
        this.hideAndRestoreFocus();
    };

    // Sluit de popover; stond de focus erin, dan gaat ze terug naar de trigger (WCAG 2.4.3).
    // Heeft een handler de focus al elders gezet, dan staat ze niet meer in de popover en blijft ze daar.
    private hideAndRestoreFocus(): void {
        const focusWasInside = this.host.matches(':focus-within');
        this.hide();
        if (focusWasInside) {
            // focus() vuurt focusin synchroon; zonder deze vlag opent trigger="focus" de popover meteen opnieuw.
            this.ignoreFocusIn = true;
            this.triggerButton.focus();
            this.ignoreFocusIn = false;
        }
    }

    private handleMouseOver = (): void => {
        clearTimeout(this.hoverTimeout);
        this.hoverTimeout = window.setTimeout(() => {
            // Een muis vuurt meerdere mouseovers over de knop; enkel de mouseover die de popover opent, telt.
            if (!this.host.open) this.openedByHover = true;
            this.show();
        }, this.options.showDelay);
    };

    // WCAG 1.4.13: inhoud die bij hover opent, blijft staan zolang de toetsenbordfocus in de trigger of de focus in de
    // popover staat; ze sluit dan met focusout of Escape. Een muisklik geeft de trigger ook focus, maar dan sluit de
    // popover gewoon bij mouseout. Bij een trigger als vl-button ligt de echte focus in zijn shadow root.
    private get hasFocus(): boolean {
        const trigger = this.triggerButton;
        const focused = trigger.shadowRoot?.activeElement ?? trigger;
        return focused.matches(':focus-visible, :has(:focus-visible)') || this.host.matches(':focus-within');
    }

    private handleMouseOut = (): void => {
        clearTimeout(this.hoverTimeout);
        this.hoverTimeout = window.setTimeout(
            () => {
                // Al gesloten (Escape, focusout): stop met controleren.
                if (!this.host.open) return;
                // Een klik heeft de popover vastgezet: hij sluit met een klik, een klik buiten of Escape.
                if (this.hasTrigger('click') && !this.openedByHover) return;
                if (!this.hostHover && !this.hasFocus) this.hide();
                else this.handleMouseOut();
            },
            // A minimum delay of 100ms is added to prevent the popover from hiding too quickly when moving the mouse from the reference to the popover.
            this.options.hideDelay > 100 ? this.options.hideDelay : 100,
        );
    };

    private handleHostMouseOver = (): void => {
        this.hostHover = true;
    };

    private handleHostMouseOut = (): void => {
        this.hostHover = false;
    };

    private handleFocusIn = (): void => {
        if (this.ignoreFocusIn) return;
        this.show();
        // Ignore the next click coming from the same event
        this.ignoreNextClick = true;
    };

    private handleFocusOut = (): void => {
        setTimeout(() => {
            if (!this.host.matches(':focus') && !this.host.matches(':focus-within')) {
                this.hide();
            }
        }, 100);
    };

    private handleHostFocusOut = ({ relatedTarget }: FocusEvent): void => {
        if (isSafari && relatedTarget instanceof HTMLElement && this.host.contains(relatedTarget)) {
            // In Safari, tabbing from one popover-action to another triggers the focusout event.
            // As a result the popover closes when you tab from one action to another, which would make any action but
            // the first one unreachable using the keyboard. If the focus stays within the popover, we don't hide it.
            return;
        }
        if (!this.host.matches(':focus-within')) {
            this.hide();
        }
    };

    private handleClickOutside = (e: MouseEvent): void => {
        const path = e.composedPath();
        if (path.includes(this.referenceElement)) return;
        if (path.includes(this.triggerButton)) return;
        if (path.includes(this.host)) return;

        this.host.blur();
        this.hide();
    };

    private handleKeyDown = (event: KeyboardEvent): void => {
        if (this.host.open && event.key === 'Escape') {
            event.stopPropagation();
            this.hideAndRestoreFocus();
        }
    };

    // WCAG 1.4.13: inhoud die bij hover opent, sluit je met Escape, ook als de focus ergens anders staat. Staat de focus
    // in de trigger of de popover, dan handelt handleKeyDown het al af en stopt het event. Hier geen stopPropagation:
    // een ander component dat Escape op document of window opvangt, blijft het krijgen.
    private handleDocumentKeyDown = (event: KeyboardEvent): void => {
        if (this.host.open && event.key === 'Escape') {
            this.hideAndRestoreFocus();
        }
    };

    private handleResize = (): void => {
        if (this.host.open) {
            this.hide();
        }
    };

    private addAttributeToTrigger(attribute: string, value: string): void {
        if (!this.triggerButton.hasAttribute(attribute)) {
            this.triggerButton.setAttribute(attribute, value);
        }
    }

    // Een IDREF resolveert niet over de shadow-grens, dus het aria-describedby op de trigger-host bereikt het focusbare
    // element in zijn shadow root niet. Element reflection mag wel van een shadow tree naar een voorouder-tree
    // verwijzen; browsers zonder die API krijgen de tekst via aria-description.
    // Een trigger die later in de DOM staat of later geregistreerd wordt, heeft zijn shadow root nog niet gerenderd.
    private async describeFocusableTrigger(): Promise<void> {
        const reference = this.referenceElement;
        if (reference.localName.includes('-')) {
            await customElements.whenDefined(reference.localName);
        }
        await (reference as Partial<ReactiveElement>).updateComplete;

        const focusableTrigger = reference.shadowRoot?.querySelector<HTMLElement>(FOCUSABLE_TRIGGER_SELECTOR);

        if (!focusableTrigger) {
            return;
        }

        if ('ariaDescribedByElements' in focusableTrigger) {
            (focusableTrigger as AriaDescribedByTarget).ariaDescribedByElements = [this.host];
        } else {
            const description = this.host.textContent?.trim();
            if (description) {
                focusableTrigger.setAttribute('aria-description', description);
            }
        }
    }

    public setExpanded = (expanded: boolean): void => {
        if (!this.isTooltip) {
            this.triggerButton.setAttribute('aria-expanded', expanded ? 'true' : 'false');
        }
    };
}
