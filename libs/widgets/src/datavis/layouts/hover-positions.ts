import type { ChartModel } from '../models/chart.model';
import { findValueAt } from '../utils/series';
import { formatPosition, toLocalDateTime, type Position } from './time-format';
import { formatValue } from './value-format';

const NO_VALUE_LABEL = 'geen gegevens';

export type { Position };

const positionsPerModel = new WeakMap<ChartModel, readonly Position[]>();

/**
 * Geeft alle unieke `x`-posities van de grafiek gesorteerd terug en cached ze per model,
 * zodat navigatie met pijltoetsen en de tooltip ze niet steeds opnieuw hoeven op te bouwen.
 */
export function collectPositions(model: ChartModel): readonly Position[] {
    let ordered = positionsPerModel.get(model);
    const [onlySeries] = model.series;
    if (!ordered && model.series.length === 1 && onlySeries.x instanceof Float64Array && isRising(onlySeries.x)) {
        ordered = Array.from(onlySeries.x);
        positionsPerModel.set(model, ordered);
    }
    if (!ordered) {
        const positions = new Set<Position>();
        for (const series of model.series) {
            for (const x of series.x) positions.add(x);
        }
        const unique = [...positions];
        ordered = model.meta.x.type === 'category' ? unique : unique.sort((a, b) => Number(a) - Number(b));
        positionsPerModel.set(model, ordered);
    }
    return ordered;
}

function isRising(x: Float64Array): boolean {
    for (let index = 1; index < x.length; index++) if (!(x[index] > x[index - 1])) return false;
    return true;
}

export function toPlotlyPosition(model: ChartModel, position: Position): number | string {
    return model.meta.x.type === 'time' && typeof position === 'number' ? toLocalDateTime(position) : position;
}

export type HoverRow = { seriesIndex: number; name: string; value: number | null; label: string };
export type HoverSummary = { title: string; unit?: string; rows: HoverRow[] };

/** De tooltip. */
export function buildHoverSummary(model: ChartModel, position: Position, decimals: number): HoverSummary {
    const rows = model.series.map((series, seriesIndex): HoverRow => {
        const value = findValueAt(series, position);
        return {
            seriesIndex,
            name: series.name,
            value,
            label: value === null ? NO_VALUE_LABEL : formatValue(value, decimals),
        };
    });
    rows.sort((a, b) => (a.value === b.value ? 0 : (b.value ?? -Infinity) - (a.value ?? -Infinity)));
    return { title: formatPosition(model.meta.x, position, true), unit: model.meta.y.unit, rows };
}

/** Tooltip voor screenreaders */
export function describePosition(model: ChartModel, position: Position, decimals: number): string {
    const unit = model.meta.y.unit;
    const values = model.series.map((series) => {
        const value = findValueAt(series, position);
        const valueText = value === null ? NO_VALUE_LABEL : formatValue(value, decimals, unit);
        return `${series.name} ${valueText}`;
    });
    return `${formatPosition(model.meta.x, position, true)}: ${values.join(', ')}`;
}

export function findNearestPositionIndex(pixelXs: readonly number[], x: number): number {
    let nearest = { index: -1, distance: Infinity };
    pixelXs.forEach((pixelX, index) => {
        const distance = Math.abs(pixelX - x);
        if (distance < nearest.distance) nearest = { index, distance };
    });
    return nearest.index;
}

/** Kiest de bovenste of onderste helft van de grafiek met de minste
 *  datapunten, zodat de tooltip daar kan komen te staan zonder onnodig
 *  lijnen of punten te bedekken.
 */
export function findTooltipHalf(model: ChartModel, valueRange: readonly [number, number]): 'top' | 'bottom' {
    const middle = (valueRange[0] + valueRange[1]) / 2;
    let upper = 0;
    let lower = 0;
    for (const series of model.series) {
        for (const value of series.y) {
            if (Number.isNaN(value)) continue;
            if (value > middle) upper += 1;
            else lower += 1;
        }
    }
    return upper > lower ? 'bottom' : 'top';
}
