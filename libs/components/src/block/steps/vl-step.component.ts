import { BaseLitElement, HeadingLevelController, headingLevelProperty, registerWebComponents } from '@domg-wc/common';
import { VlIconComponent } from '@domg-wc/components/atom';
import { vlLegacyStyles, vlResetStyles } from '@domg-wc/styles';
import { CSSResult, html, PropertyDeclarations, TemplateResult } from 'lit';
import { customElement } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import { html as staticHtml } from 'lit/static-html.js';
import { AccordionController } from '../next/accordion/vl-accordion.controller';
import { vlStepFluxStyles } from './vl-step.flux-css';

@customElement('vl-step')
export class VlStepComponent extends BaseLitElement {
    // Attributen
    private type: string | null = null;
    private toggleable = false;
    private defaultOpen = false;
    headingLevel: string = '3';
    private headingId: string = '';
    private iconAriaLabel: string = '';
    private timelineAriaLabel: string = '';
    public line = false;
    public timeline = false;
    public simpleTimeline = false;
    public lastStepNoLine = false;

    // Properties
    open = false;
    contentRenderer?: (open: boolean) => TemplateResult;

    // Private properties
    private isTitleAnnotationSlotAssigned = true;
    private customCSSStyleSheet = new CSSStyleSheet();
    private accordion = new AccordionController(this, {
        isToggleable: () => this.toggleable,
        dispatchEvents: false,
        onChange: (open) => this.handleToggle(open),
    });
    private heading = new HeadingLevelController(this, '3');

    static {
        registerWebComponents([VlIconComponent]);
    }

    static get styles(): (CSSResult | CSSResult[])[] {
        return [vlResetStyles, vlLegacyStyles, vlStepFluxStyles];
    }

    static get properties(): PropertyDeclarations {
        return {
            type: { type: String, reflect: true },
            toggleable: { type: Boolean, reflect: true },
            defaultOpen: { type: Boolean, attribute: 'default-open', reflect: true },
            headingLevel: headingLevelProperty,
            headingId: { type: String, attribute: 'heading-id' },
            iconAriaLabel: { type: String, attribute: 'icon-aria-label', reflect: true },
            timelineAriaLabel: { type: String, attribute: 'timeline-aria-label', reflect: true },
            open: { type: Boolean, reflect: true, attribute: false },
            contentRenderer: { type: Function, attribute: false },
            isTitleAnnotationSlotAssigned: { attribute: false },
            line: { type: Boolean, attribute: 'line', reflect: true },
            timeline: { type: Boolean, attribute: 'timeline', reflect: true },
            simpleTimeline: { type: Boolean, attribute: 'simple-timeline', reflect: true },
            lastStepNoLine: { type: Boolean, attribute: 'last-step-no-line', reflect: true },
        };
    }

    connectedCallback(): void {
        super.connectedCallback();

        if (this.shadowRoot) {
            this.shadowRoot.adoptedStyleSheets = [...this.shadowRoot.adoptedStyleSheets, this.customCSSStyleSheet];
        }
    }

    updated(): void {
        // if duration slot is empty, remove the ul
        const durationSlot = this.shadowRoot?.querySelector('slot[name="duration"]') as HTMLSlotElement | null;
        if (durationSlot) {
            const assignedNodes = durationSlot.assignedNodes({ flatten: true });
            if (assignedNodes.length === 0) {
                const ulElement = durationSlot.parentElement;
                if (ulElement) {
                    ulElement.remove();
                }
            }
        }
    }

    render(): TemplateResult {
        const stepType = this.type;
        const stepHeaderTemplate = !this.toggleable
            ? this.getStepHeaderTemplate()
            : this.getAccordionStepHeaderTemplate();
        const classes = {
            'vl-step': true,
            [`vl-step--${stepType}`]: !!stepType,
            'vl-step--accordion': this.toggleable,
            'js-vl-accordion': this.toggleable,
            'js-vl-accordion--open': this.toggleable && this.accordion.isExpanded,
            'vl-step--has-line': this.line,
            'vl-step--timeline': this.timeline,
            'vl-step--timeline-simple': this.simpleTimeline,
            'vl-step--last-step-no-line': this.lastStepNoLine,
        };

        const contentTemplate = this.contentRenderer
            ? this.contentRenderer(this.open)
            : html`<slot name="content"></slot>`;

        return html`
            <li role="listitem" class=${classMap(classes)}>
                <div class="vl-step__container">
                    <div
                        class="vl-step__icon"
                        aria-label=${ifDefined(
                            this.iconAriaLabel
                                ? this.iconAriaLabel
                                : this.timelineAriaLabel
                                  ? this.timelineAriaLabel
                                  : undefined,
                        )}
                        role=${ifDefined(this.iconAriaLabel ? 'img' : this.timelineAriaLabel ? 'text' : undefined)}
                    >
                        <slot name="icon" aria-hidden="true"></slot>
                        <span class="vl-step__icon__sub" aria-hidden="true">
                            <slot name="sub-icon"></slot>
                        </span>
                    </div>
                    <div class="vl-step__wrapper">
                        ${stepHeaderTemplate}
                        <div
                            id="content"
                            class="vl-step__content-wrapper"
                            hidden=${ifDefined(this.accordion.contentHidden)}
                            @beforematch=${this.accordion.handleBeforeMatch}
                        >
                            <div class="vl-step__content">${contentTemplate}</div>
                            <ul class="vl-step__duration-list">
                                <slot name="duration"></slot>
                            </ul>
                        </div>
                    </div>
                </div>
            </li>
        `;
    }

    setCustomStyles(customCSS: string) {
        this.customCSSStyleSheet.replaceSync(customCSS);
    }

    protected firstUpdated(changedProperties: Map<PropertyKey, unknown>): void {
        super.firstUpdated(changedProperties);

        if (this.toggleable && this.defaultOpen) {
            this.accordion.show();
        }

        const titleAnnotationSlot = this.shadowRoot?.querySelector(
            'slot[name="title-annotation"]',
        ) as HTMLSlotElement | null;
        this.isTitleAnnotationSlotAssigned =
            (titleAnnotationSlot && titleAnnotationSlot.assignedNodes().length > 0) || false;
    }

    private handleToggle(open: boolean): void {
        this.dispatchEvent(
            new CustomEvent('vl-on-toggle', {
                detail: {
                    open,
                },
            }),
        );
    }

    private getStepHeaderTemplate(): TemplateResult {
        const stepHeaderTitleTemplate = this.getStepHeaderTitleTemplate();

        return html` <div class="vl-step__header">${stepHeaderTitleTemplate}</div>`;
    }

    private getAccordionStepHeaderTemplate(): TemplateResult {
        const stepHeaderTitleTemplate = this.getStepHeaderTitleTemplate();

        // De kop staat buiten de knop, zodat hij als kop in de structuur van de pagina meetelt. De klik hangt aan de
        // header, zodat de klikzone gelijk blijft en inhoud in de slots haar eigen klik en hover houdt.
        return html`
            <div class="vl-step__header" @click=${() => this.accordion.toggle()}>
                ${stepHeaderTitleTemplate}
                <button
                    class="vl-step__toggle js-vl-accordion__toggle"
                    aria-expanded="${this.accordion.isExpanded}"
                    aria-controls="content"
                    aria-labelledby="vl-step-title"
                    aria-describedby="vl-step-subtitle"
                >
                    <div class="vl-step__header__info" aria-hidden="true">
                        <vl-icon class="vl-step__accordion-toggle" icon="nav-down"></vl-icon>
                    </div>
                </button>
            </div>
        `;
    }

    private getStepHeaderTitleTemplate(): TemplateResult {
        const titleContent = html`
            <slot name="title"></slot>
            ${this.isTitleAnnotationSlotAssigned
                ? html`
                      <span class="vl-step__title__annotation">
                          <slot name="title-annotation"></slot>
                      </span>
                  `
                : ''}
        `;

        const tag = this.heading.tag;
        const headingTemplate = staticHtml`<${tag} class="vl-step__title" id=${ifDefined(this.headingId || undefined)}><span id="vl-step-title">${titleContent}</span></${tag}>`;

        return html`
            <div class="vl-step__header__titles">
                ${headingTemplate}
                <p class="vl-step__subtitle" id="vl-step-subtitle">
                    <slot name="subtitle"></slot>
                </p>
            </div>
        `;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        'vl-step': VlStepComponent;
    }
}
