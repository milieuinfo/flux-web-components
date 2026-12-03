import { BaseLitElement, ICON_PLACEMENT, webComponent } from '@domg-wc/common';
import { CSSResult, html, LitElement, nothing, PropertyDeclarations, PropertyValues, TemplateResult } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { classMap } from 'lit/directives/class-map.js';
import { vlIconStyles } from '../icon-style/vl-icon-style.css';
import { vlLinkIconStyles } from '../link-style/vl-link-icon-style.css';
import { vlLinkStyles } from '../link-style/vl-link-style.css';
import { buttonAsLinkStyles } from './vl-button-as-link.css';
import { linkDefaults } from './vl-link.defaults';
import { vlLinkFluxStyles } from './vl-link.flux-css';

// lib.dom van TypeScript 5.4 kent ARIA element reflection nog niet
type AriaControlsElementsHost = Element & { ariaControlsElements: Element[] | null };

const supportsAriaControlsElements = (element: Element): element is AriaControlsElementsHost =>
    'ariaControlsElements' in element;

@webComponent('vl-link')
export class VlLinkComponent extends BaseLitElement {
    private href = linkDefaults.href;
    private label = linkDefaults.label;
    private bold = linkDefaults.bold;
    private small = linkDefaults.small;
    private large = linkDefaults.large;
    private error = linkDefaults.error;
    private external = linkDefaults.external;
    private download: string | null = linkDefaults.download;
    private icon = linkDefaults.icon;
    private iconPlacement = linkDefaults.iconPlacement;
    private buttonAsLink = linkDefaults.buttonAsLink;
    private type = linkDefaults.type;

    /** Ids, gescheiden door spaties, van de inhoud die de link in- of uitklapt. */
    ariaControls: string | null = null;

    static shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true };

    constructor() {
        super();
        this.addEventListener('click', this.handleHostClick);
    }

    static get styles(): CSSResult[] {
        return [vlLinkFluxStyles, vlLinkStyles(), vlLinkIconStyles, buttonAsLinkStyles, vlIconStyles];
    }

    static get properties(): PropertyDeclarations {
        return {
            href: { type: String },
            label: { type: String },
            bold: { type: Boolean },
            error: { type: Boolean },
            small: { type: Boolean },
            large: { type: Boolean },
            external: { type: Boolean },
            download: { type: String },
            icon: { type: String },
            iconPlacement: { type: String, attribute: 'icon-placement' },
            buttonAsLink: { type: Boolean, attribute: 'button-as-link' },
            type: { type: String },
            // overschaduwen de native ARIAMixin-accessors zodat een gewijzigde waarde een render triggert
            ariaCurrent: { type: String, attribute: 'aria-current', reflect: true },
            ariaExpanded: { type: String, attribute: 'aria-expanded', reflect: true },
            ariaControls: { type: String, attribute: 'aria-controls', reflect: true },
        };
    }

    render(): TemplateResult {
        const classes = {
            bold: this.bold,
            error: this.error,
            small: this.small,
            large: this.large,
        };
        const target = this.external ? '_blank' : nothing;
        const rel = this.external ? 'noopener noreferrer nofollow' : nothing;
        return !this.buttonAsLink
            ? html`
                  <a
                      class=${classMap(classes)}
                      href=${this.href}
                      target=${target}
                      rel=${rel}
                      download=${ifDefined(this.download ?? undefined)}
                      part="link"
                      aria-label=${this.label || nothing}
                      aria-current=${this.ariaCurrent || nothing}
                      aria-expanded=${this.ariaExpanded || nothing}
                      aria-haspopup=${ifDefined(
                          this.hasAttribute('aria-haspopup')
                              ? (this.getAttribute('aria-haspopup') as
                                    | 'false'
                                    | 'true'
                                    | 'menu'
                                    | 'listbox'
                                    | 'tree'
                                    | 'grid'
                                    | 'dialog')
                              : undefined
                      )}
                      @click=${this.handleClick}
                  >
                      ${this.renderContent()}
                  </a>
              `
            : html`
                  <button
                      class="vl-button-as-link ${classMap(classes)}"
                      type=${this.type}
                      part="button"
                      aria-label=${this.label || nothing}
                      aria-current=${this.ariaCurrent || nothing}
                      aria-expanded=${this.ariaExpanded || nothing}
                      aria-haspopup=${ifDefined(
                          this.hasAttribute('aria-haspopup')
                              ? (this.getAttribute('aria-haspopup') as
                                    | 'false'
                                    | 'true'
                                    | 'menu'
                                    | 'listbox'
                                    | 'tree'
                                    | 'grid'
                                    | 'dialog')
                              : undefined
                      )}
                  >
                      ${this.renderContent()}
                  </button>
              `;
    }

    protected updated(changedProperties: PropertyValues): void {
        super.updated(changedProperties);

        // bij elke update, niet enkel als aria-controls wijzigt: het interne element kan vervangen zijn
        // (button-as-link) en het doel wordt vaak pas samen met een aria-expanded wijziging gerenderd
        this.syncAriaControlsElements();
    }

    // De ids uit aria-controls kopiëren naar het interne element werkt niet: een id wordt enkel in de eigen shadow
    // root gezocht. Element reflection mag wel verwijzen naar een element in de scope van de host.
    private syncAriaControlsElements(): void {
        const innerElement = this.renderRoot.querySelector('a, button');
        if (!innerElement || !supportsAriaControlsElements(innerElement)) {
            return;
        }

        const hostScope = this.getRootNode();
        const controlledElements = (this.ariaControls ?? '')
            .split(/\s+/)
            .filter(Boolean)
            .map((id) => hostScope.querySelector(`#${CSS.escape(id)}`))
            .filter((element): element is Element => element !== null);

        innerElement.ariaControlsElements = controlledElements.length ? controlledElements : null;
    }

    private handleHostClick = (): void => {
        if (this.buttonAsLink) {
            this.handleClick();
        }
    };

    private handleClick(): void {
        this.dispatchEvent(new CustomEvent('vl-click', { bubbles: true, composed: true }));
    }

    private renderContent(): TemplateResult {
        const positionIconBefore = this.iconPlacement !== ICON_PLACEMENT.AFTER;
        const before = positionIconBefore ? this.renderIcon() : nothing;
        const after = !positionIconBefore ? this.renderIcon() : nothing;

        // Inline wrapper bij externe links: anders is het external icon een aparte
        // flex-child die bij wrappende tekst los rechts hangt i.p.v. na het laatste woord.
        return this.external
            ? html`${before}<span class="vl-link__content"
                      ><slot></slot>${after}${this.renderExternalIcon()}${this.renderNewWindowHint()}</span
                  >`
            : html`${before}<slot></slot>${after}`;
    }

    private renderIcon(): TemplateResult | typeof nothing {
        const beforeClass = !this.buttonAsLink ? 'vl-icon--right-margin' : 'vl-link__icon--before';
        const afterClass = !this.buttonAsLink ? 'vl-icon--left-margin' : 'vl-link__icon--after';
        const classes = {
            'vl-icon': true,
            [`vl-icon--${this.icon}`]: true,
            'vl-link__icon': this.buttonAsLink,
            [beforeClass]: this.iconPlacement === 'before',
            [afterClass]: this.iconPlacement === 'after',
        };

        return this.icon ? html`<span class=${classMap(classes)} part="icon" aria-hidden="true"></span>` : nothing;
    }

    private renderExternalIcon(): TemplateResult {
        return html`<span class="vl-icon vl-icon--external vl-icon--after" part="icon" aria-hidden="true"></span>`;
    }

    private renderNewWindowHint(): TemplateResult | typeof nothing {
        // een button-as-link opent geen nieuw venster
        // een gezet label zet ook het aria-label en vervangt de volledige accessible name
        //  -> de consumer bepaalt in dat geval zelf de bewoording
        return !this.buttonAsLink && !this.label
            ? html`<span class="vl-link__new-window-hint"> (opent in een nieuw venster)</span>`
            : nothing;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        'vl-link': VlLinkComponent;
    }
}
