import type { ChartMeta, ChartModel } from '../models/chart.model';
import { isOpenData } from './chart-sources';

const MODEL: ChartModel = {
    meta: {
        sources: [{ title: 'Vlaamse Milieumaatschappij' }],
        x: { type: 'number' },
        y: { type: 'number', unit: 'µg/m³' },
    },
    series: [{ name: 'Gent', x: Float64Array.from([2020, 2021]), y: Float64Array.from([10, 12]) }],
};

describe('jest - widgets - isOpenData', () => {
    const meta = (sources: ChartMeta['sources'], fromData?: boolean): ChartMeta => ({
        ...MODEL.meta,
        sources,
        isOpenData: fromData,
    });

    it('should follow the records when they all say so', () => {
        expect(isOpenData(meta([{ isOpenData: true }, { isOpenData: true }], false))).toBe(true);
    });

    it('should not be open data when one record says it is not', () => {
        expect(isOpenData(meta([{ isOpenData: true }, { isOpenData: false }], true))).toBe(false);
    });

    it('should follow the data when a record does not say', () => {
        expect(isOpenData(meta([{ isOpenData: true }, { title: 'Eigen' }], true))).toBe(true);
        expect(isOpenData(meta([{ title: 'Eigen' }]))).toBe(false);
    });
});
