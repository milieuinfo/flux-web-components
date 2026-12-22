/** Het font en de kleuren die die worden doorgegeven aan Plotly. Via
 *  `buildLayout` worden deze als attributen op de svg gezet. */
export type ChartTheme = {
    fontFamily: string;
    fontSize: number;
    letterSpacing: number;
    wordSpacing: number;
    textColor: string;
    gridColor: string; // rasterlijnen x-as
    axisColor: string; // nullijn, tick en ticklabels
    referenceColor: string; // referentielijnen en bijhorende labels
    backgroundColor: string;
};

/** Leest berekende waarden uit de CSS van `.plot` (vl-chart.css.ts)
 *  aangezien Plotly geen `var()` kan inlezen. */
export function readChartTheme(plotElement: HTMLElement): ChartTheme {
    const style = getComputedStyle(plotElement);
    return {
        fontFamily: style.fontFamily,
        fontSize: parseFloat(style.fontSize),
        letterSpacing: parseFloat(style.letterSpacing) || 0, // 'normal' is 0
        wordSpacing: parseFloat(style.wordSpacing) || 0,
        textColor: style.color,
        gridColor: style.getPropertyValue('--vl-chart-grid-color').trim(),
        axisColor: style.getPropertyValue('--vl-chart-axis-color').trim(),
        referenceColor: style.getPropertyValue('--vl-chart-reference-color').trim(),
        backgroundColor: style.getPropertyValue('--vl-chart-background').trim(),
    };
}
