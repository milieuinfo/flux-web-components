import { BaseLitElement, webComponent } from '@domg-wc/common';
import { CSSResult, html, TemplateResult } from 'lit';
import { joinPanelZone } from '../utils/panel-zones';
import { vlControlBarFluxStyles } from './vl-datavis-control-bar.flux-css';

/**
 * Vervangt de standaardknoppen naast de kop van vl-datavis-panel.
 *
 * @slot - Plaats hier vl-datavis-download-button en vl-datavis-fullscreen-button componenten.
 */
@webComponent('vl-datavis-control-bar')
export class VlDatavisControlBarComponent extends BaseLitElement {
    static get styles(): CSSResult[] {
        return [vlControlBarFluxStyles];
    }

    connectedCallback(): void {
        super.connectedCallback();
        joinPanelZone(this, 'controls');
    }

    render(): TemplateResult {
        return html`<slot></slot>`;
    }
}
