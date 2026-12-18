import type { ChartModel } from '../models/chart.model';
import { findReferenceLabelPlaces } from './reference-label-places';
import type { ChartReference } from './reference-lines';

/** Een tekenvlak van 100 × 100 px, x van 0 tot 100 en waarden van 0 tot 1: 1 waarde-eenheid is 100 px. */
const AREA = { width: 100, height: 100 };
const POSITIONS: [number, number] = [0, 100];
const VALUES: [number, number] = [0, 1];
const LABEL = { width: 30, height: 10 };

const reference = (value: number): ChartReference => ({ value, label: 'Streefwaarde', extendsAxis: false });

const modelOf = (...series: [number[], number[]][]): ChartModel => ({
    meta: { sources: [], x: { type: 'number' }, y: { type: 'number', unit: 'µT' } },
    series: series.map(([x, y], index) => ({
        name: `Reeks ${index}`,
        x: Float64Array.from(x),
        y: Float64Array.from(y),
    })),
});

const place = (model: ChartModel, references: ChartReference[], sizes = references.map(() => LABEL)) =>
    findReferenceLabelPlaces(model, references, sizes, AREA, POSITIONS, VALUES);

describe('jest - widgets - findReferenceLabelPlaces', () => {
    it('should keep the label left above the line when no data passes there', () => {
        const flatLow = modelOf([
            [0, 100],
            [0.1, 0.1],
        ]);

        expect(place(flatLow, [reference(0.5)])).toEqual([{ x: 0, side: 'above', isFree: true }]);
    });

    it('should move the label to the right, past the data that runs through its spot', () => {
        // Hoog tot x = 40, daarna laag: het label boven 0,5 past pas rechts van de val.
        const high = modelOf([
            [0, 40, 41, 100],
            [0.55, 0.55, 0.1, 0.1],
        ]);

        const [label] = place(high, [reference(0.5)]);

        expect(label.side).toBe('above');
        expect(label.isFree).toBe(true);
        expect(label.x * AREA.width).toBeGreaterThanOrEqual(41);
    });

    it('should count the sloped segment between two points, not only the points', () => {
        // Twee punten ver uit elkaar; het lijnstuk ertussen kruist 0,55 rond x = 50.
        const crossing = modelOf([
            [0, 100],
            [0.1, 1],
        ]);

        const [label] = place(crossing, [reference(0.5)]);

        expect(label.x * AREA.width + LABEL.width).toBeLessThanOrEqual(50);
    });

    it('should put the label below the line when the data covers the whole width above it', () => {
        const justAbove = modelOf([
            [0, 100],
            [0.55, 0.55],
        ]);

        expect(place(justAbove, [reference(0.5)])).toEqual([{ x: 0, side: 'below', isFree: true }]);
    });

    it('should keep the label left above, without a free spot, when the data hides it everywhere', () => {
        const zigzag = modelOf([
            Array.from({ length: 101 }, (_, index) => index),
            Array.from({ length: 101 }, (_, index) => (index % 2 ? 0.95 : 0.05)),
        ]);

        expect(place(zigzag, [reference(0.5)])).toEqual([{ x: 0, side: 'above', isFree: false }]);
    });

    it('should fit a label between two series', () => {
        const low = [
            [0, 100],
            [0.1, 0.1],
        ] as [number[], number[]];
        const high = [
            [0, 100],
            [0.8, 0.8],
        ] as [number[], number[]];

        expect(place(modelOf(low, high), [reference(0.5)])).toEqual([{ x: 0, side: 'above', isFree: true }]);
    });

    it('should look at every series', () => {
        const low = [
            [0, 100],
            [0.1, 0.1],
        ] as [number[], number[]];
        const justAbove = [
            [0, 100],
            [0.55, 0.55],
        ] as [number[], number[]];

        expect(place(modelOf(low, justAbove), [reference(0.5)])[0].side).toBe('below');
    });

    it('should put the label below a line at the top of the axis, where there is no room above', () => {
        expect(
            place(
                modelOf([
                    [0, 100],
                    [0.1, 0.1],
                ]),
                [reference(1)],
            ),
        ).toEqual([{ x: 0, side: 'below', isFree: true }]);
    });

    it('should not put two labels on top of each other', () => {
        const flatLow = modelOf([
            [0, 100],
            [0.1, 0.1],
        ]);

        const [first, second] = place(flatLow, [reference(0.5), reference(0.52)]);

        expect(first).toEqual({ x: 0, side: 'above', isFree: true });
        expect(second.side === 'below' || second.x * AREA.width >= LABEL.width).toBe(true);
    });

    it('should skip missing values, which Plotly draws as a gap', () => {
        const gap = modelOf([
            [0, 10, 20, 90, 100],
            [0.1, NaN, 0.6, NaN, 0.1],
        ]);

        const [label] = place(gap, [reference(0.5)]);

        expect(label.isFree).toBe(true);
        expect(label.side).toBe('above');
        expect(label.x * AREA.width).toBeGreaterThan(20);
    });
});
