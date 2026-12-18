import type { PixelColumns } from '../chart-base/pixel-columns';

const POINTS_PER_COLUMN = 4; // eerste, laagste, hoogste en laatste

/**
 * Vereenvoudigt een lijn voor een grafiek met `columns` pixelkolommen,
 * zodat de vorm en pieken behouden blijven zonder alle datapunten te tekenen.
 *
 * Per kolom bewaart het algoritme maximaal 4 punten: het laagste en hoogste punt (voor de pieken),
 * en het eerste en laatste punt (voor een strakke aansluiting op de volgende kolom). Zo blijft een jaar
 * aan minuutdata (525.600 punten) op 900 kolommen beperkt tot hoogstens 3.600 punten.
 *
 * Geeft de gekozen puntindexen terug. Alle punten blijven behouden als er al hoogstens 4 punten per
 * kolom zijn, of als `x` niet oplopend is (omdat de lijn dan terugloopt en niet netjes per kolom valt).
 *
 * @see M4, Jugel et al. 2014: https://www.vldb.org/pvldb/vol7/p797-jugel.pdf (exact voor een lijn zonder
 *      anti-aliasing; met anti-aliasing niet van het origineel te onderscheiden: https://arxiv.org/abs/2304.00900)
 */
export function selectM4Points(x: ArrayLike<number>, y: ArrayLike<number>, columns: PixelColumns): number[] {
    const count = x.length;
    if (count <= columns.count * POINTS_PER_COLUMN || !isAscending(x))
        return Array.from({ length: count }, (_, i) => i);

    const [first, last] = columns.range;
    const span = last - first || 1;
    const kept: number[] = [];
    let segment: { column: number; first: number; low: number; high: number; last: number } | null = null;

    const flush = () => {
        if (!segment) return;
        const indexes = [...new Set([segment.first, segment.low, segment.high, segment.last])].sort((a, b) => a - b);
        kept.push(...indexes);
        segment = null;
    };

    for (let index = 0; index < count; index++) {
        const value = y[index];
        if (Number.isNaN(value)) {
            flush();
            if (!Number.isNaN(y[kept[kept.length - 1]])) kept.push(index);
            continue;
        }
        // Een punt op of voorbij de rand valt in de eerste of laatste kolom.
        const column = Math.max(
            0,
            Math.min(columns.count - 1, Math.floor(((x[index] - first) / span) * columns.count)),
        );
        if (segment && segment.column !== column) flush();
        if (!segment) {
            segment = { column, first: index, low: index, high: index, last: index };
            continue;
        }
        if (value < y[segment.low]) segment.low = index;
        if (value > y[segment.high]) segment.high = index;
        segment.last = index;
    }
    flush();
    return kept;
}

function isAscending(x: ArrayLike<number>): boolean {
    for (let index = 1; index < x.length; index++) {
        if (!(x[index] >= x[index - 1])) return false;
    }
    return true;
}
