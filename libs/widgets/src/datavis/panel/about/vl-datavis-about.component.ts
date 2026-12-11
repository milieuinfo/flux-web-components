import { BaseLitElement, registerWebComponents, webComponent } from '@domg-wc/common';
import { VlLinkComponent, VlTextComponent } from '@domg-wc/components/atom';
import { VlAccordionComponent } from '@domg-wc/components/block';
import { CSSResult, html, nothing, TemplateResult } from 'lit';
import { OPEN_DATA_HREF } from '../../utils/source-attribution';
import { findModel } from '../../utils/data-state';
import { consumeContext } from '../../utils/consume-context';
import { panelContext } from '../panel/vl-datavis-panel.context';
import { joinPanelZone } from '../utils/panel-zones';
import { buildAboutGroups, type AboutEntry } from '../utils/about-entries';
import { explanationStyles } from '../utils/explanation.flux-css';
import { vlAboutFluxStyles } from './vl-datavis-about.flux-css';

registerWebComponents([VlAccordionComponent, VlLinkComponent, VlTextComponent]);

const TOGGLE_TEXT = 'Over deze data';

/**
 * Toont onder de grafiek een uitklapbaar blok met de bronnen, eenheid en open data uit `meta`.
 *
 * @slot - Extra uitleg over de data, onder wat `meta` vertelt.
 */
@webComponent('vl-datavis-about')
export class VlDatavisAboutComponent extends BaseLitElement {
    static get styles(): CSSResult[] {
        return [explanationStyles, vlAboutFluxStyles];
    }

    // --- states and fields
    #panel = consumeContext(this, panelContext);

    connectedCallback(): void {
        super.connectedCallback();
        joinPanelZone(this, 'explanations');
    }

    render(): TemplateResult | typeof nothing {
        const model = findModel(this.#panel.value?.dataState);
        if (!model) return nothing;
        const groups = buildAboutGroups(model.meta, OPEN_DATA_HREF);
        return html`<vl-accordion class="explanation" toggle-text=${TOGGLE_TEXT}>
            ${groups.map(
                (group) =>
                    html`<dl>
                        ${group.map(
                            (entry) =>
                                html`<dt>${entry.term}</dt>
                                    <dd>${this.#renderDescription(entry)}</dd>`,
                        )}
                    </dl>`,
            )}
            <slot></slot>
        </vl-accordion>`;
    }

    #renderDescription(entry: AboutEntry): TemplateResult | string {
        if (entry.href) return html`<vl-link href=${entry.href} external>${entry.description}</vl-link>`;
        return entry.isSubtle
            ? html`<vl-text class="subtle" annotation small>${entry.description}</vl-text>`
            : entry.description;
    }
}
