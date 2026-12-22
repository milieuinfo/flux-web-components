import {
    endAtLastMeasurement,
    describePeriod,
    formatPeriodEnd,
    isBeforeFirstMeasurement,
    isFirstPeriod,
    isLatestPeriod,
    parsePeriodDuration,
    parsePeriodDurations,
    parsePeriodEnd,
    shiftPeriod,
    splitByMonth,
    toPeriodRange,
} from './period';
import type { Period } from '../models/period.model';

const day = (year: number, month: number, date: number, hours = 0) => new Date(year, month - 1, date, hours);
const today = day(2026, 8, 28, 15);

describe('jest - widgets - parsePeriodDuration', () => {
    it('should accept a known duration', () => {
        expect(parsePeriodDuration('7d')).toBe('7d');
    });

    it('should fall back to 24 hours', () => {
        expect(parsePeriodDuration('2w')).toBe('24h');
        expect(parsePeriodDuration(null)).toBe('24h');
    });
});

describe('jest - widgets - parsePeriodDurations', () => {
    it('should read the lengths in their own order', () => {
        expect(parsePeriodDurations('30d 24h')).toEqual({ durations: ['24h', '30d'], unknown: [] });
    });

    it('should name what is not a length and keep the rest', () => {
        expect(parsePeriodDurations('7d 2w')).toEqual({ durations: ['7d'], unknown: ['2w'] });
    });

    it('should give all lengths without a valid one', () => {
        expect(parsePeriodDurations('').durations).toEqual(['24h', '7d', '30d', '1y']);
        expect(parsePeriodDurations(null).durations).toEqual(['24h', '7d', '30d', '1y']);
        expect(parsePeriodDurations('2w').durations).toEqual(['24h', '7d', '30d', '1y']);
    });
});

describe('jest - widgets - parsePeriodEnd', () => {
    it('should read a date as a local day', () => {
        expect(parsePeriodEnd('2026-08-20', today)).toEqual(day(2026, 8, 20));
    });

    it('should fall back to the start of today', () => {
        expect(parsePeriodEnd(null, today)).toEqual(day(2026, 8, 28));
        expect(parsePeriodEnd('gisteren', today)).toEqual(day(2026, 8, 28));
    });

    it('should fall back to today for a day that does not exist', () => {
        expect(parsePeriodEnd('2026-02-31', today)).toEqual(day(2026, 8, 28));
    });

    it('should not go past today', () => {
        expect(parsePeriodEnd('2030-01-01', today)).toEqual(day(2026, 8, 28));
    });
});

describe('jest - widgets - endAtLastMeasurement', () => {
    const today = new Date(2026, 11, 8, 15, 30);

    it('should end on the day of the last measurement of a source that stopped measuring', () => {
        expect(endAtLastMeasurement('7d', new Date(2009, 6, 16, 0, 0).getTime(), today)).toEqual({
            duration: '7d',
            end: new Date(2009, 6, 16),
        });
    });

    it('should end today for a source that still measures, or that does not say', () => {
        expect(endAtLastMeasurement('24h', new Date(2026, 11, 8, 14, 0).getTime(), today).end).toEqual(
            new Date(2026, 11, 8),
        );
        expect(endAtLastMeasurement('24h', undefined, today).end).toEqual(new Date(2026, 11, 8));
    });

    it('should never end after today, also for a forecast', () => {
        expect(endAtLastMeasurement('24h', new Date(2026, 11, 20).getTime(), today).end).toEqual(new Date(2026, 11, 8));
    });
});

describe('jest - widgets - formatPeriodEnd', () => {
    it('should write a local day that parsePeriodEnd reads back', () => {
        expect(formatPeriodEnd(day(2026, 3, 9))).toBe('2026-03-09');
        expect(parsePeriodEnd(formatPeriodEnd(day(2025, 12, 31)), today)).toEqual(day(2025, 12, 31));
    });
});

describe('jest - widgets - toPeriodRange', () => {
    it('should give one calendar day for 24 hours', () => {
        expect(toPeriodRange({ duration: '24h', end: day(2026, 8, 28, 15) })).toEqual({
            from: day(2026, 8, 28),
            to: day(2026, 8, 29),
        });
    });

    it('should give seven days up to and including the end', () => {
        expect(toPeriodRange({ duration: '7d', end: day(2026, 8, 28) })).toEqual({
            from: day(2026, 8, 22),
            to: day(2026, 8, 29),
        });
    });

    it('should count calendar days across a clock change', () => {
        // Op 25 oktober 2026 gaat de klok in België een uur terug.
        expect(toPeriodRange({ duration: '24h', end: day(2026, 10, 25) }).to).toEqual(day(2026, 10, 26));
    });
});

describe('jest - widgets - first measurement', () => {
    const first = day(2026, 8, 20, 9).getTime();

    it('should call the period with the first measurement the first one', () => {
        expect(isFirstPeriod({ duration: '7d', end: day(2026, 8, 26) }, first)).toBe(true);
        expect(isFirstPeriod({ duration: '7d', end: day(2026, 8, 27) }, first)).toBe(false);
        expect(isFirstPeriod({ duration: '7d', end: day(2026, 8, 26) }, undefined)).toBe(false);
    });

    it('should know a period that ends before the first measurement', () => {
        expect(isBeforeFirstMeasurement({ duration: '24h', end: day(2026, 8, 19) }, first)).toBe(true);
        expect(isBeforeFirstMeasurement({ duration: '24h', end: day(2026, 8, 20) }, first)).toBe(false);
    });
});

describe('jest - widgets - shiftPeriod', () => {
    const week: Period = { duration: '7d', end: day(2026, 8, 21) };

    it('should go back a whole period', () => {
        expect(shiftPeriod(week, -1, today)).toEqual({ duration: '7d', end: day(2026, 8, 14) });
    });

    it('should go forward a whole period', () => {
        expect(shiftPeriod(week, 1, today)).toEqual({ duration: '7d', end: day(2026, 8, 28) });
    });

    it('should never go past today', () => {
        expect(shiftPeriod({ duration: '7d', end: day(2026, 8, 25) }, 1, today).end).toEqual(day(2026, 8, 28));
    });
});

describe('jest - widgets - isLatestPeriod', () => {
    it('should be true for a period that ends today', () => {
        expect(isLatestPeriod({ duration: '24h', end: day(2026, 8, 28) }, today)).toBe(true);
    });

    it('should be false for an earlier period', () => {
        expect(isLatestPeriod({ duration: '24h', end: day(2026, 8, 27) }, today)).toBe(false);
    });
});

describe('jest - widgets - describePeriod', () => {
    it('should name the day for 24 hours', () => {
        expect(describePeriod({ duration: '24h', end: day(2026, 8, 28) })).toMatch(/^28 aug\.? 2026$/);
    });

    it('should name the first and last day for a longer period', () => {
        expect(describePeriod({ duration: '7d', end: day(2026, 8, 28) })).toMatch(/^22.*28 aug\.? 2026$/);
    });
});

describe('jest - widgets - splitByMonth', () => {
    it('should keep a period within one month whole', () => {
        const range = { from: day(2026, 8, 22), to: day(2026, 8, 29) };
        expect(splitByMonth(range)).toEqual([range]);
    });

    it('should cut at the start of each month, without gaps or overlap', () => {
        expect(splitByMonth({ from: day(2026, 8, 12), to: day(2026, 10, 3) })).toEqual([
            { from: day(2026, 8, 12), to: day(2026, 9, 1) },
            { from: day(2026, 9, 1), to: day(2026, 10, 1) },
            { from: day(2026, 10, 1), to: day(2026, 10, 3) },
        ]);
    });

    it('should give a year in 13 pieces: the rest of the first month, 11 whole months and the start of the last', () => {
        const months = splitByMonth(toPeriodRange({ duration: '1y', end: day(2026, 12, 10) }));
        expect(months).toHaveLength(13);
        expect(months[0].from).toEqual(day(2025, 12, 11));
        expect(months[12].to).toEqual(day(2026, 12, 11));
    });

    it('should end on a month boundary without an empty piece', () => {
        expect(splitByMonth({ from: day(2026, 8, 12), to: day(2026, 9, 1) })).toEqual([
            { from: day(2026, 8, 12), to: day(2026, 9, 1) },
        ]);
    });
});
