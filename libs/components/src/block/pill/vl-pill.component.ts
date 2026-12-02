import { BaseLitElement } from '@domg-wc/common';
import { vlAccessibilityStyles, vlResetStyles } from '@domg-wc/styles';
import { html } from 'lit';
import { customElement } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import { createRef, ref } from 'lit/directives/ref.js';
import { vlIconStyles } from '../../atom/icon-style/vl-icon-style.css';
import { vlPillFluxStyles } from './vl-pill.flux-css';
import { TYPE } from './vl-pill.model';

@customElement('vl-pill')
export class VlPillComponent extends BaseLitElement {
    private disabled = false;
    private type = '';
    private closable = false;
    private checkable = false;
    private checked: boolean | undefined;
    private checkboxRef: any;
    private clickable = false;

    constructor() {
        super();
        this.disabled = false;
        this.closable = false;
        this.checkable = false;
        this.clickable = false;
        this.checked = false;
        this.checkboxRef = createRef();
        this.addEventListener('click', this.blockDisabledClick, { capture: true });
        this.addEventListener('click', this.toggleOnClickFromCode);
    }

    private blockDisabledClick = (event: Event) => {
        if (this.clickable && this.disabled) {
            event.stopImmediatePropagation();
        }
    };

    static get styles() {
        return [vlResetStyles, vlIconStyles, vlPillFluxStyles, vlAccessibilityStyles];
    }

    static get properties() {
        return {
            disabled: {
                type: Boolean,
                attribute: 'disabled',
                reflect: true,
            },
            type: {
                type: String,
                attribute: 'type',
                reflect: true,
            },
            closable: {
                type: Boolean,
                attribute: 'closable',
                reflect: true,
            },
            checkable: {
                type: Boolean,
                attribute: 'checkable',
                reflect: true,
            },
            checked: {
                type: Boolean || undefined,
                attribute: 'checked',
                reflect: true,
            },
            clickable: {
                type: Boolean,
                attribute: 'clickable',
                reflect: true,
            },
        };
    }

    private get classes() {
        return {
            'vl-pill': true,
            'vl-pill--disabled': this.disabled,
            'vl-pill--success': this.type === TYPE.SUCCESS,
            'vl-pill--warning': this.type === TYPE.WARNING,
            'vl-pill--error': this.type === TYPE.ERROR,
        };
    }

    // Een echte klik of de spatiebalk loopt via het label of de checkbox en wisselt daar. Een klik vanuit code
    // (pill.click(), een testtool) landt op de host zelf en bereikt het label niet: enkel die wisselt hier.
    private toggleOnClickFromCode = (event: MouseEvent) => {
        const isClickFromCode = !event.isTrusted && event.composedPath()[0] === this;
        if (!this.checkable || this.closable || this.disabled || !isClickFromCode || event.defaultPrevented) {
            return;
        }
        // Meteen na het toevoegen van de pill of na een property-wijziging is de checkbox nog niet bijgewerkt.
        if (this.isUpdatePending) {
            this.performUpdate();
        }
        this.checkboxRef.value?.click();
    };

    updated(changedProperties: any) {
        changedProperties.forEach((oldValue: any, propName: any) => {
            switch (propName) {
                case 'checked':
                    if (this.checkboxRef.value) {
                        this.checkboxRef.value.checked = this.checked;
                    }
                    break;
                default:
                    break;
            }
        });
    }

    render() {
        if (this.closable) {
            return this.renderClosable();
        }

        if (this.checkable) {
            return this.renderCheckable();
        }

        if (this.clickable) {
            return this.renderClickable();
        }

        return this.renderDefault();
    }

    private renderDefault() {
        return html`
            <span class="${classMap(this.classes)}" aria-disabled=${ifDefined(this.disabled ? 'true' : undefined)}>
                <slot></slot>
            </span>
        `;
    }

    private renderClosable() {
        const closableClasses = {
            ...this.classes,
            'vl-pill--closable': this.closable,
        };

        return html`
            <div class="${classMap(closableClasses)}" aria-disabled=${ifDefined(this.disabled ? 'true' : undefined)}>
                <span id="label" class="vl-pill__label"><slot></slot></span>
                <button
                    class="vl-pill__close vl-icon vl-icon--cross"
                    type="button"
                    aria-labelledby="close-text label"
                    ?disabled=${this.disabled}
                    @click=${() => this.dispatchEvent(new CustomEvent('close'))}
                >
                    <span id="close-text" class="vl-visually-hidden">Verwijder</span>
                </button>
            </div>
        `;
    }

    private renderCheckable() {
        const checkableClasses = {
            ...this.classes,
            'vl-pill--checkable': this.checkable,
        };

        return html`
            <label
                class="${classMap(checkableClasses)}"
                for="checkbox"
                aria-disabled=${ifDefined(this.disabled ? 'true' : undefined)}
            >
                <input
                    class="vl-pill--checkable__checkbox"
                    type="checkbox"
                    id="checkbox"
                    name="checkbox"
                    ?disabled=${this.disabled}
                    ?checked=${this.checked}
                    ${ref(this.checkboxRef)}
                    value="checked"
                    @input=${(event: any) => {
                        this.checked = event.target.checked;
                        this.dispatchEvent(
                            new CustomEvent('check', {
                                bubbles: true,
                                composed: true,
                                detail: { checked: this.checked },
                            }),
                        );
                    }}
                />
                <span class="vl-icon vl-icon--check" aria-hidden="true"></span>
                <slot></slot>
            </label>
        `;
    }

    private renderClickable() {
        const clickableClasses = {
            ...this.classes,
            'vl-pill--clickable': this.clickable,
        };

        return html`
            <button
                class="${classMap(clickableClasses)}"
                type="button"
                ?disabled=${this.disabled}
            >
                <slot></slot>
            </button>
        `;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        'vl-pill': VlPillComponent;
    }
}
