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
    // Met de kalender i.p.v. 24 uur in milliseconden: een dag met een uurwissel heeft er 23 of 25.
    return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

export function parsePeriodDuration(value: string | null | undefined): PeriodDuration {
    return (PERIOD_DURATIONS as readonly string[]).includes(value ?? '') ? (value as PeriodDuration) : DEFAULT_DURATION;
}

/** De laatste dag van een periode uit een attribuut als "2026-08-28"; zonder (geldige) datum: vandaag. */
export function parsePeriodEnd(value: string | null | undefined, today: Date): Date {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value ?? '');
    if (!match) return startOfDay(today);
    const [, year, month, day] = match.map(Number);
    return new Date(year, month - 1, day);
}

/** Een periode zonder gekozen laatste dag eindigt op de dag van de laatste meting van de bron: zo toont een bron die
 *  niet meer meet toch haar data. Nooit na vandaag; zonder laatste meting: vandaag. */
export function endAtLastMeasurement(
    duration: PeriodDuration,
    lastMeasurement: number | undefined,
    today: Date,
): Period {
    const end = lastMeasurement === undefined ? today : new Date(Math.min(lastMeasurement, today.getTime()));
    return { duration, end: startOfDay(end) };
}

/** Het omgekeerde van `parsePeriodEnd`: de dag als "2026-08-28", in lokale tijd. */
export function formatPeriodEnd(end: Date): string {
    const pad = (value: number) => String(value).padStart(2, '0');
    return `${end.getFullYear()}-${pad(end.getMonth() + 1)}-${pad(end.getDate())}`;
}

export function toPeriodRange({ duration, end }: Period): PeriodRange {
    return { from: addDays(startOfDay(end), 1 - DAYS_PER_DURATION[duration]), to: addDays(startOfDay(end), 1) };
}

/** Een hele periode vooruit (`steps` > 0) of terug: na 7 dagen komen de 7 dagen erna. Nooit voorbij vandaag. */
export function shiftPeriod(period: Period, steps: number, today: Date): Period {
    const end = addDays(startOfDay(period.end), steps * DAYS_PER_DURATION[period.duration]);
    return { duration: period.duration, end: end > startOfDay(today) ? startOfDay(today) : end };
}

/** Of de periode tot vandaag loopt: dan is er geen volgende periode. */
export function isLatestPeriod(period: Period, today: Date): boolean {
    return startOfDay(period.end) >= startOfDay(today);
}

const dayFormat = new Intl.DateTimeFormat('nl-BE', { day: 'numeric', month: 'short', year: 'numeric' });

/** Welke dagen de periode toont, voor de lezer: "4 nov 2026", of "1–7 nov 2026". */
export function describePeriod(period: Period): string {
    const { from, to } = toPeriodRange(period);
    const lastDay = addDays(to, -1);
    return period.duration === '24h' ? dayFormat.format(lastDay) : dayFormat.formatRange(from, lastDay);
}
