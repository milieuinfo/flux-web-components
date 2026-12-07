import { BaseLitElement } from '@domg-wc/common';
import { vlAccessibilityStyles } from '@domg-wc/styles';
import { html, PropertyDeclarations, PropertyValues, TemplateResult } from 'lit';
import { customElement, query } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import { progressBarDefaults } from './vl-progress-bar.defaults';
import { vlProgressBarFluxStyles } from './vl-progress-bar.flux-css';

// lib.dom van TypeScript 5.4 kent ARIA element reflection nog niet
type AriaLabelledByElementsHost = Element & { ariaLabelledByElements: Element[] | null };

const supportsAriaLabelledByElements = (element: Element): element is AriaLabelledByElementsHost =>
    'ariaLabelledByElements' in element;

@customElement('vl-progress-bar')
export class VlProgressBarComponent extends BaseLitElement {
    private value = progressBarDefaults.value;
    private label = progressBarDefaults.label;
    private labelledby = progressBarDefaults.labelledby;
    private statusText = progressBarDefaults.statusText;
    private indeterminate = progressBarDefaults.indeterminate;
    private error = progressBarDefaults.error;
    private success = progressBarDefaults.success;

    @query('.vl-progress-bar')
    private progressBarElement!: HTMLDivElement;

    @query('.vl-progress-bar__progress')
    private progressElement!: HTMLDivElement;

    static get styles() {
        return [vlProgressBarFluxStyles, vlAccessibilityStyles];
    }

    static get properties(): PropertyDeclarations {
        return {
            value: {
                type: Number,
                attribute: 'value',
                reflect: true,
            },
            label: {
                type: String,
                attribute: 'label',
            },
            labelledby: {
                type: String,
                attribute: 'labelledby',
            },
            statusText: {
                type: String,
                attribute: 'status-text',
            },
            indeterminate: {
                type: Boolean,
                attribute: 'indeterminate',
                reflect: true,
            },
            error: {
                type: Boolean,
                attribute: 'error',
                reflect: true,
            },
            success: {
                type: Boolean,
                attribute: 'success',
                reflect: true,
            },
        };
    }

    connectedCallback(): void {
        super.connectedCallback();

        if (!this.label && !this.labelledby) {
            console.warn('Het invullen van `label` of `labelledby` is verplicht voor de toegankelijkheid.');
        }
        if (this.label && this.labelledby) {
            console.warn('De attributen `label` en `labelledby` mogen niet beiden ingevuld zijn.');
        }
    }

    private get classes() {
        return {
            'vl-progress-bar': true,
            'vl-progress-bar--indeterminate': this.indeterminate,
            'vl-progress-bar--error': this.error,
            'vl-progress-bar--success': this.success,
        };
    }

    private get progressValue(): string | undefined {
        if (this.indeterminate) return undefined;
        return Math.max(0, Math.min(100, this.value)).toFixed(0);
    }

    // success vóór error, zodat de aangekondigde uitkomst dezelfde is als de getoonde wanneer een afnemer beide zet
    private get outcomeText(): string | undefined {
        if (this.success) return this.statusText || 'Voltooid';
        if (this.error) return this.statusText || 'Mislukt';
        return undefined;
    }

    protected updated(changedProperties: PropertyValues): void {
        super.updated(changedProperties);

        // via CSSOM i.p.v. een style-binding: die blokkeert een strikte CSP (style-src-attr);
        // leegmaken bij indeterminate is nodig zodat de breedte uit de stylesheet weer geldt
        this.progressElement.style.width = this.indeterminate ? '' : `${this.progressValue}%`;

        this.syncAccessibleName();
    }

    // Het id uit `labelledby` verwijst naar de light DOM van de afnemer, terwijl een aria-labelledby op een element
    // in de shadow root enkel binnen die root zoekt. Element reflection mag wel over de shadow-grens verwijzen en
    // houdt de naam gelijk met de zichtbare tekst; waar die ontbreekt blijft de gekopieerde tekst over.
    private syncAccessibleName(): void {
        const hostScope = this.getRootNode() as ParentNode;
        const labelElement = this.labelledby ? hostScope.querySelector(`#${CSS.escape(this.labelledby)}`) : null;

        if (supportsAriaLabelledByElements(this.progressBarElement)) {
            this.progressBarElement.ariaLabelledByElements = labelElement ? [labelElement] : null;
        }

        this.progressBarElement.ariaLabel = labelElement?.textContent?.trim() || this.label || 'Voortgang';
    }

    // De statusregio staat buiten de progressbar: die rol heeft presentational children, dus tekst erin bereikt een
    // screenreader niet. Ze blijft altijd staan, want een live regio die pas samen met zijn tekst verschijnt, wordt
    // niet aangekondigd.
    render(): TemplateResult {
        return html`
            <div
                class=${classMap(this.classes)}
                role="progressbar"
                aria-valuenow=${ifDefined(this.progressValue)}
                aria-describedby=${ifDefined(this.outcomeText ? 'status' : undefined)}
            >
                <div class="vl-progress-bar__track">
                    <div class="vl-progress-bar__progress"></div>
                </div>
            </div>
            <span id="status" class="vl-visually-hidden" role="status">${this.outcomeText ?? ''}</span>
        `;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        'vl-progress-bar': VlProgressBarComponent;
    }
}
