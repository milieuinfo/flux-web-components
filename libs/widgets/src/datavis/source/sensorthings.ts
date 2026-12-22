import type { ChartModel, ChartSeries, ChartSource } from '../models/chart.model';
import type { PeriodRange } from '../models/period.model';
import { MAX_SERIES } from '../utils/chart-model-validation';
import { normalizeSeriesName, type SeriesChoice } from '../utils/series';

export interface SensorThingsDatastream {
    '@iot.selfLink'?: string;
    name: string;
    observationType?: string;
    phenomenonTime?: string | null;
    unitOfMeasurement?: { name?: string | null; symbol?: string | null; definition?: string | null };
    properties?: {
        unitDefinition?: string;
        source?: Partial<ChartSource>; // Metadatacatalogus-record voor deze reeks
        isOpenData?: boolean;
        gapThreshold?: string | null;
    };
    ObservedProperty?: { name?: string; properties?: { unitDefinition?: string } };
    Thing?: {
        name?: string;
        description?: string;
        properties?: Record<string, unknown> | null;
        Locations?: { name?: string }[];
        '@iot.selfLink'?: string;
    };
}

/** OData `dataArray`-uitbreiding (OGC 18-088, 14.3); servers zonder ondersteuning geven `ObservationsPage`. */
interface DataArrayGroup {
    components: string[];
    dataArray: unknown[][];
}

interface DataArrayPage {
    value: DataArrayGroup[];
    '@iot.nextLink'?: string;
}

interface ObservationsPage {
    value: { phenomenonTime?: unknown; result?: unknown }[];
    '@iot.nextLink'?: string;
}

/**
 * Niet-numerieke `observationType`-suffixen (OGC 18-088, tabel 12).
 * Alle andere types (inclusief `OM_Observation`) worden als numeriek behandeld; niet-getallen worden `NaN`.
 */
const WITHOUT_NUMBERS = /OM_(CategoryObservation|TruthObservation|ComplexObservation)$/;
const PAGE_SIZE = 10000;

/** Controleert of `src` eindigt op een API-versiepad (OGC 18-088, 9.2.1), bijv. `.../v1.1`. */
export function isServiceRoot(src: string): boolean {
    const path = new URL(src, document.baseURI).pathname.replace(/\/+$/, '');
    return /\/v\d+\.\d+$/.test(path);
}

/** Bouwt de `/Datastreams`-URL voor `src` (of gebruikt `src` direct als die al op `/Datastreams` eindigt). */
export function buildDatastreamsUrl(src: string): string {
    const url = new URL(src, document.baseURI);
    url.pathname = url.pathname.replace(/\/+$/, '');
    if (!/\/Datastreams(\([^)]+\))?$/.test(url.pathname)) url.pathname += '/Datastreams';
    // De plaats van het Thing voor de kop van het panel (`{location}`): enkel de naam van de eerste Location.
    url.searchParams.set('$expand', 'Thing($expand=Locations($select=name;$top=1)),ObservedProperty');
    url.searchParams.set('$top', String(PAGE_SIZE));
    return toUrlWithSpaces(url);
}

export function readDatastreamsPage(page: unknown): { datastreams: SensorThingsDatastream[]; next: string | null } {
    const answer = page as { value?: SensorThingsDatastream[]; '@iot.nextLink'?: string } | null;
    if (Array.isArray(answer?.value)) return { datastreams: answer.value, next: answer['@iot.nextLink'] ?? null };
    return { datastreams: answer ? [answer as SensorThingsDatastream] : [], next: null };
}

/** Geeft de gedeelde `Thing`-naam terug, of `undefined` bij meerdere verschillende Things. */
export function findThingName(datastreams: SensorThingsDatastream[]): string | undefined {
    const names = new Set(datastreams.map((datastream) => datastream.Thing?.name));
    const [name] = names;
    return names.size === 1 && typeof name === 'string' ? name : undefined;
}

export type MeasuringPointDetails = {
    name?: string;
    description?: string;
    /** De naam van de eerste Location, bv. een gemeente. */
    location?: string;
    properties?: Record<string, unknown>;
};

/** Geeft meetpuntgegevens terug wanneer alle datastreams tot één `Thing` behoren. */
export function findMeasuringPointDetails(datastreams: SensorThingsDatastream[]): MeasuringPointDetails | undefined {
    const name = findThingName(datastreams);
    const thing = datastreams[0]?.Thing;
    if (name === undefined || !thing) return undefined;
    return {
        name,
        description: thing.description || undefined,
        location: thing.Locations?.[0]?.name || undefined,
        properties: thing.properties ?? undefined,
    };
}

export function findMeasurements(datastreams: SensorThingsDatastream[]): SensorThingsDatastream[] {
    const measurements = datastreams.filter((datastream) => !WITHOUT_NUMBERS.test(datastream.observationType ?? ''));
    if (measurements.length === 0) throw new Error('De bron heeft geen Datastream met getallen.');
    if (measurements.some((datastream) => !datastream['@iot.selfLink'])) {
        throw new Error('De Datastreams van de bron hebben geen @iot.selfLink.');
    }
    return measurements;
}

/** Filtert datastreams op `choice` en bewaakt de `MAX_SERIES`-limiet vóór het ophalen van observaties. */
export function findStreamMeasurements(
    measurements: SensorThingsDatastream[],
    choice: SeriesChoice,
): SensorThingsDatastream[] {
    const found = choice.name ? measurements.filter((datastream) => isChosen(datastream, choice)) : measurements;
    if (choice.by === 'series' && found.length > 1) {
        throw new Error(`Meer dan één meetreeks heet "${choice.name}": \`series\` kan er geen kiezen.`);
    }
    // Vóór het ophalen: anders halen we de observaties van alle meetreeksen op voor een grafiek die niet kan.
    if (found.length > MAX_SERIES) {
        const which = choice.name ? ` van "${choice.name}"` : '';
        throw new Error(
            `De bron heeft ${found.length} meetreeksen${which}; een grafiek toont er hoogstens ${MAX_SERIES}: kies er één met \`series\`.`,
        );
    }
    return found;
}

export function findShownDatastreams(
    datastreams: SensorThingsDatastream[],
    choices: Iterable<SeriesChoice>,
): SensorThingsDatastream[] {
    const chosen = [...choices];
    if (chosen.some(({ name }) => !name)) return datastreams;
    return datastreams.filter((datastream) => chosen.some((choice) => isChosen(datastream, choice)));
}

export function findObservedPropertyNames(datastreams: SensorThingsDatastream[]): string[] {
    const names = datastreams.map((datastream) => normalizeSeriesName(datastream.ObservedProperty?.name ?? ''));
    return [...new Set(names.filter(Boolean))];
}

function isChosen(datastream: SensorThingsDatastream, { by, name }: SeriesChoice): boolean {
    const own = by === 'series' ? datastream.name : (datastream.ObservedProperty?.name ?? '');
    return normalizeSeriesName(own) === name;
}

/** Waar de observaties van een Datastream staan. */
export function findObservationsUrl(datastream: SensorThingsDatastream): string {
    return `${datastream['@iot.selfLink']}/Observations`;
}

/** De nieuwste observatie van een Datastream, bij de server zelf (OGC 18-088, 9.3.3.2 $orderby en 9.3.3.3 $top): de
 *  `phenomenonTime` van een Datastream kan achterlopen of voorlopen op haar observaties. */
export function buildLastObservationUrl(datastream: SensorThingsDatastream): string {
    return buildEdgeObservationUrl(datastream, 'desc');
}

/** De oudste observatie van een Datastream, bij de server zelf: een bron die oude metingen opruimt (bv. na een jaar)
 *  past de `phenomenonTime` van haar Datastreams niet altijd aan. */
export function buildFirstObservationUrl(datastream: SensorThingsDatastream): string {
    return buildEdgeObservationUrl(datastream, 'asc');
}

function buildEdgeObservationUrl(datastream: SensorThingsDatastream, order: 'asc' | 'desc'): string {
    const url = new URL(findObservationsUrl(datastream));
    url.searchParams.set('$orderby', `phenomenonTime ${order}`);
    url.searchParams.set('$top', '1');
    url.searchParams.set('$select', 'phenomenonTime');
    return toUrlWithSpaces(url);
}

/**
 * Vraagt de meest recente observatie op bij de server zelf (OGC 18-088), omdat `phenomenonTime`
 * op de datastream kan achterlopen of voorlopen.
 */
export function readLastObservationTime(page: unknown): number | undefined {
    return readObservationTime(page, (parts) => parts[parts.length - 1]);
}

/**
 * Vraagt de oudste observatie op bij de server zelf, omdat servers die oude data opruimen
 * `phenomenonTime` op de datastream niet altijd bijwerken.
 */
export function readFirstObservationTime(page: unknown): number | undefined {
    return readObservationTime(page, (parts) => parts[0]);
}

/** Een `phenomenonTime` is een tijdstip of een interval "begin/einde"; `pick` kiest het deel. */
function readObservationTime(page: unknown, pick: (parts: string[]) => string): number | undefined {
    const time = (page as { value?: { phenomenonTime?: unknown }[] } | null)?.value?.[0]?.phenomenonTime;
    const parsed = typeof time === 'string' ? Date.parse(pick(time.split('/'))) : NaN;
    return Number.isFinite(parsed) ? parsed : undefined;
}

/**
 * Bouwt een `$resultFormat=dataArray`-query voor `[from, to)` oplopend op tijd.
 * Gebruikt `$select=phenomenonTime,result` om overbodige velden en lege kolommen weg te laten.
 */
export function buildSensorThingsUrl(src: string, { from, to }: PeriodRange): string {
    const url = new URL(src, document.baseURI);
    url.searchParams.set('$select', 'phenomenonTime,result');
    url.searchParams.set(
        '$filter',
        `phenomenonTime ge ${from.toISOString()} and phenomenonTime lt ${to.toISOString()}`,
    );
    url.searchParams.set('$orderby', 'phenomenonTime asc');
    url.searchParams.set('$resultFormat', 'dataArray');
    url.searchParams.set('$top', String(PAGE_SIZE));
    return toUrlWithSpaces(url);
}

/** Hosts die `$resultFormat=dataArray` niet ondersteunen en direct de standaard respons krijgen. */
export const serversWithoutDataArray = new Set<string>();

export function withoutDataArray(url: string): string {
    const plain = new URL(url);
    plain.searchParams.delete('$resultFormat');
    return toUrlWithSpaces(plain);
}

export function findNextSensorThingsPage(page: unknown): string | null {
    return (page as DataArrayPage | null)?.['@iot.nextLink'] ?? null;
}

/** Compacte observatiereeks in epoch-ms en numerieke waarden (`NaN` bij niet-numerieke waarden). */
export interface ObservationRows {
    times: Float64Array;
    results: Float64Array;
}

export function readObservationRows(pages: unknown[]): ObservationRows {
    const rows = pages.flatMap((page): [number, unknown][] => {
        if (isDataArrayPage(page)) return readRows(page.value);
        if (isObservationsPage(page))
            return page.value.map(({ phenomenonTime, result }) => [readTime(phenomenonTime), result]);
        throw new Error('Het antwoord van de bron is geen SensorThings-lijst met observaties.');
    });
    return {
        times: Float64Array.from(rows, ([time]) => time),
        results: Float64Array.from(rows, ([, result]) => (typeof result === 'number' ? result : NaN)),
    };
}

export function joinObservationRows(parts: ObservationRows[]): ObservationRows {
    if (parts.length === 1) return parts[0];
    const length = parts.reduce((total, part) => total + part.times.length, 0);
    const joined = { times: new Float64Array(length), results: new Float64Array(length) };
    let offset = 0;
    for (const part of parts) {
        joined.times.set(part.times, offset);
        joined.results.set(part.results, offset);
        offset += part.times.length;
    }
    return joined;
}

export function readSensorThings(measurements: SensorThingsDatastream[], rows: ObservationRows[]): ChartModel {
    const [first] = measurements;
    // Afzonderlijke datastreams mogen verschillende eenheden hebben, maar één gecombineerde grafiek niet.
    if (measurements.some((datastream) => datastream.unitOfMeasurement?.symbol !== first.unitOfMeasurement?.symbol)) {
        throw new Error(
            'De Datastreams hebben verschillende eenheden: kies per grafiek één grootheid met `observed-property`, of één meetreeks met `series`.',
        );
    }
    return {
        meta: {
            sources: readSources(measurements),
            isOpenData: first.properties?.isOpenData,
            lastUpdated: findLastMeasurement(measurements),
            x: { type: 'time' },
            y: {
                type: 'number',
                title: first.ObservedProperty?.name,
                unit: first.unitOfMeasurement?.symbol ?? undefined,
                // De uitleg voor de lezer hoort bij de grootheid; zolang de Datastream ze draagt, lezen we die.
                unitInfo: first.ObservedProperty?.properties?.unitDefinition ?? first.properties?.unitDefinition,
            },
        },
        series: measurements.map((datastream, index) => ({
            name: nameSeries(datastream, measurements.length),
            ...readSeries(datastream, rows[index]),
        })),
    };
}

/** Laagste starttijd uit `phenomenonTime` over alle opgegeven datastreams. */
export function findFirstMeasurement(measurements: SensorThingsDatastream[]): number | undefined {
    const starts = measurements
        .map((datastream) => Date.parse(datastream.phenomenonTime?.split('/')[0] ?? ''))
        .filter(Number.isFinite);
    return starts.length > 0 ? Math.min(...starts) : undefined;
}

/** Hoogste eindtijd uit `phenomenonTime` over alle opgegeven datastreams. */
export function findLastMeasurement(measurements: SensorThingsDatastream[]): number | undefined {
    const ends = measurements
        .map((datastream) => Date.parse(datastream.phenomenonTime?.split('/').pop() ?? ''))
        .filter(Number.isFinite);
    return ends.length > 0 ? Math.max(...ends) : undefined;
}

function readSources(measurements: SensorThingsDatastream[]): ChartSource[] {
    const datastreamsPerSource = new Map<string, SensorThingsDatastream[]>();
    for (const datastream of measurements) {
        const key = datastream.properties?.source?.metadataId ?? datastream.properties?.source?.title ?? '';
        datastreamsPerSource.set(key, [...(datastreamsPerSource.get(key) ?? []), datastream]);
    }
    return [...datastreamsPerSource.values()].map((datastreams) => {
        const source = datastreams[0].properties?.source ?? {};
        // Een gewone SensorThings-server beschrijft zijn bron niet: dan noemen we de server die de data levert.
        const title = source.title ?? (source.metadataId ? undefined : findServerName(datastreams[0]));
        return { ...source, ...(title && { title }), dataHref: source.dataHref ?? findDataHref(datastreams) };
    });
}

function findServerName(datastream: SensorThingsDatastream): string {
    return new URL(datastream['@iot.selfLink']!).host;
}

function findDataHref(datastreams: SensorThingsDatastream[]): string | undefined {
    if (datastreams.length === 1) return datastreams[0]['@iot.selfLink'];
    const thing = datastreams[0].Thing?.['@iot.selfLink'];
    return datastreams.every((datastream) => datastream.Thing?.['@iot.selfLink'] === thing) ? thing : undefined;
}

function nameSeries(datastream: SensorThingsDatastream, measurementCount: number): string {
    if (measurementCount > 1) return datastream.name;
    return datastream.Thing?.name ?? datastream.name;
}

function toUrlWithSpaces(url: URL): string {
    url.search = url.searchParams.toString().replace(/\+/g, '%20');
    return url.toString();
}

function isDataArrayPage(page: unknown): page is DataArrayPage {
    const value = (page as DataArrayPage | null)?.value;
    return Array.isArray(value) && value.length > 0 && value.every((group) => Array.isArray(group?.dataArray));
}

function isObservationsPage(page: unknown): page is ObservationsPage {
    const value = (page as ObservationsPage | null)?.value;
    return (
        Array.isArray(value) && value.every((observation) => observation !== null && typeof observation === 'object')
    );
}

function readSeries(
    datastream: SensorThingsDatastream,
    { times, results }: ObservationRows,
): Omit<ChartSeries, 'name'> {
    const gapThreshold = parseDuration(datastream.properties?.gapThreshold);
    const x: number[] = [];
    const y: number[] = [];
    for (let index = 0; index < times.length; index++) {
        const time = times[index];
        const previous = x[x.length - 1];
        if (time - previous > gapThreshold) {
            x.push(previous + gapThreshold);
            y.push(NaN);
        }
        x.push(time);
        y.push(results[index]);
    }
    return { x: Float64Array.from(x), y: Float64Array.from(y) };
}

function readRows(groups: DataArrayGroup[]): [number, unknown][] {
    return groups.flatMap((group) => {
        const timeColumn = group.components.indexOf('phenomenonTime');
        const resultColumn = group.components.indexOf('result');
        if (timeColumn === -1 || resultColumn === -1) {
            throw new Error('De observaties van de bron hebben geen kolom phenomenonTime of result.');
        }
        return group.dataArray.map((row): [number, unknown] => [readTime(row[timeColumn]), row[resultColumn]]);
    });
}

function readTime(phenomenonTime: unknown): number {
    return Date.parse(String(phenomenonTime).split('/')[0]);
}

export function parseDuration(value: string | null | undefined): number {
    const match = /^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+(?:\.\d+)?)S)?)?$/.exec(value ?? '');
    if (!match) return Infinity;
    const [days, hours, minutes, seconds] = match.slice(1).map((part) => Number(part ?? 0));
    const duration = (((days * 24 + hours) * 60 + minutes) * 60 + seconds) * 1000;
    return duration > 0 ? duration : Infinity;
}
