import type { Annotations, Shape } from 'plotly.js-basic-dist-min';
import type { ChartModel } from '../models/chart.model';
import { buildValueScale, type ValueScale } from './axis-ranges';
import { LABEL_GAP, type LabelPlace } from './reference-label-places';
import { countDecimalsInValue, formatValue } from './value-format';

export type ChartReference = { value: number; label: string; extendsAxis: boolean };

const OUT_OF_RANGE_ARROWS = { above: '↑', below: '↓' };
export const REFERENCE_DASHES = ['dash', 'dot', 'dashdot', 'longdash'] as const;

export type PlacedReferences = {
    valueScale: ValueScale;
    inRange: ChartReference[];
    outOfRange: ChartReference[];
};

/** Breidt de y-as uit voor referenties met `extendsAxis`. */
export function placeReferences(model: ChartModel, references: readonly ChartReference[]): PlacedReferences {
    const axisValues = references.filter((reference) => reference.extendsAxis).map((reference) => reference.value);
    const valueScale = buildValueScale(model, axisValues);
    const inRange = references.filter((reference) => isReferenceInRange(reference, valueScale.range));
    const outOfRange = references.filter((reference) => !inRange.includes(reference));
    return { valueScale, inRange, outOfRange };
}

export function findOutOfRangeArrow(reference: ChartReference, valueScale: ValueScale): string {
    return reference.value > valueScale.range[1] ? OUT_OF_RANGE_ARROWS.above : OUT_OF_RANGE_ARROWS.below;
}

/** De notities boven de grafiek als tekst, met hun pijl, bv. "↑ EU-referentieniveau: 100 µT". */
export function describeOutOfRangeReferences(placed: PlacedReferences, unit?: string): string[] {
    return placed.outOfRange.map(
        (reference) => `${findOutOfRangeArrow(reference, placed.valueScale)} ${describeReference(reference, unit)}`,
    );
}

export function describeReference(reference: ChartReference, unit?: string): string {
    const value = formatValue(reference.value, countDecimalsInValue(reference.value), unit);
    return reference.label ? `${reference.label}: ${value}` : value;
}

export function isReferenceInRange(reference: ChartReference, range: readonly [number, number]): boolean {
    return reference.value >= range[0] && reference.value <= range[1];
}

/**
 * Bouwt Plotly-lijnen voor referentielijnen.
 *
 * @param allReferences Volledige lijst vóór filtering op asbereik, zodat
 * elke lijn zijn vaste patroon behoudt ook als een andere referentielijn
 * buiten beeld valt.
 */
export function buildReferenceShapes(
    references: readonly ChartReference[],
    color: string,
    allReferences: readonly ChartReference[] = references,
): Partial<Shape>[] {
    return references.map((reference) => ({
        type: 'line',
        layer: 'above',
        xref: 'paper',
        x0: 0,
        x1: 1,
        yref: 'y',
        y0: reference.value,
        y1: reference.value,
        line: { color, width: 1, dash: REFERENCE_DASHES[allReferences.indexOf(reference) % REFERENCE_DASHES.length] },
    }));
}

export const LABEL_PADDING = 2;

/** Bouwt Plotly-annotaties voor referentielijn-labels op hun berekende positie. */
export function buildReferenceLabels(
    references: readonly ChartReference[],
    unit: string | undefined,
    color: string,
    backgroundColor: string,
    places: readonly LabelPlace[] = [],
): Partial<Annotations>[] {
    return references.map((reference, index) => {
        const place = places[index] ?? { x: 0, side: 'above', isFree: true };
        const isAbove = place.side === 'above';
        return {
            xref: 'paper',
            x: place.x,
            xanchor: 'left',
            y: reference.value,
            yanchor: isAbove ? 'bottom' : 'top',
            yshift: isAbove ? LABEL_GAP : -LABEL_GAP,
            text: describeReference(reference, unit),
            showarrow: false,
            // het label kan een klein stukje van de data bedekken,
            // maar blijft leesbaar volgens WCAG 1.4.3 regels.
            bgcolor: backgroundColor,
            borderpad: LABEL_PADDING,
            font: { color },
        };
    });
}
