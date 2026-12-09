import type { ChartTheme } from '../utils/chart-theme';

let context: CanvasRenderingContext2D | null | undefined;

/** Breedte van labeltekst in px, met de letter- en woordafstand van de grafiek.
 *  https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/measureText */
export function measureTextWidth(text: string, theme: ChartTheme, fontWeight = 400): number {
    context ??= document.createElement('canvas').getContext('2d');
    if (!context) return text.length * theme.fontSize; // ruwe schatting zonder canvas
    context.font = `${fontWeight} ${theme.fontSize}px ${theme.fontFamily}`;
    const spaces = text.split(' ').length - 1;
    return context.measureText(text).width + text.length * theme.letterSpacing + spaces * theme.wordSpacing;
}
