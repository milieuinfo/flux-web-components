import type { ChartModel } from '../models/chart.model';
import type { ChartReference } from './reference-lines';

export const LABEL_GAP = 2; // Afstand tussen de referentielijn en haar label
const LINE_CLEARANCE = 3; // marge in px rond de lijn van een reeks
const STEP = 4; // aantal px waarmee een label horizontaal een vrije plek zoekt

export type Size = { width: number; height: number };

/**
 * Waar een label van een referentielijn staat.
 *
 * `x` is de linkerkant als deel van het tekenvlak (0 tot 1), `side` of het
 * boven of onder de lijn staat. Is `isFree` onwaar, dan was er nergens plaats
 * zonder de data te raken.
 */
export type LabelPlace = { x: number; side: 'above' | 'below'; isFree: boolean };

type Box = { left: number; right: number; top: number; bottom: number };
type Extents = { high: Float64Array; low: Float64Array }; // Hoogste (`high`) en laagste (`low`) pixel per kolom

/** Zoekt per label de meest linkse plek waar het geen lijn van een reeks,
 *  ander label of andere referentielijn raakt (eerst boven de lijn, dan eronder).
 */
export function findReferenceLabelPlaces(
    model: ChartModel,
    references: readonly ChartReference[],
    labelSizes: readonly Size[],
    area: Size,
    positionRange: readonly [number, number],
    valueRange: readonly [number, number],
): LabelPlace[] {
    const toPixelY = (value: number) => ((valueRange[1] - value) / (valueRange[1] - valueRange[0] || 1)) * area.height;
    const extents = model.series.flatMap((series) => buildLineExtents(series, area, positionRange, toPixelY));
    const lines = references.map((reference) => toPixelY(reference.value));
    const placed: Box[] = [];

    return references.map((reference, index) => {
        const size = labelSizes[index];
        const lineY = lines[index];
        const others = lines.filter((_, other) => other !== index);
        for (const side of ['above', 'below'] as const) {
            const top = side === 'above' ? lineY - LABEL_GAP - size.height : lineY + LABEL_GAP;
            const bottom = top + size.height;
            if (top < 0 || bottom > area.height) continue;
            // Een andere referentielijn loopt over de hele breedte: daar kan het label nergens.
            if (others.some((y) => y > top && y < bottom)) continue;
            const left = findFreeLeft(extents, placed, top, bottom, size.width, area.width);
            if (left === null) continue;
            placed.push({ left, right: left + size.width, top, bottom });
            return { x: left / area.width, side, isFree: true };
        }
        return { x: 0, side: lineY - LABEL_GAP - size.height >= 0 ? 'above' : 'below', isFree: false };
    });
}

/** Bepaalt per pixelkolom het verticale bereik van één reeks, inclusief lijnstukken tussen punten. */
function buildLineExtents(
    series: ChartModel['series'][number],
    area: Size,
    positionRange: readonly [number, number],
    toPixelY: (value: number) => number,
): Extents[] {
    if (!(series.x instanceof Float64Array)) return [];
    const columns = Math.max(1, Math.ceil(area.width));
    const high = new Float64Array(columns).fill(Infinity);
    const low = new Float64Array(columns).fill(-Infinity);
    const span = positionRange[1] - positionRange[0] || 1;
    const toPixelX = (position: number) => ((position - positionRange[0]) / span) * area.width;
    const mark = (column: number, y0: number, y1: number) => {
        if (column < 0 || column >= columns) return;
        high[column] = Math.min(high[column], y0, y1);
        low[column] = Math.max(low[column], y0, y1);
    };

    const { x, y } = series;
    for (let index = 0; index < x.length; index++) {
        if (Number.isNaN(y[index])) continue;
        const x0 = toPixelX(x[index]);
        const y0 = toPixelY(y[index]);
        const hasNext = index + 1 < x.length && !Number.isNaN(y[index + 1]);
        if (!hasNext) {
            mark(Math.floor(x0), y0, y0);
            continue;
        }
        // Het lijnstuk naar het volgende punt, kolom per kolom: zijn hoogte aan beide randen van elke kolom.
        const x1 = toPixelX(x[index + 1]);
        const y1 = toPixelY(y[index + 1]);
        const from = Math.min(x0, x1);
        const to = Math.max(x0, x1);
        const at = (px: number) => (x1 === x0 ? y0 : y0 + ((px - x0) / (x1 - x0)) * (y1 - y0));
        for (let column = Math.floor(from); column <= Math.floor(to); column++) {
            mark(column, at(Math.max(from, column)), at(Math.min(to, column + 1)));
        }
    }
    return [{ high, low }];
}

function findFreeLeft(
    extents: readonly Extents[],
    placed: readonly Box[],
    top: number,
    bottom: number,
    width: number,
    areaWidth: number,
): number | null {
    const isColumnFree = (column: number) =>
        extents.every(({ high, low }) => low[column] < top - LINE_CLEARANCE || high[column] > bottom + LINE_CLEARANCE);
    for (let left = 0; left + width <= areaWidth; left += STEP) {
        const right = left + width;
        const hitsLabel = placed.some(
            (box) => box.left < right && box.right > left && box.top < bottom && box.bottom > top,
        );
        if (hitsLabel) continue;
        let isFree = true;
        for (let column = Math.floor(left); column < Math.ceil(right) && isFree; column++)
            isFree = isColumnFree(column);
        if (isFree) return left;
    }
    return null;
}
