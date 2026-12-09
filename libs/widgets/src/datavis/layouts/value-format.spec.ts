import type { ChartModel, ChartSeries } from '../models/chart.model';
import { buildValueFormat, countDecimalsInData, countDecimalsInValue, formatValue } from './value-format';

const buildSeries = (name: string, y: number[]): ChartSeries => ({
    name,
    x: Float64Array.from(y.map((_, i) => 2020 + i)),
    y: Float64Array.from(y),
});

const buildModel = (series: ChartSeries[]): ChartModel => ({
    meta: {
        sources: [{ title: 'Vlaamse Milieumaatschappij' }],
        x: { type: 'number', title: 'Jaar' },
        y: { type: 'number', unit: 'µg/m³' },
    },
    series,
});

describe('jest - widgets - countDecimalsInData', () => {
    it('should give 0 for whole numbers', () => {
        expect(countDecimalsInData(buildModel([buildSeries('Meetpunt Gent', [12, 15, 13])]))).toBe(0);
    });

    it('should take the most decimals of all series', () => {
        const model = buildModel([buildSeries('Meetpunt Gent', [12.5, 13]), buildSeries('Meetpunt Antwerpen', [0.25])]);

        expect(countDecimalsInData(model)).toBe(2);
    });

    it('should ignore rounding noise', () => {
        expect(countDecimalsInData(buildModel([buildSeries('Meetpunt Gent', [0.1 + 0.2])]))).toBe(1);
    });

    it('should ignore gaps', () => {
        expect(countDecimalsInData(buildModel([buildSeries('Meetpunt Gent', [12.5, NaN])]))).toBe(1);
    });

    it('should show at most 3 decimals', () => {
        expect(countDecimalsInData(buildModel([buildSeries('Meetpunt Gent', [Math.PI])]))).toBe(3);
    });

    it('should count the same as each value apart, also for large values and rounding noise', () => {
        // Een vaste reeks: metingen met 0 tot 3 decimalen, groot en klein, met en zonder ruis van een berekening.
        let seed = 7;
        const next = () => (seed = (seed * 1_103_515_245 + 12_345) % 2 ** 31) / 2 ** 31;
        const values = Array.from({ length: 20_000 }, (_, index) => {
            const decimals = index % 3;
            const scale = 10 ** Math.floor(next() * 8 - 2);
            const value = Math.round(next() * scale * 10 ** decimals) / 10 ** decimals;
            return index % 5 === 0 ? value + 0.1 + 0.2 - 0.3 : value;
        });

        for (let start = 0; start < values.length; start += 100) {
            const part = values.slice(start, start + 100);
            const expected = Math.max(...part.map(countDecimalsInValue));
            expect(countDecimalsInData(buildModel([buildSeries('Meetpunt Gent', part)]))).toBe(expected);
        }
    });
});

describe('jest - widgets - buildValueFormat', () => {
    it('should group thousands and fix the decimals', () => {
        expect(buildValueFormat(1)).toBe(',.1f');
    });
});

describe('jest - widgets - formatValue', () => {
    it('should use a decimal comma and a thousands dot', () => {
        expect(formatValue(1250.5, 1)).toBe('1.250,5');
    });

    it('should pad to the same number of decimals', () => {
        expect(formatValue(13, 1)).toBe('13,0');
    });

    it('should keep the unit on the same line as the number', () => {
        expect(formatValue(13, 1, 'µg/m³')).toBe('13,0\u00A0µg/m³');
    });
});
