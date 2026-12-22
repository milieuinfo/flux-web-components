// Plotly heeft geen gedocumenteerde API voor "op welke pixel staat deze waarde".
// Daarom lezen we interne `_fullLayout` in;
// https://github.com/plotly/plotly.js/blob/v4.1.1/src/plots/cartesian/set_convert.js
type PlotlyAxis = { d2p(value: number | string): number; _offset: number; _length: number };
type PlotlyElement = HTMLElement & { _fullLayout?: { xaxis?: PlotlyAxis; yaxis?: PlotlyAxis } };

/** Tekenvlak binnen de assen; in px vanaf linksboven in het plotelement. */
export type PlotArea = { left: number; top: number; width: number; height: number };

export type PlotPixels = {
    area: PlotArea;
    toX(position: number | string): number;
    toY(value: number): number;
};

export function readPlotPixels(plotElement: HTMLElement): PlotPixels | null {
    const { xaxis, yaxis } = (plotElement as PlotlyElement)._fullLayout ?? {};
    if (!xaxis || !yaxis) return null; // Plotly heeft nog niet getekend
    return {
        area: { left: xaxis._offset, top: yaxis._offset, width: xaxis._length, height: yaxis._length },
        // `d2p` (data to pixel) telt vanaf het begin van de as; `_offset` is waar die as in het element begint.
        toX: (position) => xaxis.d2p(position) + xaxis._offset,
        toY: (value) => yaxis.d2p(value) + yaxis._offset,
    };
}
