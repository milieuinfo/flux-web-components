// @types/plotly.js loopt achter op plotly.js 4; hier vullen we types aan
// die er nog niet in staan.
import 'plotly.js';

declare module 'plotly.js' {
    interface LayoutAxis {
        /** Afstand in px tussen as en labels (plotly.js ≥ 2.29). */
        ticklabelstandoff?: number;
    }
}
