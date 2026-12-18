import type { Layout } from 'plotly.js-basic-dist-min';
// Laadt ook de aanvullingen op @types/plotly.js (ticklabelstandoff) als een tsconfig de map niet meeneemt.
import type {} from './plotly-augment';
import { buildEdgeGridLines, buildPositionRange, buildPositionStep, type ValueScale } from '../../layouts/axis-ranges';
import { buildAxisTitle } from '../../layouts/axis-titles';
import type { LabelPlace } from '../../layouts/reference-label-places';
import { buildReferenceLabels, buildReferenceShapes, type ChartReference } from '../../layouts/reference-lines';
import { timeAxis, toLocalDateTime } from '../../layouts/time-format';
import { buildValueFormat, countDecimalsInData } from '../../layouts/value-format';
import type { ChartModel } from '../../models/chart.model';
import type { ChartTheme } from '../utils/chart-theme';
import { chartDefaults, type ChartMargin } from './vl-chart.defaults';

export type PlotLayoutInput = {
    model: ChartModel;
    theme: ChartTheme;
    valueScale: ValueScale;
    margin: ChartMargin;
    /** Wat het grafiektype zelf toevoegt. Bij `vl-chart-line`: de naam van elke reeks aan het einde van haar lijn. */
    chartLayout: Partial<Layout>;
    /** De `vl-chart-reference`-tags waarvan de waarde op de y-as past. Elk wordt een stippellijn met label. */
    references: readonly ChartReference[];
    /** Alle `vl-chart-reference`-tags, ook die buiten de y-as. Hun volgorde kiest het patroon van elke lijn. */
    allReferences?: readonly ChartReference[];
    /** Per lijn uit `references`: waar haar label komt (hoe ver naar rechts, boven of onder de lijn), zonder de data
     *  te bedekken. */
    referencePlaces?: readonly LabelPlace[];
    size: { width: number; height: number };
};

export function buildPlotLayout({
    model,
    theme,
    valueScale,
    margin,
    chartLayout,
    references,
    allReferences,
    referencePlaces,
    size,
}: PlotLayoutInput): Partial<Layout> {
    return {
        width: size.width,
        height: size.height,
        margin: { t: margin.top, r: margin.right, b: margin.bottom, l: margin.left },
        font: { family: theme.fontFamily, size: theme.fontSize, color: theme.textColor },
        // Op elke afstand de dichtstbijzijnde x: de tooltip verschijnt overal in het tekenvlak, niet enkel vlak bij een punt.
        hovermode: 'x',
        hoverdistance: -1,
        separators: chartDefaults.separators,
        xaxis: buildPositionAxis(model, theme),
        yaxis: buildValueAxis(model, theme, valueScale),
        ...chartLayout,
        annotations: [
            ...(chartLayout.annotations ?? []),
            ...buildReferenceLabels(
                references,
                model.meta.y.unit,
                theme.referenceColor,
                theme.backgroundColor,
                referencePlaces,
            ),
        ],
        shapes: [
            ...buildEdgeGridLines(valueScale.range, theme.gridColor),
            ...(chartLayout.shapes ?? []),
            ...buildReferenceShapes(references, theme.referenceColor, allReferences),
        ],
    };
}

function buildPositionAxis(model: ChartModel, theme: ChartTheme): Partial<Layout['xaxis']> {
    const range = buildPositionRange(model);
    const isTime = model.meta.x.type === 'time';
    const step = buildPositionStep(model);
    return {
        ...(isTime ? timeAxis : {}),
        // Gehele posities (bv. jaren) krijgen een gehele stap; `tick0: 0` houdt de ticks op ronde getallen (2020, 2022).
        ...(step ? { tick0: 0, dtick: step } : {}),
        range: isTime && range ? range.map(toLocalDateTime) : range,
        fixedrange: true, // geen zoom
        automargin: true,
        showgrid: false,
        showline: false,
        zeroline: false,
        ticks: 'outside',
        ticklen: chartDefaults.tickLength,
        tickcolor: theme.axisColor,
        tickfont: { color: theme.axisColor },
        ticklabelstandoff: chartDefaults.positionTickLabelStandoff,
        title: {
            text: isTime ? undefined : buildAxisTitle(model.meta.x),
            font: { size: theme.fontSize, color: theme.axisColor },
            standoff: chartDefaults.positionTitleStandoff,
        },
    };
}

function buildValueAxis(model: ChartModel, theme: ChartTheme, { range, step }: ValueScale): Partial<Layout['yaxis']> {
    return {
        range,
        fixedrange: true,
        tick0: 0,
        dtick: step,
        automargin: true,
        showline: false,
        gridcolor: theme.gridColor,
        zeroline: true,
        zerolinecolor: theme.axisColor,
        zerolinewidth: chartDefaults.zeroLineWidth,
        exponentformat: 'none', // getallen voluit: 1.250, niet 1.25k
        separatethousands: true,
        hoverformat: buildValueFormat(countDecimalsInData(model)),
        tickfont: { color: theme.axisColor },
        ticklabelstandoff: chartDefaults.valueTickLabelStandoff,
    };
}
