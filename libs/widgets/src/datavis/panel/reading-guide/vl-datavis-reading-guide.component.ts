import { BaseLitElement, registerWebComponents, webComponent } from '@domg-wc/common';
import { VlAccordionComponent } from '@domg-wc/components/block';
import { CSSResult, html, nothing, TemplateResult } from 'lit';
import { findModel } from '../../utils/data-state';
import { consumeContext } from '../../utils/consume-context';
import { panelContext } from '../panel/vl-datavis-panel.context';
import { joinPanelZone } from '../utils/panel-zones';
import { explanationStyles } from '../utils/explanation.flux-css';

registerWebComponents([VlAccordionComponent]);

const TOGGLE_TEXT = 'Hoe lees je deze grafiek?';

/**
 * Legt uit hoe je de grafiek leest, uitklapbaar onder de grafiek.
 *
 * @slot - De uitleg, bv. een of meer `<p>`.
 */
@webComponent('vl-datavis-reading-guide')
export class VlDatavisReadingGuideComponent extends BaseLitElement {
    static get styles(): CSSResult[] {
        return [explanationStyles];
    }

    // --- states and fields
    #panel = consumeContext(this, panelContext);

    connectedCallback(): void {
        super.connectedCallback();
        joinPanelZone(this, 'explanations');
    }

    render(): TemplateResult | typeof nothing {
        // Uitleg bij een grafiek die er niet is, helpt niemand.
        const model = findModel(this.#panel.value?.dataState);
        if (!model || !this.#hasContent) return nothing;
        return html`<vl-accordion class="explanation" toggle-text=${TOGGLE_TEXT}><slot></slot></vl-accordion>`;
    }

    get #hasContent(): boolean {
        return this.textContent?.trim() !== '' || this.children.length > 0;
    }
}
