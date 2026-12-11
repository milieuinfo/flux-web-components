import type { Annotations } from 'plotly.js-basic-dist-min';
import type { ChartAxis, ChartModel, ChartSeries } from '../../models/chart.model';
import { findLastDataPointIndex } from '../../utils/series';
import { formatValue } from '../../layouts/value-format';
import type { PlotPixels } from '../chart-base/plot-pixels';

/** Witruimte tussen einde van de inner chart en het label in pixels. */
export const DIRECT_LABEL_OFFSET = 12;
/** De hoogte van een label, in regels van de lettergrootte: Plotly tekent er een rand van 1 px rond. Gemeten in de
 *  test "should keep labels of lines that end close together apart". */
export const LABEL_LINE_HEIGHT = 1.5;
/** De laatste waarde in elk label wordt bold weergegeven. */
export const LABEL_VALUE_WEIGHT = 700;

/** De waarde van het laatste datapunt op de as; daar, aan het einde van de lijn, hoort het label van de reeks. */
export function findLastValue(series: ChartSeries, xAxisType: ChartAxis['type']): number | undefined {
    const index = findLastDataPointIndex(series, xAxisType);
    if (index === -1) return undefined;
    return series.y[index];
}

export type DirectLabelText = { name: string; value: string; lastValue: number };

/** De max hoeveelheid breedte de direct label mogen innemen.
 * Op een smal; scherm (of bij zeer lange label namen) verdwijnt het label
 * en komt er een legende boven de grafiek. */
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

/** Hoeveel pixels elk label omhoog (positief) of omlaag moet om niet over een ander te staan. `heights` zijn de
 *  posities in pixels boven de onderkant van de as. Elk label blijft bij zijn lijn tenzij het te dicht bij een ander
 *  staat; de volgorde blijft, en ze blijven binnen de as (`axisHeight`). */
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

/** De verschuiving van elk direct label, als Plotly-relayout (`annotations[i].yshift`), uit de getekende as. Leeg als
 *  geen label hoeft te schuiven. De labels zijn de eerste annotaties: `buildPlotLayout` zet de referenties erna. */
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

/** Plotly leest de tekst van een annotatie als HTML; een naam als "A<B" kan
 *  geen tag worden. */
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
                // Links in het vak: Plotly centreert anders binnen een breedte die het na een wissel van vet naar
                // normaal niet altijd opnieuw meet, en dan staan de labels niet meer onder elkaar.
                align: 'left',
                xshift: DIRECT_LABEL_OFFSET,
                font: { color: labelColors[index % labelColors.length] },
            },
        ];
    });
}
