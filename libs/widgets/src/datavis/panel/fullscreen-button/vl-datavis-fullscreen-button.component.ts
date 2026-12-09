import { BaseLitElement, webComponent } from '@domg-wc/common';
import { CSSResult, nothing, TemplateResult } from 'lit';
import { property } from 'lit/decorators.js';
import { consumeContext } from '../../utils/consume-context';
import { panelContext } from '../panel/vl-datavis-panel.context';
import { renderControlButton } from '../utils/control-button';
import { joinPanelZone } from '../utils/panel-zones';
import { controlStyles, findControlVisibility } from '../utils/control-visibility';
import { fullscreenButtonDefaults } from './vl-datavis-fullscreen-button.defaults';

const ENTER_LABEL = 'Grafiek vergroten';
const EXIT_LABEL = 'Grafiek verkleinen';

/** Toont het hele panel schermvullend. */
@webComponent('vl-datavis-fullscreen-button')
export class VlDatavisFullscreenButtonComponent extends BaseLitElement {
    static get styles(): CSSResult[] {
        return [controlStyles];
    }

    // --- attributes
    @property({ type: Boolean, attribute: 'show-label' }) showLabel = fullscreenButtonDefaults.showLabel;

    // --- states and fields
    #panel = consumeContext(this, panelContext);

    connectedCallback(): void {
        super.connectedCallback();
        joinPanelZone(this, 'controls');
    }

    render(): TemplateResult | typeof nothing {
        const panel = this.#panel.value;
        if (!panel) return nothing;
        const visibility = findControlVisibility(panel.dataState);
        return renderControlButton({
            icon: panel.isFullscreen ? 'shrink' : 'expand',
            label: panel.isFullscreen ? EXIT_LABEL : ENTER_LABEL,
            visibility,
            showsLabel: this.showLabel,
            onClick: () => this.#onToggle(),
        });
    }

    #onToggle(): void {
        const panel = this.#panel.value;
        if (!panel) return;
        if (panel.isFullscreen) document.exitFullscreen();
        else panel.element.requestFullscreen();
    }
}
