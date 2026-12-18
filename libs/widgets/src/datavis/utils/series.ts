import type { ChartAxis, ChartSeries } from '../models/chart.model';

export function findValueAt(series: ChartSeries, position: number | string): number | null {
    const index = indexPositions(series).get(position);
    if (index === undefined) return null;
    const value = series.y[index];
    if (Number.isNaN(value)) return null;
    return value;
}

/** Geeft het aantal unieke x-posities in `series` terug. */
export function countPositions(series: ChartSeries): number {
    return indexPositions(series).size;
}

const positionIndexes = new WeakMap<ChartSeries, Map<number | string, number>>();

// Gecachte positie-index per immutable reeks om O(n²) `indexOf`-opzoekingen bij tabel/CSV/tooltip te vermijden;
// behoudt bij dubbele x-waarden de eerste index.
function indexPositions(series: ChartSeries): Map<number | string, number> {
    let index = positionIndexes.get(series);
    if (!index) {
        index = new Map();
        for (let i = 0; i < series.x.length; i++) {
            if (!index.has(series.x[i])) index.set(series.x[i], i);
        }
        positionIndexes.set(series, index);
    }
    return index;
}

export function findLastDataPointIndex(series: ChartSeries, xAxisType: ChartAxis['type']): number {
    let lastIndex = -1;
    for (let index = 0; index < series.y.length; index++) {
        if (Number.isNaN(series.y[index])) continue;
        const isFirstDataPoint = lastIndex === -1;
        // Categorieën staan op de as in de volgorde van de data: een later datapunt staat ook verder.
        const isFurtherOnAxis = xAxisType === 'category' || Number(series.x[index]) > Number(series.x[lastIndex]);
        if (isFirstDataPoint || isFurtherOnAxis) lastIndex = index;
    }
    return lastIndex;
}

export function normalizeSeriesName(name: string): string {
    return name.trim().replace(/\s+/g, ' ');
}

export type SeriesChoice = { by: 'series' | 'observedProperty'; name: string };

export function toSeriesChoice(series: string, observedProperty: string): SeriesChoice {
    const name = normalizeSeriesName(series);
    if (name) return { by: 'series', name };
    return { by: 'observedProperty', name: normalizeSeriesName(observedProperty) };
}

export function toSeriesKey({ by, name }: SeriesChoice): string {
    return name ? `${by}:${name}` : '';
}
