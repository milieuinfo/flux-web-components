import type { ChartModel, ChartSeries, ChartSource } from '../models/chart.model';
import type { PeriodRange } from '../models/period.model';
import { MAX_SERIES } from '../utils/chart-model-validation';
import { normalizeStreamName } from '../utils/series';

// De SensorThings API (OGC 18-088): `src` is de service root van een server, of een entiteit met Datastreams zoals
// een Thing. `stream` kiest er één Datastream uit op naam.

export interface SensorThingsDatastream {
    '@iot.selfLink'?: string;
    name: string;
    observationType?: string;
    /** Van de eerste tot de laatste observatie, als ISO 8601-interval "start/einde". */
    phenomenonTime?: string | null;
    unitOfMeasurement?: { name?: string | null; symbol?: string | null; definition?: string | null };
    properties?: {
        unitDefinition?: string;
        /** De record van deze data in de metadatacatalogus. */
        source?: Partial<ChartSource>;
        isOpenData?: boolean;
        gapThreshold?: string | null;
    };
    ObservedProperty?: { name?: string; properties?: { unitDefinition?: string } };
    Thing?: { name?: string; '@iot.selfLink'?: string };
}

/** Observaties als `$resultFormat=dataArray`: object met kolomnamen en
 *  rijen. */
interface DataArrayGroup {
    components: string[];
    dataArray: unknown[][];
}

interface DataArrayPage {
    value: DataArrayGroup[];
    '@iot.nextLink'?: string;
}

/** De observationTypes met een getal als resultaat: een double of een integer (OGC 18-088, tabel 12). */
const WITH_NUMBERS = new Set([
    'http://www.opengis.net/def/observationType/OGC-OM/2.0/OM_Measurement',
    'http://www.opengis.net/def/observationType/OGC-OM/2.0/OM_CountObservation',
]);
const PAGE_SIZE = 10000;

/** Waar de Datastreams van `src` staan, met de naam van hun Thing: `src` zelf als die al Datastreams is, anders de
 *  navigatie `/Datastreams` erachter (OGC 18-088, 9.2). De service root geeft zo alle Datastreams van de server,
 *  `…/Things(1)` die van één Thing. */
export function buildDatastreamsUrl(src: string): string {
    const url = new URL(src, document.baseURI);
    url.pathname = url.pathname.replace(/\/+$/, '');
    if (!/\/Datastreams(\([^)]+\))?$/.test(url.pathname)) url.pathname += '/Datastreams';
    url.searchParams.set('$expand', 'Thing,ObservedProperty');
    url.searchParams.set('$top', String(PAGE_SIZE));
    return toUrlWithSpaces(url);
}

/** De Datastreams in één antwoord: een lijst met misschien een volgende pagina, of één Datastream. */
export function readDatastreamsPage(page: unknown): { datastreams: SensorThingsDatastream[]; next: string | null } {
    const answer = page as { value?: SensorThingsDatastream[]; '@iot.nextLink'?: string } | null;
    if (Array.isArray(answer?.value)) return { datastreams: answer.value, next: answer['@iot.nextLink'] ?? null };
    return { datastreams: answer ? [answer as SensorThingsDatastream] : [], next: null };
}

/** De naam van het meetpunt: van het Thing dat alle Datastreams delen. Verschillende Things: geen naam. */
export function findThingName(datastreams: SensorThingsDatastream[]): string | undefined {
    const names = new Set(datastreams.map((datastream) => datastream.Thing?.name));
    const [name] = names;
    return names.size === 1 && typeof name === 'string' ? name : undefined;
}

export function findMeasurements(datastreams: SensorThingsDatastream[]): SensorThingsDatastream[] {
    const measurements = datastreams.filter((datastream) => WITH_NUMBERS.has(datastream.observationType ?? ''));
    if (measurements.length === 0) throw new Error('De bron heeft geen Datastream met getallen.');
    if (measurements.some((datastream) => !datastream['@iot.selfLink'])) {
        throw new Error('De Datastreams van de bron hebben geen @iot.selfLink.');
    }
    return measurements;
}

/** De Datastreams van één grafiek: zonder `stream` allemaal samen, anders die met die naam. Een onbekende naam geeft
 *  geen Datastreams; `findStreamState` zegt welke namen er wel zijn. */
export function findStreamMeasurements(
    measurements: SensorThingsDatastream[],
    stream: string,
): SensorThingsDatastream[] {
    if (!stream) {
        // Vóór het ophalen: anders halen we de observaties van alle meetreeksen op voor een grafiek die niet kan.
        if (measurements.length > MAX_SERIES) {
            throw new Error(
                `De bron heeft ${measurements.length} meetreeksen; een grafiek toont er hoogstens ${MAX_SERIES}: kies er één met \`stream\`.`,
            );
        }
        return measurements;
    }
    const name = normalizeStreamName(stream);
    const found = measurements.filter((datastream) => normalizeStreamName(datastream.name) === name);
    if (found.length > 1) throw new Error(`Meer dan één meetreeks heet "${name}": \`stream\` kan er geen kiezen.`);
    return found;
}

/** De Datastreams die de grafieken tonen: die van elke gevraagde `stream`, of allemaal voor `''`. */
export function findShownDatastreams(
    datastreams: SensorThingsDatastream[],
    streams: Iterable<string>,
): SensorThingsDatastream[] {
    const names = new Set([...streams].map(normalizeStreamName));
    if (names.has('')) return datastreams;
    return datastreams.filter((datastream) => names.has(normalizeStreamName(datastream.name)));
}

/** Waar de observaties van een Datastream staan. */
export function findObservationsUrl(datastream: SensorThingsDatastream): string {
    return `${datastream['@iot.selfLink']}/Observations`;
}

/** De nieuwste observatie van een Datastream, bij de server zelf (OGC 18-088, 9.3.3.2 $orderby en 9.3.3.3 $top): de
 *  `phenomenonTime` van een Datastream kan achterlopen of voorlopen op haar observaties. */
export function buildLastObservationUrl(datastream: SensorThingsDatastream): string {
    const url = new URL(findObservationsUrl(datastream));
    url.searchParams.set('$orderby', 'phenomenonTime desc');
    url.searchParams.set('$top', '1');
    url.searchParams.set('$select', 'phenomenonTime');
    return toUrlWithSpaces(url);
}

/** Het tijdstip van de nieuwste observatie in een antwoord op `buildLastObservationUrl`. */
export function readLastObservationTime(page: unknown): number | undefined {
    const time = (page as { value?: { phenomenonTime?: unknown }[] } | null)?.value?.[0]?.phenomenonTime;
    const parsed = typeof time === 'string' ? Date.parse(time.split('/').pop() ?? '') : NaN;
    return Number.isFinite(parsed) ? parsed : undefined;
}

/** De observaties van één periode, in volgorde van tijd, als compacte rijen. */
export function buildSensorThingsUrl(src: string, { from, to }: PeriodRange): string {
    const url = new URL(src, document.baseURI);
    url.searchParams.set(
        '$filter',
        `phenomenonTime ge ${from.toISOString()} and phenomenonTime lt ${to.toISOString()}`,
    );
    url.searchParams.set('$orderby', 'phenomenonTime asc');
    url.searchParams.set('$resultFormat', 'dataArray');
    url.searchParams.set('$top', String(PAGE_SIZE));
    return toUrlWithSpaces(url);
}

export function findNextSensorThingsPage(page: unknown): string | null {
    return (page as DataArrayPage | null)?.['@iot.nextLink'] ?? null;
}

export function readSensorThings(measurements: SensorThingsDatastream[], pages: unknown[][]): ChartModel {
    if (!pages.flat().every(isDataArrayPage)) {
        throw new Error('Het antwoord van de bron is geen SensorThings-lijst met $resultFormat=dataArray.');
    }
    const [first] = measurements;
    // Elke Datastream apart kan wel: daarom pas hier, voor de grafiek met alles samen.
    if (measurements.some((datastream) => datastream.unitOfMeasurement?.symbol !== first.unitOfMeasurement?.symbol)) {
        throw new Error('De Datastreams hebben verschillende eenheden: kies er één per grafiek met `stream`.');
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
            ...readSeries(
                datastream,
                (pages[index] as DataArrayPage[]).flatMap((page) => page.value),
            ),
        })),
    };
}

/** De laatste observatie bij de bron, ook buiten de getoonde periode: het einde van `phenomenonTime`. Leeg als de
 *  Datastreams het niet zeggen. */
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

/** `findMeasurements` laat enkel Datastreams met een `@iot.selfLink` door. */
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
    return Array.isArray(value) && value.every((group) => Array.isArray(group?.dataArray));
}

function readSeries(datastream: SensorThingsDatastream, groups: DataArrayGroup[]): Omit<ChartSeries, 'name'> {
    const gapThreshold = parseDuration(datastream.properties?.gapThreshold);
    const x: number[] = [];
    const y: number[] = [];
    for (const [time, result] of readRows(groups)) {
        const previous = x[x.length - 1];
        // Geen meting waar er een had moeten zijn: een onderbreking op dat moment, zodat de lijn er niet overheen loopt.
        if (time - previous > gapThreshold) {
            x.push(previous + gapThreshold);
            y.push(NaN);
        }
        x.push(time);
        y.push(typeof result === 'number' ? result : NaN);
    }
    return { x: Float64Array.from(x), y: Float64Array.from(y) };
}

/** De rijen als [tijd in milliseconden, resultaat]. */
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
