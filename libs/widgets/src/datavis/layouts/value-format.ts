import type { ChartModel } from '../models/chart.model';

const MAX_DECIMALS = 3;

export function removeFloatNoise(value: number): number {
    return Number(value.toPrecision(12));
}

/** Telt decimalen van één waarde, bijv. `0` voor `100` en `1` voor `0.4`. */
export function countDecimalsInValue(value: number): number {
    const [, fraction = ''] = String(removeFloatNoise(value)).split('.');
    return Math.min(fraction.length, MAX_DECIMALS);
}

/** Geeft het hoogste aantal decimalen over alle datawaarden terug,
 * zodat waarden in de tooltip en tabel netjes uitlijnen (bijv. `12,5` en `13,0`)*/
export function countDecimalsInData(model: ChartModel): number {
    let decimals = decimalsPerModel.get(model);
    if (decimals === undefined) {
        decimals = findMostDecimals(model);
        decimalsPerModel.set(model, decimals);
    }
    return decimals;
}

/** Gecached per model: grafiek, tooltip, tabel en kerncijfers vragen dit op. */
const decimalsPerModel = new WeakMap<ChartModel, number>();

function findMostDecimals(model: ChartModel): number {
    let decimals = 0;
    for (const series of model.series) {
        for (const value of series.y) {
            if (Number.isNaN(value) || fitsDecimals(value, decimals)) continue;
            decimals = Math.max(decimals, countDecimalsInValue(value));
            if (decimals === MAX_DECIMALS) return decimals;
        }
    }
    return decimals;
}

/** check of een waarde binnen `decimals` past; de marge is kleiner dan in `removeFloatNoise`. */
function fitsDecimals(value: number, decimals: number): boolean {
    const scaled = value * 10 ** decimals;
    return Math.abs(scaled - Math.round(scaled)) <= Math.abs(scaled) * 1e-13;
}

export function buildValueFormat(decimals: number): string {
    return `,.${decimals}f`;
}

/** Harde spatie tussen getal en eenheid zodat ze niet op aparte regels belanden. */
export const UNIT_SEPARATOR = '\u00A0';

export function appendUnit(valueLabel: string, unit?: string): string {
    if (!unit) return valueLabel;
    return `${valueLabel}${UNIT_SEPARATOR}${unit}`;
}

export function formatValue(value: number, decimals: number, unit?: string): string {
    const number = new Intl.NumberFormat('nl-BE', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
    }).format(value);
    return appendUnit(number, unit);
}
