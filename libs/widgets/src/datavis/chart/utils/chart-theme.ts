/** Het font en de kleuren die die worden doorgegeven aan Plotly. Via
 *  `buildLayout` worden deze als attributen op de svg gezet. */
export type ChartTheme = {
    fontFamily: string;
    fontSize: number;
    /** Extra ruimte per teken en per spatie in px, bv. uit een stylesheet voor tekstafstand (WCAG 1.4.12). */
    letterSpacing: number;
    wordSpacing: number;
    textColor: string;
    /** Rasterlijnen van de waarde/x-as. */
    gridColor: string;
    /** Nullijn, ticks en ticklabels. */
    axisColor: string;
    /** Referentielijnen en hun labels. */
    referenceColor: string;
    backgroundColor: string;
};

/** Leest berekende waarden uit de CSS van `.plot` (vl-chart.flux-css.ts)
 *  aangezien Plotly geen `var()` kan inlezen. Wordt opgeroepen bij elke
 *  nieuwe draw van de grafiek en PNG-export. */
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
