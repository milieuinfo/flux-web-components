import { buildAxisTitle } from '../../layouts/axis-titles';
import { collectPositions, type Position } from '../../layouts/hover-positions';
import { findTimeZoneName, formatPosition } from '../../layouts/time-format';
import { countDecimalsInData, formatValue } from '../../layouts/value-format';
import type { ChartModel } from '../../models/chart.model';
import { findValueAt } from '../../utils/series';

export interface DataTableRow {
    header: string;
    cells: string[];
}

export interface DataTable {
    caption: string; // caption table: waarden, eenheid ...
    rowHeaderTitle: string;
    columns: string[];
    rowCount: number;
    hasGaps: boolean;
    buildRows(start: number, end: number): DataTableRow[];
}

const FALLBACK_CAPTION = 'Cijfers bij de grafiek';
const GAP_CELL = '';

export function buildDataTable(model: ChartModel): DataTable {
    const decimals = countDecimalsInData(model);
    const positions = collectPositions(model);
    return {
        caption: addTimeZones(buildAxisTitle(model.meta.y) ?? FALLBACK_CAPTION, model, positions),
        rowHeaderTitle: buildAxisTitle(model.meta.x) ?? '',
        columns: model.series.map((series) => series.name),
        rowCount: positions.length,
        hasGaps: model.series.some((series) => positions.some((position) => findValueAt(series, position) === null)),
        buildRows: (start, end) =>
            positions.slice(start, end).map((position) => ({
                header: formatPosition(model.meta.x, position),
                cells: model.series.map((series) => formatTableValue(findValueAt(series, position), decimals)),
            })),
    };
}

function addTimeZones(caption: string, model: ChartModel, positions: readonly Position[]): string {
    if (model.meta.x.type !== 'time') return caption;
    const firstPerOffset = new Map<number, number>();
    for (const position of positions) {
        if (typeof position !== 'number') continue;
        const offset = new Date(position).getTimezoneOffset();
        if (!firstPerOffset.has(offset)) firstPerOffset.set(offset, position);
    }
    const zones = new Set([...firstPerOffset.values()].map(findTimeZoneName));
    return zones.size > 0 ? `${caption}, tijden in ${[...zones].join(' en ')}` : caption;
}

function formatTableValue(value: number | null, decimals: number): string {
    if (value === null) return GAP_CELL;
    return formatValue(value, decimals);
}
