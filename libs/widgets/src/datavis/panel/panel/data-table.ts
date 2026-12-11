import { buildAxisTitle } from '../../layouts/axis-titles';
import { collectPositions } from '../../layouts/hover-positions';
import { findTimeZoneName, formatPosition } from '../../layouts/time-format';
import { countDecimalsInData, formatValue } from '../../layouts/value-format';
import type { ChartModel } from '../../models/chart.model';
import { findValueAt } from '../../utils/series';

export interface DataTable {
    /** het Caption van de tabel: Wat de waarden zijn, de eenheid, ... */
    caption: string;
    rowHeaderTitle: string;
    columns: string[];
    rows: { header: string; cells: string[] }[];
    hasGaps: boolean;
}

const FALLBACK_CAPTION = 'Cijfers bij de grafiek';
const GAP_CELL = '';

export function buildDataTable(model: ChartModel): DataTable {
    const decimals = countDecimalsInData(model);
    const positions = collectPositions(model);
    const rows = positions.map((position) => ({
        header: formatPosition(model.meta.x, position),
        cells: model.series.map((series) => formatTableValue(findValueAt(series, position), decimals)),
    }));
    // Achteraf afgeleid uit de rijen, niet bijgehouden tijdens het opbouwen: dan kunnen ze niet uit elkaar lopen.
    const hasGaps = rows.some((row) => row.cells.includes(GAP_CELL));
    return {
        caption: addTimeZones(buildAxisTitle(model.meta.y) ?? FALLBACK_CAPTION, model, positions),
        rowHeaderTitle: buildAxisTitle(model.meta.x) ?? '',
        columns: model.series.map((series) => series.name),
        rows,
        hasGaps,
    };
}

/** De tijden staan zonder tijdzone in de rijen; de caption noemt ze één keer, bv. "…, tijden in CET". Een periode
 *  over de overgang naar zomer- of wintertijd noemt beide. */
function addTimeZones(caption: string, model: ChartModel, positions: (number | string)[]): string {
    if (model.meta.x.type !== 'time') return caption;
    const zones = new Set(
        positions.filter((position): position is number => typeof position === 'number').map(findTimeZoneName),
    );
    return zones.size > 0 ? `${caption}, tijden in ${[...zones].join(' en ')}` : caption;
}

function formatTableValue(value: number | null, decimals: number): string {
    if (value === null) return GAP_CELL;
    return formatValue(value, decimals);
}
