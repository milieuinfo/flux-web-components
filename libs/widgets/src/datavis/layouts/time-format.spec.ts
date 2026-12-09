import {
    findTimeZoneName,
    formatPosition,
    plotlyLocaleConfig,
    toIsoDateTime,
    toLocalDateTime,
    toPlotlyX,
} from './time-format';

// Lokale tijd: zo hangt de test niet af van de tijdzone van de machine.
const at = (year: number, month: number, day: number, hours = 0, minutes = 0) =>
    new Date(year, month - 1, day, hours, minutes).getTime();

describe('jest - widgets - toLocalDateTime', () => {
    it('should give the local time as text, without a time zone', () => {
        expect(toLocalDateTime(at(2026, 8, 28, 15, 32))).toBe('2026-08-28 15:32:00');
    });

    it('should pad months, days and hours', () => {
        expect(toLocalDateTime(at(2026, 1, 5, 7, 4))).toBe('2026-01-05 07:04:00');
    });
});

describe('jest - widgets - formatPosition', () => {
    it('should show a time in the nl-BE style of the period', () => {
        expect(formatPosition({ type: 'time' }, at(2026, 8, 28, 15, 32))).toBe('28 aug 2026, 15:32');
    });

    it('should add the time zone of that moment when asked', () => {
        const time = at(2026, 8, 28, 15, 32);
        expect(formatPosition({ type: 'time' }, time, true)).toBe(`28 aug 2026, 15:32 ${findTimeZoneName(time)}`);
    });

    it('should show a number as it is', () => {
        expect(formatPosition({ type: 'number' }, 2021)).toBe('2021');
    });

    it('should show a category as it is', () => {
        expect(formatPosition({ type: 'category' }, 'Gent')).toBe('Gent');
    });
});

describe('jest - widgets - toIsoDateTime', () => {
    it('should give the local time with its offset from UTC', () => {
        const time = at(2026, 1, 5, 7, 4);
        const offset = -new Date(time).getTimezoneOffset();
        const sign = offset < 0 ? '-' : '+';
        const hours = String(Math.floor(Math.abs(offset) / 60)).padStart(2, '0');
        const minutes = String(Math.abs(offset) % 60).padStart(2, '0');
        expect(toIsoDateTime(time)).toBe(`2026-01-05T07:04:00${sign}${hours}:${minutes}`);
    });

    it('should be read back as the same moment', () => {
        const time = at(2026, 8, 28, 15, 32);
        expect(new Date(toIsoDateTime(time)).getTime()).toBe(time);
    });
});

describe('jest - widgets - plotlyLocaleConfig', () => {
    it('should give Plotly the Dutch month names of Intl', () => {
        const { months, shortMonths } = plotlyLocaleConfig.locales!['nl-BE'].format!;
        expect(months[0]).toBe('januari');
        expect(shortMonths).toHaveLength(12);
        expect(shortMonths[7]).toBe(new Intl.DateTimeFormat('nl-BE', { month: 'short' }).format(new Date(2026, 7, 1)));
    });
});

describe('jest - widgets - toPlotlyX', () => {
    it('should give Plotly local times as text on a time axis', () => {
        expect(toPlotlyX({ type: 'time' }, Float64Array.from([at(2026, 8, 28, 1)]))).toEqual(['2026-08-28 01:00:00']);
    });

    it('should leave numbers alone on a number axis', () => {
        expect(toPlotlyX({ type: 'number' }, Float64Array.from([2020, 2021]))).toEqual([2020, 2021]);
    });
});
