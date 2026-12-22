import type { ChartModel, ChartSeries } from '../../models/chart.model';
import { findTimeZoneName } from '../../layouts/time-format';
import { buildDataTable } from './data-table';

const buildSeries = (name: string, x: number[], y: number[]): ChartSeries => ({
    name,
    x: Float64Array.from(x),
    y: Float64Array.from(y),
});

const buildModel = (series: ChartSeries[]): ChartModel => ({
    meta: {
        sources: [{ title: 'Vlaamse Milieumaatschappij' }],
        x: { type: 'number', title: 'Jaar' },
        y: { type: 'number', title: 'Concentratie', unit: 'µg/m³' },
    },
    series,
});

describe('jest - widgets - buildDataTable', () => {
    it('should give one row per x and one column per series', () => {
        const table = buildDataTable(
            buildModel([
                buildSeries('Meetpunt Gent', [2020, 2021], [12.5, 13]),
                buildSeries('Meetpunt Antwerpen', [2020, 2021], [15.2, 14.7]),
            ]),
        );

        expect(table.rowHeaderTitle).toBe('Jaar');
        expect(table.columns).toEqual(['Meetpunt Gent', 'Meetpunt Antwerpen']);
        expect(table.rowCount).toBe(2);
        expect(table.buildRows(0, 2)).toEqual([
            { header: '2020', cells: ['12,5', '15,2'] },
            { header: '2021', cells: ['13,0', '14,7'] },
        ]);
    });

    it('should name what the values are, with their unit', () => {
        const table = buildDataTable(buildModel([buildSeries('Meetpunt Gent', [2020], [12.5])]));

        expect(table.caption).toBe('Concentratie (µg/m³)');
    });

    it('should show times in the nl-BE style and name their time zone once, in the caption', () => {
        const time = new Date(2026, 7, 28, 15, 30).getTime();
        const model = buildModel([buildSeries('Meetpunt Gent', [time], [12.5])]);
        model.meta.x = { type: 'time' };

        const table = buildDataTable(model);

        expect(table.buildRows(0, 1)[0].header).toBe('28 aug 2026, 15:30');
        expect(table.caption).toBe(`Concentratie (µg/m³), tijden in ${findTimeZoneName(time)}`);
    });

    it('should fall back to a general caption without title and unit', () => {
        const model = buildModel([buildSeries('Meetpunt Gent', [2020], [12.5])]);
        model.meta.y = { type: 'number' };

        expect(buildDataTable(model).caption).toBe('Cijfers bij de grafiek');
    });

    it('should leave a cell empty for a gap or a missing x', () => {
        const table = buildDataTable(
            buildModel([
                buildSeries('Meetpunt Gent', [2020, 2021], [12.5, NaN]),
                buildSeries('Meetpunt Antwerpen', [2020], [15.2]),
            ]),
        );

        expect(table.buildRows(1, 2)).toEqual([{ header: '2021', cells: ['', ''] }]);
        expect(table.hasGaps).toBe(true);
    });

    it('should report no gaps for complete data', () => {
        const table = buildDataTable(buildModel([buildSeries('Meetpunt Gent', [2020, 2021], [12.5, 13])]));

        expect(table.hasGaps).toBe(false);
    });

    it('should build only the rows that are asked for', () => {
        const table = buildDataTable(buildModel([buildSeries('Meetpunt Gent', [2020, 2021, 2022], [12.5, 13, 12.8])]));

        expect(table.buildRows(1, 2)).toEqual([{ header: '2021', cells: ['13,0'] }]);
    });

    // Geen meting van de tijd: die hangt af van hoe druk de build-machine is. Bouwt de tabel per ongeluk elke rij of
    // vergelijkt ze elke rij met elke andere, dan haalt deze test de standaardlimiet van Jest (5 s) niet.
    it('should handle a year of measurements every minute', () => {
        const count = 365 * 24 * 60;
        const start = new Date(2026, 0, 1).getTime();
        const x = Array.from({ length: count }, (_, index) => start + index * 60_000);
        const y = x.map((_, index) => (index % 1000 === 0 ? NaN : 0.3));
        const model = buildModel([buildSeries('Meetpunt Gent', x, y)]);
        model.meta.x = { type: 'time' };

        const table = buildDataTable(model);
        table.buildRows(0, 25);

        expect(table.rowCount).toBe(count);
        expect(table.hasGaps).toBe(true);
    });
});
