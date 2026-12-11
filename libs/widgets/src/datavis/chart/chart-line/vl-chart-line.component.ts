import { webComponent } from '@domg-wc/common';
import { html, nothing, type TemplateResult } from 'lit';
import { state } from 'lit/decorators.js';
import { styleMap } from 'lit/directives/style-map.js';
import type { Layout, PlotData } from 'plotly.js-basic-dist-min';
import type { ChartModel } from '../../models/chart.model';
import {
    buildDirectLabels,
    buildDirectLabelText,
    buildLabelShifts,
    DIRECT_LABEL_OFFSET,
    isTooWideForDirectLabels,
    LABEL_LINE_HEIGHT,
    LABEL_VALUE_WEIGHT,
} from './direct-labels';
import { buildLineTraces } from './line-traces';
import { countDecimalsInData } from '../../layouts/value-format';
import { measureTextWidth } from './measure-text';
import { VlChart } from '../chart-base/vl-chart.component';
import { chartDefaults, type ChartMargin } from '../chart-base/vl-chart.defaults';
import type { PlotPixels } from '../chart-base/plot-pixels';
import type { PngLegendItem } from '../chart-base/png-export';
import type { ChartTheme } from '../utils/chart-theme';

/**
 * Lijngrafiek met één lijn per reeks. Het label en de laatste waarde staan rechts aan het einde van de lijn. Een
 * vl-chart-reference in het element tekent een referentielijn.
 *
 * @fires vl-chart-change - Bij elke nieuwe toestand van de data, met `detail: DataState`.
 */
@webComponent('vl-chart-line')
export class VlChartLineComponent extends VlChart {
    // --- states and fields
    @state() private isLegendShown = false;

    protected buildTraces(model: ChartModel, theme: ChartTheme): Partial<PlotData>[] {
        const colors = model.series.map((_, index) => this.seriesColor(index));
        return buildLineTraces(model, colors, theme.backgroundColor);
    }

    protected beforeLayout(model: ChartModel, theme: ChartTheme): void {
        // Zonder breedte valt er niets te meten: de ResizeObserver tekent opnieuw zodra de grafiek breedte krijgt.
        if (this.plotWidth === 0) return;
        this.isLegendShown = this.#areDirectLabelsTooWide(model, theme);
    }

    #areDirectLabelsTooWide(model: ChartModel, theme: ChartTheme): boolean {
        const labelsWidth = DIRECT_LABEL_OFFSET + this.#measureWidestDirectLabel(model, theme);
        return isTooWideForDirectLabels(labelsWidth, this.plotWidth);
    }

    protected buildMargin(model: ChartModel, theme: ChartTheme): ChartMargin {
        if (this.isLegendShown) return chartDefaults.margin;
        const widest = Math.ceil(this.#measureWidestDirectLabel(model, theme));
        const right = DIRECT_LABEL_OFFSET + widest + chartDefaults.margin.right;
        return { ...chartDefaults.margin, right };
    }

    #measureWidestDirectLabel(model: ChartModel, theme: ChartTheme): number {
        const decimals = countDecimalsInData(model);
        const widths = model.series.map((series) => {
            const label = buildDirectLabelText(series, model.meta.x.type, decimals);
            if (!label) return 0;
            const nameWidth = measureTextWidth(`${label.name} `, theme);
            const valueWidth = measureTextWidth(label.value, theme, LABEL_VALUE_WEIGHT);
            return nameWidth + valueWidth;
        });
        return Math.max(0, ...widths);
    }

    protected buildChartLayout(model: ChartModel): Partial<Layout> {
        const labelColors = model.series.map((_, index) => this.seriesLabelColor(index));
        return {
            showlegend: false,
            annotations: this.isLegendShown ? [] : buildDirectLabels(model, labelColors, countDecimalsInData(model)),
        };
    }

    /** Labels van lijnen die dicht bij elkaar eindigen, uit elkaar. Pas na het tekenen: Plotly bepaalt de marges, en
     *  dus de hoogte van de as, zelf. */
    protected buildRelayout(model: ChartModel, theme: ChartTheme, pixels: PlotPixels): Record<string, number> {
        if (this.isLegendShown) return {};
        return buildLabelShifts(model, pixels, theme.fontSize * LABEL_LINE_HEIGHT);
    }

    /** De legende wordt enkel gerenderd als de directe labels meer dan
     * een kwart van de breedte zouden innemen. */
    protected renderLegend(): TemplateResult | typeof nothing {
        const model = this.shownModel; // blijft staan tijdens herladen
        if (!this.isLegendShown || !model) return nothing;
        return html`<ul class="legend">
            ${this.#buildLegendItems(model).map(
                ({ color, name, value }) =>
                    html`<li>
                        <span class="swatch" style=${styleMap({ backgroundColor: color })}></span>${name}${value
                            ? html` <b>${value}</b>`
                            : nothing}
                    </li>`,
            )}
        </ul>`;
    }

    protected buildPngLegend(): PngLegendItem[] {
        const model = this.loadedModel;
        return this.isLegendShown && model ? this.#buildLegendItems(model) : [];
    }

    #buildLegendItems(model: ChartModel): PngLegendItem[] {
        const decimals = countDecimalsInData(model);
        return model.series.map((series, index) => ({
            color: this.seriesColor(index),
            name: series.name,
            value: buildDirectLabelText(series, model.meta.x.type, decimals)?.value,
        }));
    }
}
