import type { ChartModel, ChartSeries, DataState } from '../models/chart.model';
import { validateChartModel } from './chart-model-validation';

/** Het model om te tekenen, of `null` als er (nog) niets te tekenen valt.
 *
 * @example
 * const model = findModel(state)
 * if (!model) return;
 * draw(model); */
export function findModel(dataState: DataState | undefined): ChartModel | null {
    return dataState && 'model' in dataState ? dataState.model : null;
}

/** Bepaalt wat een grafiek rendert. */
export function classifyDataState(model: ChartModel): Exclude<DataState, { status: 'loading' }> {
    const problems = validateChartModel(model);

    if (problems.length > 0) return { status: 'error', problems };
    if (!model.series.some(hasValue)) return { status: 'empty' };
    if (model.series.some(hasGap)) return { status: 'partial', model };

    return { status: 'data', model };
}

// Een reeks zonder metingen in de periode: een bron geeft de reeks, maar zonder punten.
function hasValue(series: ChartSeries): boolean {
    return series.y.some((value) => !Number.isNaN(value));
}

function hasGap(series: ChartSeries): boolean {
    return series.y.some((value) => Number.isNaN(value));
}
