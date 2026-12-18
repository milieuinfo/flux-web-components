import { PERIOD_DURATIONS, type Period, type PeriodDuration, type PeriodRange } from '../models/period.model';

export const PERIOD_DURATION_LABELS: Record<PeriodDuration, string> = {
    '24h': '24 uur',
    '7d': '7 dagen',
    '30d': '30 dagen',
    '1y': '1 jaar',
};

const DAYS_PER_DURATION: Record<PeriodDuration, number> = { '24h': 1, '7d': 7, '30d': 30, '1y': 365 };
const DEFAULT_DURATION: PeriodDuration = '24h';

export function startOfDay(date: Date): Date {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function addDays(date: Date, days: number): Date {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

export function parsePeriodDuration(value: string | null | undefined): PeriodDuration {
    return (PERIOD_DURATIONS as readonly string[]).includes(value ?? '') ? (value as PeriodDuration) : DEFAULT_DURATION;
}

export function parsePeriodDurations(value: string | null | undefined): {
    durations: PeriodDuration[];
    unknown: string[];
} {
    const words = (value ?? '').split(/\s+/).filter(Boolean);
    const durations = PERIOD_DURATIONS.filter((duration) => words.includes(duration));
    const unknown = words.filter((word) => !(PERIOD_DURATIONS as readonly string[]).includes(word));
    return { durations: durations.length > 0 ? durations : [...PERIOD_DURATIONS], unknown };
}

export function parsePeriodEnd(value: string | null | undefined, today: Date): Date {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value ?? '');
    if (!match) return startOfDay(today);
    const [, year, month, day] = match.map(Number);
    const end = new Date(year, month - 1, day);
    const exists = end.getFullYear() === year && end.getMonth() === month - 1 && end.getDate() === day;
    return exists && end <= today ? end : startOfDay(today);
}

export function endAtLastMeasurement(
    duration: PeriodDuration,
    lastMeasurement: number | undefined,
    today: Date,
): Period {
    const end = lastMeasurement === undefined ? today : new Date(Math.min(lastMeasurement, today.getTime()));
    return { duration, end: startOfDay(end) };
}

export function formatPeriodEnd(end: Date): string {
    const pad = (value: number) => String(value).padStart(2, '0');
    return `${end.getFullYear()}-${pad(end.getMonth() + 1)}-${pad(end.getDate())}`;
}

export function toPeriodRange({ duration, end }: Period): PeriodRange {
    return { from: addDays(startOfDay(end), 1 - DAYS_PER_DURATION[duration]), to: addDays(startOfDay(end), 1) };
}

export function splitByMonth({ from, to }: PeriodRange): PeriodRange[] {
    const months: PeriodRange[] = [];
    for (let start = from; start < to; ) {
        const nextMonth = new Date(start.getFullYear(), start.getMonth() + 1, 1);
        const end = nextMonth < to ? nextMonth : to;
        months.push({ from: start, to: end });
        start = end;
    }
    return months;
}

export function shiftPeriod(period: Period, steps: number, today: Date): Period {
    const end = addDays(startOfDay(period.end), steps * DAYS_PER_DURATION[period.duration]);
    return { duration: period.duration, end: end > startOfDay(today) ? startOfDay(today) : end };
}

export function isLatestPeriod(period: Period, today: Date): boolean {
    return startOfDay(period.end) >= startOfDay(today);
}

export function isFirstPeriod(period: Period, firstMeasurement: number | undefined): boolean {
    return firstMeasurement !== undefined && toPeriodRange(period).from.getTime() <= firstMeasurement;
}

export function isBeforeFirstMeasurement(period: Period, firstMeasurement: number | undefined): boolean {
    return firstMeasurement !== undefined && toPeriodRange(period).to.getTime() <= firstMeasurement;
}

const dayFormat = new Intl.DateTimeFormat('nl-BE', { day: 'numeric', month: 'short', year: 'numeric' });

export function describeDay(time: number): string {
    return dayFormat.format(new Date(time));
}

export function describePeriod(period: Period): string {
    const { from, to } = toPeriodRange(period);
    const lastDay = addDays(to, -1);
    return period.duration === '24h' ? dayFormat.format(lastDay) : dayFormat.formatRange(from, lastDay);
}
