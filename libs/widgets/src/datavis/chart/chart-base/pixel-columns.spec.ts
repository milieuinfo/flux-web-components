import type { ChartModel, ChartSeries } from '../../models/chart.model';
import { buildPixelColumns } from './pixel-columns';

const buildModel = (series: ChartSeries[], type: 'number' | 'category' = 'number'): ChartModel => ({
    meta: { sources: [{ title: 'Vlaamse Milieumaatschappij' }], x: { type, title: 'Jaar' }, y: { type: 'number' } },
    series,
});

describe('jest - widgets - buildPixelColumns', () => {
    it('should count two columns per CSS pixel on a screen with two pixels per CSS pixel', () => {
        const model = buildModel([{ name: 'Gent', x: Float64Array.from([2020, 2022]), y: Float64Array.from([1, 2]) }]);
        expect(buildPixelColumns(model, 989, 2)?.count).toBe(1978);
    });

    it('should span the x-axis over all series, so every series falls on the same columns', () => {
        const model = buildModel([
            { name: 'Gent', x: Float64Array.from([2021, 2022]), y: Float64Array.from([1, 2]) },
            { name: 'Kruibeke', x: Float64Array.from([2019, 2020]), y: Float64Array.from([3, 4]) },
        ]);
        expect(buildPixelColumns(model, 500, 1)?.range).toEqual([2019, 2022]);
    });

    it('should keep at least one column while the chart has no width yet', () => {
        const model = buildModel([{ name: 'Gent', x: Float64Array.from([2020, 2022]), y: Float64Array.from([1, 2]) }]);
        expect(buildPixelColumns(model, 0, 2)?.count).toBe(1);
    });

    it('should have no columns without a position axis', () => {
        const model = buildModel([{ name: 'Gent', x: ['a', 'b'], y: Float64Array.from([1, 2]) }], 'category');
        expect(buildPixelColumns(model, 500, 2)).toBeUndefined();
    });
});
