import type { ChartAxis, ChartSeries } from '../../models/chart.model';
import type { Position } from '../../layouts/time-format';

/** De hoogste meting van een reeks en waar ze valt. */
export type SeriesMaximum = { value: number; position: Position };

/** Wat het panel boven de grafiek over één reeks vertelt. */
export type SeriesKeyFigures = { name: string; maximum: SeriesMaximum; average: number };

/** Hoe een gemiddelde zich tot een referentiewaarde verhoudt. */
export type ReferenceComparison = 'below' | 'equal' | 'above';

/** Maximum en gemiddelde van een reeks, zonder onderbrekingen (`NaN`). Zonder één meting: `null`. */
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

/** Wanneer of waar het maximum valt. Op een tijdas binnen één dag volstaat het uur ("om 07:35"); anders komt de dag
 *  erbij ("1 dec. 2025 om 07:35"). Op een andere as: de positie zelf. */
export function describeMaximumPosition(axisType: ChartAxis['type'], position: Position, isOneDay: boolean): string {
    if (axisType !== 'time' || typeof position !== 'number') return String(position);
    const time = `om ${timeFormat.format(position)}`;
    return isOneDay ? time : `${dayFormat.format(position)} ${time}`;
}

export function compareToReference(average: number, reference: number): ReferenceComparison {
    if (average < reference) return 'below';
    return average > reference ? 'above' : 'equal';
}
