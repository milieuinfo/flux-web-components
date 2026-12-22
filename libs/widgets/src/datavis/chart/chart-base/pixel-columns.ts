import type { ChartModel } from '../../models/chart.model';
import { buildPositionRange } from '../../layouts/axis-ranges';

/**
 * `count`: hoeveel pixels het tekenvlak breed is.
 * `range`: de x-waarden aan de linker- en rechterrand.
 *
 * @see M4 (m4-points.ts) https://www.vldb.org/pvldb/vol7/p797-jugel.pdf.
 */
export interface PixelColumns {
    readonly count: number;
    readonly range: readonly [number, number];
}

/**
 * `drawingWidth`: de breedte van het tekenvlak in CSS-pixels.
 *
 * @example Een scherm met `devicePixelRatio = 2` heeft twee echte
 * pixels per CSS-pixel, en dus ook twee kolommen.
 */
export function buildPixelColumns(
    model: ChartModel,
    drawingWidth: number,
    devicePixelRatio: number,
): PixelColumns | undefined {
    const range = buildPositionRange(model);
    if (!range) return undefined;
    // Minstens één kolom: zonder breedte is er nog niets te zien, en de ResizeObserver tekent opnieuw zodra die er is.
    return { count: Math.max(1, Math.round(drawingWidth * devicePixelRatio)), range };
}
