import type { Annotations } from 'plotly.js-basic-dist-min';
import type { ChartAxis, ChartModel, ChartSeries } from '../../models/chart.model';
import { findLastDataPointIndex } from '../../utils/series';
import { formatValue } from '../../layouts/value-format';
import type { PlotPixels } from '../chart-base/plot-pixels';

export const DIRECT_LABEL_OFFSET = 12;
export const LABEL_LINE_HEIGHT = 1.5;
export const LABEL_VALUE_WEIGHT = 700;

export function findLastValue(series: ChartSeries, xAxisType: ChartAxis['type']): number | undefined {
    const index = findLastDataPointIndex(series, xAxisType);
    if (index === -1) return undefined;
    return series.y[index];
}

export type DirectLabelText = { name: string; value: string; lastValue: number };

/** De max hoeveelheid breedte de direct label mogen innemen. */
export const MAX_LABEL_SHARE = 0.25;

export function isTooWideForDirectLabels(labelWidth: number, plotWidth: number): boolean {
    return labelWidth > plotWidth * MAX_LABEL_SHARE;
}

export function buildDirectLabelText(
    series: ChartSeries,
    xAxisType: ChartAxis['type'],
    decimals: number,
): DirectLabelText | undefined {
    const lastValue = findLastValue(series, xAxisType);
    if (lastValue === undefined) return undefined;
    return { name: series.name, value: formatValue(lastValue, decimals), lastValue };
}

/** Hoeveel pixels elk label omhoog of omlaag moet om niet elkaar niet te overlappen. */
export function spreadLabels(heights: readonly number[], axisHeight: number, gap: number): number[] {
    const order = heights.map((_, index) => index).sort((a, b) => heights[a] - heights[b]);
    const placed = order.map((index) => heights[index]);
    for (let i = 1; i < placed.length; i++) placed[i] = Math.max(placed[i], placed[i - 1] + gap);
    // Boven de as uitgeschoven: van boven naar beneden terugduwen.
    if (placed.length > 0) placed[placed.length - 1] = Math.min(placed[placed.length - 1], axisHeight);
    for (let i = placed.length - 2; i >= 0; i--) placed[i] = Math.min(placed[i], placed[i + 1] - gap);
    const shifts = heights.map(() => 0);
    order.forEach((index, rank) => (shifts[index] = placed[rank] - heights[index]));
    return shifts;
}

export function buildLabelShifts(model: ChartModel, pixels: PlotPixels, gap: number): Record<string, number> {
    const lastValues = model.series.flatMap((series) => findLastValue(series, model.meta.x.type) ?? []);
    const bottom = pixels.area.top + pixels.area.height;
    const shifts = spreadLabels(
        lastValues.map((value) => bottom - pixels.toY(value)),
        pixels.area.height,
        gap,
    );
    return Object.fromEntries(
        shifts.flatMap((shift, index) => (shift === 0 ? [] : [[`annotations[${index}].yshift`, shift]])),
    );
}

function escapeLabelText(text: string): string {
    return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function buildDirectLabels(
    model: ChartModel,
    labelColors: readonly string[],
    decimals: number,
): Partial<Annotations>[] {
    return model.series.flatMap((series, index): Partial<Annotations>[] => {
        const label = buildDirectLabelText(series, model.meta.x.type, decimals);
        if (!label) return []; // alleen onderbrekingen: geen label
        return [
            {
                xref: 'paper',
                x: 1,
                y: label.lastValue,
                text: `${escapeLabelText(label.name)} <b>${label.value}</b>`,
                showarrow: false,
                xanchor: 'left',
                align: 'left',
                xshift: DIRECT_LABEL_OFFSET,
                font: { color: labelColors[index % labelColors.length] },
            },
        ];
    });
}
