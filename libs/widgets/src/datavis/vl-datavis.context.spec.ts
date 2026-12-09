import { findStreamState, type SourceState } from './vl-datavis.context';

const source = (streamNames: string[]): SourceState => ({
    dataState: { status: 'loading' },
    streams: new Map(),
    streamNames,
    period: { duration: '24h', end: new Date(2025, 11, 1) },
});

describe('jest - widgets - findStreamState', () => {
    it('should name every stream of a small source when the name does not exist', () => {
        expect(findStreamState(source(['NO2', 'PM10']), 'SO2')).toEqual({
            status: 'error',
            problems: ['De bron heeft geen meetreeks "SO2". Kies uit: "NO2", "PM10".'],
        });
    });

    it('should name ten streams and count the others for a large source', () => {
        const names = Array.from({ length: 4356 }, (_, index) => `Reeks ${index + 1}`);
        const state = findStreamState(source(names), 'SO2');

        expect(state.status === 'error' && state.problems[0]).toBe(
            'De bron heeft geen meetreeks "SO2". Kies uit: "Reeks 1", "Reeks 2", "Reeks 3", "Reeks 4", "Reeks 5", ' +
                '"Reeks 6", "Reeks 7", "Reeks 8", "Reeks 9", "Reeks 10" en 4.346 andere.',
        );
    });

    it('should wait for a stream that exists', () => {
        expect(findStreamState(source(['NO2']), 'NO2')).toEqual({ status: 'loading' });
    });
});
