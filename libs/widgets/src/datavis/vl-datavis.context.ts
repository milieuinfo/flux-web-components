import { createContext } from '@lit/context';
import type { DataState } from './models/chart.model';
import type { Period } from './models/period.model';

/** Wat `vl-datavis` deelt met alle visuals en controls erin. Een visual zonder eigen data tekent deze
 *  toestand; een control (bv. `vl-datavis-time-range`) toont en wijzigt de periode. Nest met `panelContext`: de bron
 *  deelt de data, het panel wat bij één panel hoort. */
export type SourceState = {
    /** Alle meetreeksen samen, voor een grafiek zonder `stream`. */
    dataState: DataState;
    /** De meetreeksen die een grafiek opvroeg, elk apart met haar eigen eenheid, op naam. */
    streams: ReadonlyMap<string, DataState>;
    /** De namen van alle meetreeksen van de bron. Leeg zolang de bron laadt of faalt. */
    streamNames?: readonly string[];
    /** De naam van het meetpunt (het Thing), bv. "Meetpunt Beringen". Leeg zolang de bron laadt of faalt. */
    name?: string;
    period: Period;
    /** Vraagt de observaties van een meetreeks op (`''`: alle samen). De bron haalt enkel op wat gevraagd is. */
    request?: (stream: string) => void;
};

/** Wat een grafiek met `stream` toont: haar meetreeks, of een fout die zegt welke er wel zijn. Zonder `stream`:
 *  alles samen. */
export function findStreamState({ dataState, streams, streamNames = [] }: SourceState, stream: string): DataState {
    if (!stream || streamNames.length === 0) return dataState;
    const found = streams.get(stream);
    if (found) return found;
    if (streamNames.includes(stream)) return { status: 'loading' };
    return {
        status: 'error',
        problems: [`De bron heeft geen meetreeks "${stream}". Kies uit: ${listStreamNames(streamNames)}.`],
    };
}

/** Hoeveel namen een fout over `stream` noemt: een bron kan duizenden meetreeksen hebben. */
const LISTED_STREAM_NAMES = 10;

function listStreamNames(names: readonly string[]): string {
    const listed = names
        .slice(0, LISTED_STREAM_NAMES)
        .map((name) => `"${name}"`)
        .join(', ');
    const others = names.length - LISTED_STREAM_NAMES;
    return others > 0 ? `${listed} en ${new Intl.NumberFormat('nl-BE').format(others)} andere` : listed;
}

export const sourceContext = createContext<SourceState>(Symbol('vl-datavis'));
