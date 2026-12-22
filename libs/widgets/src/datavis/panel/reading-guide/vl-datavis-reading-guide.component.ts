import { BaseLitElement, registerWebComponents, webComponent } from '@domg-wc/common';
import { VlAccordionComponent } from '@domg-wc/components/block';
import { CSSResult, html, TemplateResult } from 'lit';
import { findModel } from '../../utils/data-state';
import { consumeContext } from '../../utils/consume-context';
import { panelContext } from '../panel/vl-datavis-panel.context';
import { joinPanelZone } from '../utils/panel-zones';
import { explanationStyles } from '../utils/explanation.css';

registerWebComponents([VlAccordionComponent]);

const TOGGLE_TEXT = 'Hoe lees je deze grafiek?';

/**
 * Toont uitklapbare uitleg over hoe de grafiek gelezen moet worden.
 *
 * @slot - De uitleg, bv. een of meer `<p>`.
 */
@webComponent('vl-datavis-reading-guide')
export class VlDatavisReadingGuideComponent extends BaseLitElement {
    static get styles(): CSSResult[] {
        return [explanationStyles];
    }

    #panel = consumeContext(this, panelContext);

    connectedCallback(): void {
        super.connectedCallback();
        joinPanelZone(this, 'explanations');
    }

    render(): TemplateResult {
        // Verberg de uitleg zonder model of slotinhoud maar hou `<slot>`
        // gemount voor tekst die later komt.
        const model = findModel(this.#panel.value?.dataState);
        const slot = html`<slot @slotchange=${() => this.requestUpdate()}></slot>`;
        if (!model || !this.#hasContent) return html`<div hidden>${slot}</div>`;
        return html`<vl-accordion class="explanation" toggle-text=${TOGGLE_TEXT}>${slot}</vl-accordion>`;
    }

    get #hasContent(): boolean {
        return this.textContent?.trim() !== '' || this.children.length > 0;
    }
}
