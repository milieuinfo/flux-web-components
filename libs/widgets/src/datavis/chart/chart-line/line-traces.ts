import type { PlotData } from 'plotly.js-basic-dist-min';
import type { ChartAxis, ChartModel, ChartSeries } from '../../models/chart.model';
import { findLastDataPointIndex } from '../../utils/series';
import { toPlotlyX } from '../../layouts/time-format';
import type { PixelColumns } from '../chart-base/pixel-columns';
import { selectM4Points } from './m4-points';

const LINE_WIDTH = 2;
const MARKER_SIZE = 7;

export function buildMarkerSizes(series: ChartSeries, xAxisType: ChartAxis['type']): number[] {
    const { y } = series;
    const hasValue = (index: number) => index >= 0 && index < y.length && !Number.isNaN(y[index]);
    const lastIndex = findLastDataPointIndex(series, xAxisType);
    return Array.from(y, (_, index) => {
        const isLast = index === lastIndex;
        const isAlone = hasValue(index) && !hasValue(index - 1) && !hasValue(index + 1);
        if (isLast || isAlone) return MARKER_SIZE;
        return 0;
    });
}

/** Eén lijn per reeks, met enkel de punten die de pixelkolommen van het
 *  tekenvlak kunnen tonen (`selectM4Points`). */
export function buildLineTraces(
    model: ChartModel,
    colors: readonly string[],
    backgroundColor: string,
    columns: PixelColumns | undefined,
): Partial<PlotData>[] {
    return model.series.map((series, index): Partial<PlotData> => {
        const color = colors[index % colors.length];
        const kept = columns && series.x instanceof Float64Array ? selectM4Points(series.x, series.y, columns) : null;
        const pick = <T>(values: T[]): T[] => (kept ? kept.map((i) => values[i]) : values);
        return {
            type: 'scatter',
            mode: 'lines+markers',
            name: series.name,
            x: toPlotlyX(model.meta.x, kept ? Float64Array.from(kept, (i) => series.x[i] as number) : series.x),
            y: pick(Array.from(series.y, (value) => (Number.isNaN(value) ? null : value))),
            customdata: kept ?? undefined,
            connectgaps: false,
            cliponaxis: false,
            line: { color, width: LINE_WIDTH, simplify: false },
            marker: {
                size: pick(buildMarkerSizes(series, model.meta.x.type)),
                color: backgroundColor,
                line: { color, width: LINE_WIDTH },
            },
        };
    });
}
