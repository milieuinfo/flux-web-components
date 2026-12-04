import { BaseLitElement, webComponent } from '@domg-wc/common';
import { doormatDefaults } from './vl-doormat.defaults';
import { CSSResult, html, nothing, PropertyDeclarations, TemplateResult } from 'lit';
import { state } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { vlIconStyles } from '../../atom/icon-style/vl-icon-style.css';
import { vlLinkStyles } from '../../atom/link-style/vl-link-style.css';
import doormatStyle from './vl-doormat.css';

@webComponent('vl-doormat')
export class VlDoormatComponent extends BaseLitElement {
    private href = doormatDefaults.href;
    private linkLabel = doormatDefaults.linkLabel;
    private external = doormatDefaults.external;
    private alt = doormatDefaults.alt;
    private imageSrc = doormatDefaults.imageSrc;
    private imageAlt = doormatDefaults.imageAlt;
    private imageWidth = doormatDefaults.imageWidth;
    private imageHeight = doormatDefaults.imageHeight;
    private graphic = doormatDefaults.graphic;
    private fullHeight = doormatDefaults.fullHeight;
    @state() private hasText = false;
    @state() private hasTitle = false;

    static get styles(): CSSResult[] {
        return [vlIconStyles, vlLinkStyles(), doormatStyle];
    }

    static get properties(): PropertyDeclarations {
        return {
            href: { type: String },
            linkLabel: { type: String, attribute: 'link-label' },
            external: { type: Boolean },
            alt: { type: Boolean },
            imageSrc: { type: String, attribute: 'image-src' },
            imageAlt: { type: String, attribute: 'image-alt' },
            imageWidth: { type: Number, attribute: 'image-width' },
            imageHeight: { type: Number, attribute: 'image-height' },
            graphic: { type: Boolean },
            fullHeight: { type: Boolean, attribute: 'full-height' },
        };
    }

    render(): TemplateResult {
        const classes = {
            'vl-doormat': true,
            'vl-doormat--alt': this.alt,
            'vl-doormat--graphic': this.graphic,
            'vl-doormat--full-height': this.fullHeight,
            'vl-doormat--no-text': !this.hasText,
        };
        const target = this.external ? '_blank' : nothing;
        const rel = this.external ? 'noopener noreferrer nofollow' : nothing;
        // aria-labelledby vervangt de inhoud van de link als naam: de melding van het nieuwe venster moet er dus bij
        const labelledBy = this.external ? 'text new-window-hint' : 'text';

        return html`
            <div class=${classMap(classes)}>
                ${this.imageSrc ? this.renderImage() : nothing}
                <div class="vl-doormat__content">
                    <h2 class="vl-doormat__title">
                        <a
                            class="vl-doormat__link"
                            href=${this.href}
                            target=${target}
                            rel=${rel}
                            aria-label=${this.linkLabel || nothing}
                            aria-labelledby=${this.hasTitle || this.linkLabel ? nothing : labelledBy}
                        >
                            <slot name="title" @slotchange=${this.onTitleSlotChange}></slot>
                            ${this.external ? this.renderExternalIcon() : nothing}${this.renderNewWindowHint()}
                        </a>
                    </h2>
                    <div class="vl-doormat__text" id="text">
                        <slot name="text" @slotchange=${this.onTextSlotChange}></slot>
                    </div>
                </div>
            </div>
        `;
    }

    // zonder titel zou de link geen naam hebben: dan heet hij zoals de tekst
    private onTitleSlotChange(e: Event): void {
        const slot = e.target as HTMLSlotElement;
        this.hasTitle = slot.assignedNodes({ flatten: true }).length > 0;
    }

    private onTextSlotChange(e: Event): void {
        const slot = e.target as HTMLSlotElement;
        this.hasText = slot.assignedNodes({ flatten: true }).length > 0;
    }

    private renderExternalIcon(): TemplateResult {
        return html`<span class="vl-icon vl-icon--external vl-icon--after vl-doormat__external-icon" aria-hidden="true"></span>`;
    }

    private renderNewWindowHint(): TemplateResult | typeof nothing {
        // een gezet link-label vervangt de volledige naam van de link: de afnemer bepaalt dan zelf de bewoording
        return this.external && !this.linkLabel
            ? html`<span class="vl-link__new-window-hint" id="new-window-hint"> (opent in een nieuw venster)</span>`
            : nothing;
    }

    renderImage(): TemplateResult {
        if (this.graphic) {
            return html`
                <div class="vl-doormat__graphic-wrapper">
                    <img
                        class="vl-doormat__graphic"
                        src=${this.imageSrc}
                        alt=${this.imageAlt || nothing}
                        width=${this.imageWidth || nothing}
                        height=${this.imageHeight || nothing}
                    />
                </div>
            `;
        }

        return html`
            <img
                class="vl-doormat__image"
                src=${this.imageSrc}
                alt=${this.imageAlt || nothing}
                width=${this.imageWidth || nothing}
                height=${this.imageHeight || nothing}
            />
        `;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        'vl-doormat': VlDoormatComponent;
    }
}
