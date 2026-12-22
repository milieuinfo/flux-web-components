import type { PixelColumns } from '../chart-base/pixel-columns';
import { selectM4Points } from './m4-points';

const range = (count: number) => Float64Array.from({ length: count }, (_, i) => i);
/** `count` kolommen van de eerste tot de laatste x. */
const spanning = (x: ArrayLike<number>, count: number): PixelColumns => ({ count, range: [x[0], x[x.length - 1]] });

/** Een willekeurige wandeling met pieken, elke keer dezelfde (vaste seed). */
function buildWalk(count: number): Float64Array {
    let seed = 12345;
    const random = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
    let value = 0;
    return Float64Array.from({ length: count }, () => (value += random() - 0.5 + (random() < 0.002 ? 8 : 0)));
}

/**
 * Een lijn in twee kleuren, zoals in de stelling van het M4-artikel: elke pixel waar een lijnstuk door loopt
 * (Amanatides en Woo, grid traversal). `columns` × `rows` pixels; x loopt over `xRange`, y over alle waarden.
 */
function rasterize(x: Float64Array, y: Float64Array, indexes: number[], xRange: [number, number], columns: number) {
    const rows = 40;
    let low = Infinity;
    let high = -Infinity;
    for (const value of y) {
        low = Math.min(low, value);
        high = Math.max(high, value);
    }
    const toPixel = (i: number): [number, number] => [
        ((x[i] - xRange[0]) / (xRange[1] - xRange[0])) * columns,
        ((y[i] - low) / (high - low)) * rows * 0.999,
    ];
    const pixels = new Set<string>();
    for (let n = 1; n < indexes.length; n++) {
        const [x0, y0] = toPixel(indexes[n - 1]);
        const [x1, y1] = toPixel(indexes[n]);
        let column = Math.floor(x0);
        let row = Math.floor(y0);
        const [lastColumn, lastRow] = [Math.floor(x1), Math.floor(y1)];
        const [stepX, stepY] = [Math.sign(x1 - x0), Math.sign(y1 - y0)];
        const [deltaX, deltaY] = [Math.abs(1 / (x1 - x0)), Math.abs(1 / (y1 - y0))];
        let nextX = stepX > 0 ? (column + 1 - x0) * deltaX : (x0 - column) * deltaX;
        let nextY = stepY > 0 ? (row + 1 - y0) * deltaY : (y0 - row) * deltaY;
        pixels.add(`${column},${row}`);
        for (let steps = Math.abs(lastColumn - column) + Math.abs(lastRow - row); steps > 0; steps--) {
            const isStepX = row === lastRow || (column !== lastColumn && nextX < nextY);
            if (isStepX) {
                column += stepX;
                nextX += deltaX;
            } else {
                row += stepY;
                nextY += deltaY;
            }
            pixels.add(`${column},${row}`);
        }
    }
    return pixels;
}

const countDifferentPixels = (a: Set<string>, b: Set<string>) =>
    [...a].filter((pixel) => !b.has(pixel)).length + [...b].filter((pixel) => !a.has(pixel)).length;

describe('jest - widgets - selectM4Points', () => {
    it('should keep every point when there are few per pixel', () => {
        expect(selectM4Points(range(8), Float64Array.from([1, 2, 3, 4, 5, 6, 7, 8]), spanning(range(8), 2))).toEqual([
            0, 1, 2, 3, 4, 5, 6, 7,
        ]);
    });

    it('should keep first, lowest, highest and last per pixel column', () => {
        const y = Float64Array.from({ length: 100 }, (_, i) => (i === 37 ? 9 : i === 12 ? -9 : 1));
        expect(selectM4Points(range(100), y, spanning(range(100), 2))).toEqual([0, 12, 37, 49, 50, 99]);
    });

    it('should keep a single peak in a year of minute data', () => {
        const count = 525_600;
        const y = new Float64Array(count).fill(0.3);
        y[123_456] = 4.2;
        const kept = selectM4Points(range(count), y, spanning(range(count), 900));
        expect(kept.length).toBeLessThanOrEqual(900 * 4);
        expect(kept).toContain(123_456);
    });

    it('should break the line at a gap, once per gap', () => {
        const y = Float64Array.from({ length: 100 }, (_, i) => (i >= 40 && i < 45 ? NaN : 1));
        const kept = selectM4Points(range(100), y, spanning(range(100), 2));
        expect(kept.filter((i) => Number.isNaN(y[i]))).toEqual([40]);
        expect(kept).toEqual(expect.arrayContaining([39, 45]));
    });

    it('should keep every point when x is not sorted', () => {
        const x = Float64Array.from({ length: 100 }, (_, i) => 100 - i);
        expect(selectM4Points(x, new Float64Array(100), spanning(x, 2))).toHaveLength(100);
    });

    describe('pixel for pixel, in two colours', () => {
        const COUNT = 20_000;
        const COLUMNS = 97;
        const x = range(COUNT);
        const y = buildWalk(COUNT);
        const xRange: [number, number] = [0, COUNT];
        const all = Array.from(x, (_, i) => i);
        const original = rasterize(x, y, all, xRange, COLUMNS);

        it('should draw the same pixels as all data when the groups are the pixel columns', () => {
            const kept = selectM4Points(x, y, { count: COLUMNS, range: xRange });
            expect(kept.length).toBeLessThanOrEqual(4 * COLUMNS);
            expect(countDifferentPixels(rasterize(x, y, kept, xRange, COLUMNS), original)).toBe(0);
        });

        it('should stay exact with twice as many groups, as on a screen with two pixels per CSS pixel', () => {
            const kept = selectM4Points(x, y, { count: 2 * COLUMNS, range: xRange });
            expect(countDifferentPixels(rasterize(x, y, kept, xRange, COLUMNS), original)).toBe(0);
        });

        // De fout die vl-chart-line maakte: de breedte van de hele grafiek, met de marges, is zo'n 27% te breed.
        it('should miss pixels when the groups do not match the pixel columns', () => {
            const kept = selectM4Points(x, y, { count: Math.round(1.27 * COLUMNS), range: xRange });
            expect(countDifferentPixels(rasterize(x, y, kept, xRange, COLUMNS), original)).toBeGreaterThan(0);
        });

        it('should take its columns from the axis, not from the first and last point of the series', () => {
            const later = x.subarray(5_000);
            const kept = selectM4Points(later, y.subarray(5_000), { count: COLUMNS, range: xRange }).map(
                (i) => i + 5_000,
            );
            const own = rasterize(
                x,
                y,
                Array.from(later, (_, i) => i + 5_000),
                xRange,
                COLUMNS,
            );
            expect(countDifferentPixels(rasterize(x, y, kept, xRange, COLUMNS), own)).toBe(0);
        });
    });

    it('should stay in ascending order', () => {
        const y = Float64Array.from({ length: 10_000 }, () => Math.random());
        const kept = selectM4Points(range(10_000), y, spanning(range(10_000), 50));
        expect(kept).toEqual([...kept].sort((a, b) => a - b));
    });
});
