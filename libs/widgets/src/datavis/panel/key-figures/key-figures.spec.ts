import { compareToReference, computeKeyFigures, describeMaximumPosition } from './key-figures';

const series = (y: number[]) => ({
    name: 'Meetpunt Beringen',
    x: Float64Array.from(y.map((_, index) => 1000 * index)),
    y: Float64Array.from(y),
});

describe('computeKeyFigures', () => {
    it('should find the highest value with its position, and the average', () => {
        const figures = computeKeyFigures(series([0.2, 0.6, 0.4]));
        expect(figures?.maximum).toEqual({ value: 0.6, position: 1000 });
        expect(figures?.average).toBeCloseTo(0.4);
    });

    it('should skip gaps', () => {
        expect(computeKeyFigures(series([NaN, 0.3, NaN, 0.5]))).toEqual({
            name: 'Meetpunt Beringen',
            maximum: { value: 0.5, position: 3000 },
            average: 0.4,
        });
    });

    it('should keep the first time of a maximum that occurs twice', () => {
        expect(computeKeyFigures(series([0.5, 0.5]))?.maximum.position).toBe(0);
    });

    it('should return null for a series with only gaps or no values', () => {
        expect(computeKeyFigures(series([NaN, NaN]))).toBeNull();
        expect(computeKeyFigures(series([]))).toBeNull();
    });

    it('should read the position of a category axis', () => {
        const categories = { name: 'Gent', x: ['2023', '2024'], y: Float64Array.from([1, 2]) };
        expect(computeKeyFigures(categories)?.maximum.position).toBe('2024');
    });
});

describe('describeMaximumPosition', () => {
    const morning = new Date(2025, 11, 1, 7, 35).getTime();

    it('should give only the time within one day', () => {
        expect(describeMaximumPosition('time', morning, true)).toBe('om 07:35');
    });

    it('should add the day over a longer period', () => {
        expect(describeMaximumPosition('time', morning, false)).toMatch(/^1 dec\.? 2025 om 07:35$/);
    });

    it('should give the position itself on another axis', () => {
        expect(describeMaximumPosition('number', 2021, true)).toBe('2021');
        expect(describeMaximumPosition('category', 'Gent', false)).toBe('Gent');
    });
});

describe('compareToReference', () => {
    it('should tell below, equal and above', () => {
        expect(compareToReference(0.38, 0.4)).toBe('below');
        expect(compareToReference(0.4, 0.4)).toBe('equal');
        expect(compareToReference(0.41, 0.4)).toBe('above');
    });
});
