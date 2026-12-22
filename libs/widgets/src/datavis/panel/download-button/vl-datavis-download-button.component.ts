import { BaseLitElement, webComponent } from '@domg-wc/common';
import { CSSResult, nothing, TemplateResult } from 'lit';
import { property } from 'lit/decorators.js';
import { findModel } from '../../utils/data-state';
import { consumeContext } from '../../utils/consume-context';
import { panelContext } from '../panel/vl-datavis-panel.context';
import { renderControlButton } from '../utils/control-button';
import { joinPanelZone } from '../utils/panel-zones';
import { controlStyles, findControlVisibility } from '../utils/control-visibility';
import { buildCsv } from './csv';
import { buildFileName, downloadFile } from './download-file';
import { downloadButtonDefaults, type DownloadFormat } from './vl-datavis-download-button.defaults';
import { describeLastUpdated } from '../utils/last-updated';
import { readPanelText } from './panel-title';

const LABELS: Record<DownloadFormat, string> = {
    png: 'Download grafiek (PNG)',
    csv: 'Download cijfers (CSV)',
};

const ICONS: Record<DownloadFormat, string> = {
    png: 'file-download',
    csv: 'data-download',
};

/**
 * Bewaart de grafiek van het panel als PNG of de cijfers als CSV. De bestandsnaam komt van de titel van het panel.
 */
@webComponent('vl-datavis-download-button')
export class VlDatavisDownloadButtonComponent extends BaseLitElement {
    static get styles(): CSSResult[] {
        return [controlStyles];
    }

    // --- attributes
    @property() format: DownloadFormat = downloadButtonDefaults.format;
    @property({ type: Boolean, attribute: 'show-label' }) showLabel = downloadButtonDefaults.showLabel;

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
            icon: ICONS[this.format] ?? ICONS.png,
            label: LABELS[this.format] ?? LABELS.png,
            visibility,
            showsLabel: this.showLabel,
            onClick: () => this.#onDownload(),
        });
    }

    async #onDownload(): Promise<void> {
        const panel = this.#panel.value;
        if (!panel) return;
        const model = findModel(panel.dataState);
        if (!model) return;
        const title = readPanelText(panel.element, 'heading');
        const fileName = buildFileName(title);
        if (this.format === 'csv') {
            const csv = new Blob([buildCsv(model)], { type: 'text/csv;charset=utf-8' });
            downloadFile(csv, `${fileName}.csv`);
            return;
        }
        const notes = [
            panel.showLastUpdated ? describeLastUpdated(panel.dataState) : '',
            readPanelText(panel.element, 'footnote'),
        ].filter(Boolean);
        const png = await panel.visual?.buildPng(title, readPanelText(panel.element, 'subheading'), notes);
        if (png) downloadFile(png, `${fileName}.png`);
    }
}
