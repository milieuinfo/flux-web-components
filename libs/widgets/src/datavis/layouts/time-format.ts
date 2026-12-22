import type { Config, LayoutAxis } from 'plotly.js-basic-dist-min';
import type { ChartAxis } from '../models/chart.model';

export type Position = number | string;

const padToTwoDigits = (value: number) => String(value).padStart(2, '0');

/** Dezelfde stijl als de periode en de kerncijfers: "1 dec 2025, 14:35". */
const LOCALE = 'nl-BE';
const DATE_TIME = { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' } as const;
const dateTimeFormat = new Intl.DateTimeFormat(LOCALE, DATE_TIME);
const dateTimeZoneFormat = new Intl.DateTimeFormat(LOCALE, { ...DATE_TIME, timeZoneName: 'short' });
const timeZoneFormat = new Intl.DateTimeFormat(LOCALE, { timeZoneName: 'short' });

/** Lokale tijd als YYYY-MM-DD HH:MM:SS. */
export function toLocalDateTime(milliseconds: number): string {
    const date = new Date(milliseconds);
    const day = `${date.getFullYear()}-${padToTwoDigits(date.getMonth() + 1)}-${padToTwoDigits(date.getDate())}`;
    return `${day} ${padToTwoDigits(date.getHours())}:${padToTwoDigits(date.getMinutes())}:${padToTwoDigits(date.getSeconds())}`;
}

/** Lokale tijd in ISO 8601 met het verschil met UTC, voor bestanden: "2025-12-01T14:35:00+01:00". */
export function toIsoDateTime(milliseconds: number): string {
    const offset = -new Date(milliseconds).getTimezoneOffset();
    const sign = offset < 0 ? '-' : '+';
    const hours = padToTwoDigits(Math.floor(Math.abs(offset) / 60));
    return `${toLocalDateTime(milliseconds).replace(' ', 'T')}${sign}${hours}:${padToTwoDigits(Math.abs(offset) % 60)}`;
}

/** De tijdzone van de lezer op dat moment, bv. "CET" of "CEST". */
export function findTimeZoneName(milliseconds: number): string {
    return timeZoneFormat.formatToParts(milliseconds).find((part) => part.type === 'timeZoneName')?.value ?? '';
}

export function formatPosition(axis: ChartAxis, position: Position, withTimeZone = false): string {
    if (axis.type !== 'time' || typeof position !== 'number') return String(position);
    return formatDateTime(position, withTimeZone);
}

/** "1 dec 2025, 14:35", met de tijdzone erbij: "1 dec 2025, 14:35 CET". */
export function formatDateTime(milliseconds: number, withTimeZone = false): string {
    return (withTimeZone ? dateTimeZoneFormat : dateTimeFormat).format(milliseconds);
}

export function toPlotlyX(axis: ChartAxis, values: Float64Array | string[]): (number | string)[] {
    if (axis.type === 'time' && values instanceof Float64Array) return Array.from(values, toLocalDateTime);
    return Array.from<number | string>(values);
}

const DAY_IN_MS = 24 * 60 * 60 * 1000;

export const timeAxis: Partial<LayoutAxis> = {
    type: 'date',
    hoverformat: '%-d %b %Y, %H:%M',
    tickformatstops: [
        { dtickrange: [null, DAY_IN_MS - 1], value: '%H:%M' },
        { dtickrange: [DAY_IN_MS, 'M1'], value: '%-d %b' },
        { dtickrange: ['M1', null], value: '%b %Y' },
    ],
};

const monthNames = (month: 'long' | 'short') =>
    Array.from({ length: 12 }, (_, index) =>
        new Intl.DateTimeFormat(LOCALE, { month }).format(new Date(2000, index, 1)),
    );

/** Registreert Nederlandse maandnamen op de config van deze grafiek.
 * Zie `locales` in de Plotly-config. */
export const plotlyLocaleConfig: Partial<Config> = {
    locale: LOCALE,
    locales: { [LOCALE]: { format: { months: monthNames('long'), shortMonths: monthNames('short') } } },
};
