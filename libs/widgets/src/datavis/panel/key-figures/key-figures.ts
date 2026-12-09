import type { ChartAxis, ChartSeries } from '../../models/chart.model';
import type { Position } from '../../layouts/time-format';

export type SeriesMaximum = { value: number; position: Position };
export type SeriesKeyFigures = { name: string; maximum: SeriesMaximum; average: number };
export type ReferenceComparison = 'below' | 'equal' | 'above';

/** Berekent maximum en gemiddelde van een reeks zonder `NaN`; geeft `null` zonder geldige waarden. */
export function computeKeyFigures(series: ChartSeries): SeriesKeyFigures | null {
    let maximum: SeriesMaximum | null = null;
    let sum = 0;
    let count = 0;
    series.y.forEach((value, index) => {
        if (Number.isNaN(value)) return;
        sum += value;
        count += 1;
        if (!maximum || value > maximum.value) maximum = { value, position: series.x[index] };
    });
    if (!maximum) return null;
    return { name: series.name, maximum, average: sum / count };
}

const timeFormat = new Intl.DateTimeFormat('nl-BE', { hour: '2-digit', minute: '2-digit' });
const dayFormat = new Intl.DateTimeFormat('nl-BE', { day: 'numeric', month: 'short', year: 'numeric' });

/** Formatteert het tijdstip of de positie van het maximum (binnen één dag enkel `"om HH:MM"`, anders met datum). */
export function describeMaximumPosition(axisType: ChartAxis['type'], position: Position, isOneDay: boolean): string {
    if (axisType !== 'time' || typeof position !== 'number') return String(position);
    const time = `om ${timeFormat.format(position)}`;
    return isOneDay ? time : `${dayFormat.format(position)} ${time}`;
}

export function compareToReference(average: number, reference: number): ReferenceComparison {
    if (average < reference) return 'below';
    return average > reference ? 'above' : 'equal';
}
