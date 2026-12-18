import { toSeriesChoice } from './utils/series';
import { findSeriesState, type SourceState } from './vl-datavis.context';

const bySeries = (series: string) => toSeriesChoice(series, '');

const source = (seriesNames: string[]): SourceState => ({
    dataState: { status: 'loading' },
    chosenSeries: new Map(),
    seriesNames,
    period: { duration: '24h', end: new Date(2025, 11, 1) },
});

describe('jest - widgets - findSeriesState', () => {
    it('should name every stream of a small source when the name does not exist', () => {
        expect(findSeriesState(source(['NO2', 'PM10']), bySeries('SO2'))).toEqual({
            status: 'error',
            problems: ['De bron heeft geen meetreeks "SO2". Kies uit: "NO2", "PM10".'],
        });
    });

    it('should name ten streams and count the others for a large source', () => {
        const names = Array.from({ length: 4356 }, (_, index) => `Reeks ${index + 1}`);
        const state = findSeriesState(source(names), bySeries('SO2'));

        expect(state.status === 'error' && state.problems[0]).toBe(
            'De bron heeft geen meetreeks "SO2". Kies uit: "Reeks 1", "Reeks 2", "Reeks 3", "Reeks 4", "Reeks 5", ' +
                '"Reeks 6", "Reeks 7", "Reeks 8", "Reeks 9", "Reeks 10" en 4.346 andere.',
        );
    });

    it('should wait for a stream that exists', () => {
        expect(findSeriesState(source(['NO2']), bySeries('NO2'))).toEqual({ status: 'loading' });
    });

    it('should say which quantities the source measures for an unknown observed-property', () => {
        const state = findSeriesState(
            { ...source(['Fluxdichtheid — SENS-269']), observedPropertyNames: ['Magnetische fluxdichtheid'] },
            toSeriesChoice('', 'NO2'),
        );
        expect(state).toEqual({
            status: 'error',
            problems: ['De bron meet geen "NO2". Kies uit: "Magnetische fluxdichtheid".'],
        });
    });
});
