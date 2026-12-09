import type { Shape } from 'plotly.js-basic-dist-min';
import type { ChartModel } from '../models/chart.model';
import { removeFloatNoise } from './value-format';

const MAX_TICK_STEPS = 6; // max stappen tussen de rasterlijnen.
const NICE_FACTORS = [1, 2, 5, 10]; // 1, 2, 5, 10 maal macht van 10.

/** Het bereik en de stap tussen de rasterlijnen van de waarde-as. */
export type ValueScale = { range: [number, number]; step: number };

/** De kleinste afgeronde stap waarmee bereik in MAX_TICK_STEPS stappen past. */
function findNiceScale(lowest: number, highest: number): ValueScale {
    const powerOfTen = 10 ** Math.floor(Math.log10((highest - lowest) / MAX_TICK_STEPS));
    for (const factor of NICE_FACTORS) {
        const step = removeFloatNoise(factor * powerOfTen);
        const range: [number, number] = [
            removeFloatNoise(Math.floor(lowest / step) * step),
            removeFloatNoise(Math.ceil(highest / step) * step),
        ];
        if (Math.round((range[1] - range[0]) / step) <= MAX_TICK_STEPS) return { range, step };
    }
    const step = 10 * powerOfTen;
    return { range: [Math.floor(lowest / step) * step, Math.ceil(highest / step) * step], step };
}

/** Waarde-as: altijd met 0 waarde weergegeven.
 *  De uiteinden worden afgerond naar een ronde stap (zoals in d3 `.nice()`)  */
export function buildValueScale(model: ChartModel, extraValues: readonly number[] = []): ValueScale {
    let [lowest, highest] = findValueExtent(model);
    for (const value of extraValues) {
        if (Number.isNaN(value)) continue;
        lowest = Math.min(lowest, value);
        highest = Math.max(highest, value);
    }
    if (lowest === highest) return { range: [lowest, highest], step: 1 }; // alles 0: niets om af te ronden
    return findNiceScale(lowest, highest);
}

// Berekent het min/max-bereik één keer per model en cached dit op het object (`WeakMap`).
const valueExtentPerModel = new WeakMap<ChartModel, readonly [number, number]>();

/** De laagste en hoogste waarde, met 0 erbij. */
function findValueExtent(model: ChartModel): readonly [number, number] {
    let extent = valueExtentPerModel.get(model);
    if (!extent) {
        let lowest = 0;
        let highest = 0;
        for (const series of model.series) {
            for (const value of series.y) {
                // NaN valt buiten beide vergelijkingen.
                if (value < lowest) lowest = value;
                if (value > highest) highest = value;
            }
        }
        extent = [lowest, highest];
        valueExtentPerModel.set(model, extent);
    }
    return extent;
}

/** Positie-as: van de eerste tot de laatste x. Categorieën (tekst) hebben geen bereik; die laat Plotly zelf staan. */
export function buildPositionRange(model: ChartModel): [number, number] | undefined {
    // Gebruik geen `Math.min(...posities)` of `Math.max(...posities)`: dat geeft elk punt als los
    // argument door en kan crashen op de argumentlimiet (bijv. 525.600 punten bij een jaar minuutdata).
    // https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/max
    let lowest = Infinity;
    let highest = -Infinity;
    for (const series of model.series) {
        if (!(series.x instanceof Float64Array)) continue;
        for (const position of series.x) {
            if (position < lowest) lowest = position;
            if (position > highest) highest = position;
        }
    }
    return lowest <= highest ? [lowest, highest] : undefined;
}

/** De stap tussen de ticks van de x-as met alleen gehele posities. */
export function buildPositionStep(model: ChartModel): number | undefined {
    if (model.meta.x.type !== 'number') return undefined;
    const range = buildPositionRange(model);
    const positions = model.series.flatMap((series) => Array.from(series.x as Float64Array));
    if (!range || !positions.every(Number.isInteger)) return undefined;
    const span = range[1] - range[0];
    if (span === 0) return 1;
    const powerOfTen = 10 ** Math.max(0, Math.floor(Math.log10(span / MAX_TICK_STEPS)));
    for (const factor of NICE_FACTORS) {
        if (span / (factor * powerOfTen) <= MAX_TICK_STEPS) return factor * powerOfTen;
    }
    return 10 * powerOfTen;
}

/** De rasterlijnen op de rand van de y-as. */
export function buildEdgeGridLines(range: readonly [number, number], color: string): Partial<Shape>[] {
    return range
        .filter((value) => value !== 0)
        .map((value) => ({
            type: 'line',
            layer: 'below',
            xref: 'paper',
            x0: 0,
            x1: 1,
            yref: 'y',
            y0: value,
            y1: value,
            line: { color, width: 1 },
        }));
}
