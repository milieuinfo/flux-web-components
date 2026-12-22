import { createContext } from '@lit/context';
import type { DataState } from './models/chart.model';
import type { Period } from './models/period.model';
import type { MeasuringPointDetails } from './source/sensorthings';
import { toSeriesKey, type SeriesChoice } from './utils/series';

/** Wat `vl-datavis` deelt met de panels, grafieken en controls erin. */
export type SourceState = {
    dataState: DataState; //  Alle meetreeksen samen, voor een grafiek zonder keuze.
    chosenSeries: ReadonlyMap<string, DataState>; // Per gekozen meetreeks, op `toSeriesKey`.
    seriesNames?: readonly string[];
    observedPropertyNames?: readonly string[];
    name?: string;
    measuringPoint?: MeasuringPointDetails; // Leeg als de meetreeksen van meer meetpunten komen.
    period: Period;
    firstMeasurement?: number;
    requestFirstMeasurement?: () => void;
    retry?: () => void;
    request?: (choice: SeriesChoice, chart: Element) => void;
    release?: (chart: Element) => void;
};

export function findSeriesState(
    { dataState, chosenSeries, seriesNames = [], observedPropertyNames = [] }: SourceState,
    choice: SeriesChoice,
): DataState {
    if (!choice.name || seriesNames.length === 0) return dataState;
    const found = chosenSeries.get(toSeriesKey(choice));
    if (found) return found;
    const names = choice.by === 'series' ? seriesNames : observedPropertyNames;
    if (names.includes(choice.name)) return { status: 'loading' };
    const problem =
        choice.by === 'series'
            ? `De bron heeft geen meetreeks "${choice.name}".`
            : `De bron meet geen "${choice.name}".`;
    return { status: 'error', problems: [`${problem} Kies uit: ${listSeriesNames(names)}.`] };
}

const LISTED_SERIES_NAMES = 10;

function listSeriesNames(names: readonly string[]): string {
    const listed = names
        .slice(0, LISTED_SERIES_NAMES)
        .map((name) => `"${name}"`)
        .join(', ');
    const others = names.length - LISTED_SERIES_NAMES;
    return others > 0 ? `${listed} en ${new Intl.NumberFormat('nl-BE').format(others)} andere` : listed;
}

export const sourceContext = createContext<SourceState>(Symbol('vl-datavis'));
