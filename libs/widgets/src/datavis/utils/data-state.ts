import type { ChartModel, ChartSeries, DataState } from '../models/chart.model';
import { validateChartModel } from './chart-model-validation';

/** Het model om te tekenen.
 *
 * @example
 * const model = findModel(state)
 * if (!model) return;
 * draw(model); */
export function findModel(dataState: DataState | undefined): ChartModel | null {
    return dataState && 'model' in dataState ? dataState.model : null;
}

export function classifyDataState(model: ChartModel): Exclude<DataState, { status: 'idle' | 'loading' }> {
    const problems = validateChartModel(model);

    if (problems.length > 0) return { status: 'error', problems };
    if (!model.series.some(hasValue)) return { status: 'empty' };

    return { status: 'data', model };
}

// Voor een reeks zonder metingen in de geselecteerde periode.
function hasValue(series: ChartSeries): boolean {
    return series.y.some((value) => !Number.isNaN(value));
}
