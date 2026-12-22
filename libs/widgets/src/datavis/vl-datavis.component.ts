import { BaseLitElement, webComponent } from '@domg-wc/common';
import { ContextProvider } from '@lit/context';
import { CSSResult, html, PropertyValues, TemplateResult } from 'lit';
import { property } from 'lit/decorators.js';
import { TIME_RANGE_REQUEST_EVENT } from './events/time-range-request';
import type { DataState } from './models/chart.model';
import { classifyDataState } from './utils/data-state';
import { normalizeSeriesName, toSeriesKey, type SeriesChoice } from './utils/series';
import type { Period, PeriodRange } from './models/period.model';
import {
    endAtLastMeasurement,
    formatPeriodEnd,
    parsePeriodDuration,
    parsePeriodEnd,
    splitByMonth,
    startOfDay,
    toPeriodRange,
} from './utils/period';
import { datavisDefaults } from './vl-datavis.defaults';
import {
    buildDatastreamsUrl,
    buildFirstObservationUrl,
    buildLastObservationUrl,
    buildSensorThingsUrl,
    findFirstMeasurement,
    findLastMeasurement,
    findMeasurements,
    findNextSensorThingsPage,
    findObservationsUrl,
    findMeasuringPointDetails,
    findObservedPropertyNames,
    findShownDatastreams,
    findStreamMeasurements,
    findThingName,
    isServiceRoot,
    joinObservationRows,
    type ObservationRows,
    readDatastreamsPage,
    readFirstObservationTime,
    readLastObservationTime,
    readObservationRows,
    serversWithoutDataArray,
    withoutDataArray,
    readSensorThings,
    type MeasuringPointDetails,
    type SensorThingsDatastream,
} from './source/sensorthings';
import { MAX_SERIES } from './utils/chart-model-validation';
import { observationCache } from './source/observation-cache';
import { sourceContext, type SourceState } from './vl-datavis.context';
import { vlDatavisStyles } from './vl-datavis.css';

/**
 * Haalt de metingen van één bron op, voor één periode, en geeft ze door aan de panels en grafieken erin. Elke grafiek
 * zegt zelf welke meetreeksen ze nodig heeft. Voorlopig enkel voor SensorThings.
 *
 * @slot - Eén of meer `vl-datavis-panel`-elementen.
 */
@webComponent('vl-datavis')
export class VlDatavisComponent extends BaseLitElement {
    static get styles(): CSSResult[] {
        return [vlDatavisStyles];
    }

    // --- attributes

    /** Het adres van de bron: één meetpunt (`…/v1.1/Things(1)`) of een hele server (`…/v1.1`). Bij een hele server
     *  moet elke grafiek een meetreeks kiezen. */
    @property() src = datavisDefaults.src;
    /** De lengte van de periode: `24h`, `7d`, `30d` of `1y`. */
    @property() period = datavisDefaults.period;
    /** De laatste dag van de periode, als "2026-08-28". Leeg: de dag van de laatste meting, nooit na vandaag. */
    @property() end = datavisDefaults.end;

    // --- states and fields
    /** Per grafiek de meetreeks die ze toont: een nieuwe keuze vervangt de vorige. */
    #requested = new Map<Element, SeriesChoice>();
    #requestStream = (choice: SeriesChoice, chart: Element): void => {
        const key = toSeriesKey(choice);
        const previous = this.#requested.get(chart);
        if (previous && toSeriesKey(previous) === key) return;
        const isShown = this.#requestedChoices().some((shown) => toSeriesKey(shown) === key);
        this.#requested.set(chart, choice);
        if (isShown || !this.#request) return;
        if (this.#isWaitingForChoice) {
            if (choice.name) this.#load(this.#provider.value.period);
            return;
        }
        this.#loadStream(choice, this.#pendingPeriod ?? this.#provider.value.period, this.#request.signal);
    };
    // Deze velden moeten boven `#provider` staan: die leest `#firstMeasurementTime` al bij het aanmaken.
    #isFirstMeasurementAsked = false;
    #firstMeasurement: Promise<number | undefined> | null = null;
    #firstMeasurementTime: number | undefined;
    #requestFirstMeasurement = (): void => {
        if (this.#isFirstMeasurementAsked) return;
        this.#isFirstMeasurementAsked = true;
        if (this.#request && !this.#isWaitingForChoice) this.#shareFirstMeasurement(this.#fetchDescription());
    };
    #releaseStream = (chart: Element): void => {
        this.#requested.delete(chart);
    };
    #retry = (): void => this.#load(this.#provider.value.period);
    #provider = new ContextProvider(this, {
        context: sourceContext,
        initialValue: this.#buildState({ status: 'loading' }, this.#readPeriod()),
    });
    #request: AbortController | null = null;
    #isWaitingForChoice = false;
    #wasLoading = false;
    #description: Promise<SourceDescription> | null = null;
    #descriptionRequest: AbortController | null = null;
    #pendingPeriod: Promise<Period> | null = null;

    constructor() {
        super();
        // `stopPropagation`: bij twee `vl-datavis` in elkaar reageert alleen de binnenste.
        this.addEventListener(TIME_RANGE_REQUEST_EVENT, (event) => {
            event.stopPropagation();
            const { detail } = event;
            this.period = detail.duration;
            this.end = formatPeriodEnd(detail.end);
        });
    }

    connectedCallback(): void {
        super.connectedCallback();
        // Een disconnect brak de vraag af: laadde er nog iets, dan opnieuw laden, anders een nieuwe vraag voor wat
        // grafieken later nog opvragen.
        if (!this.#request?.signal.aborted) return;
        if (this.#wasLoading) this.#load(this.#provider.value.period);
        else this.#request = new AbortController();
    }

    disconnectedCallback(): void {
        super.disconnectedCallback();
        // Hier al nagaan: hierna melden de grafieken zich af en lijkt er niets meer te laden.
        this.#wasLoading = this.#isLoading();
        this.#request?.abort();
    }

    protected updated(changed: PropertyValues<this>): void {
        if (changed.has('src')) {
            this.#descriptionRequest?.abort();
            this.#descriptionRequest = null;
            this.#description = null;
            this.#firstMeasurement = null;
            this.#firstMeasurementTime = undefined;
        }
        if (changed.has('period') || changed.has('end')) {
            this.#load(this.#readPeriod());
        } else if (changed.has('src')) {
            this.#load(this.#provider.value.period);
        }
    }

    render(): TemplateResult {
        return html`<slot></slot>`;
    }

    #readPeriod(): Period {
        return { duration: parsePeriodDuration(this.period), end: parsePeriodEnd(this.end, new Date()) };
    }

    #buildState(dataState: DataState, period: Period): SourceState {
        return {
            dataState,
            chosenSeries: new Map(),
            seriesNames: [],
            period,
            firstMeasurement: this.#firstMeasurementTime,
            request: this.#requestStream,
            release: this.#releaseStream,
            requestFirstMeasurement: this.#requestFirstMeasurement,
            retry: this.#retry,
        };
    }

    #load(period: Period): void {
        this.#request?.abort();
        this.#request = null;
        const isWaiting =
            !this.src || (isServiceRoot(this.src) && ![...this.#requested.values()].some(({ name }) => name));
        this.#provider.setValue(this.#buildState({ status: isWaiting ? 'idle' : 'loading' }, period));
        this.#isWaitingForChoice = false;
        if (!this.src) return;
        const request = new AbortController();
        this.#request = request;
        this.#isWaitingForChoice = isWaiting;
        if (isWaiting) return;
        const description = this.#fetchDescription();
        if (this.#isFirstMeasurementAsked) this.#shareFirstMeasurement(description);
        this.#pendingPeriod = this.end ? null : this.#periodAtLastMeasurement(period, description, request.signal);
        description.then(
            ({ name, datastreams, measuringPoint }) => {
                if (request.signal.aborted) return;
                const seriesNames = [...new Set(datastreams.map((datastream) => normalizeSeriesName(datastream.name)))];
                const observedPropertyNames = findObservedPropertyNames(datastreams);
                this.#provider.setValue({
                    ...this.#provider.value,
                    seriesNames,
                    observedPropertyNames,
                    name,
                    measuringPoint,
                });
            },
            (error) => {
                if (request.signal.aborted) return;
                this.#provider.setValue(this.#buildState(toErrorState(error), period));
            },
        );
        for (const choice of this.#requestedChoices()) {
            this.#loadStream(choice, this.#pendingPeriod ?? period, request.signal);
        }
    }

    #shareFirstMeasurement(description: Promise<SourceDescription>): void {
        if (!this.#firstMeasurement) {
            const signal = this.#descriptionRequest?.signal;
            this.#firstMeasurement = description.then(
                ({ datastreams }) => fetchFirstMeasurement(datastreams, signal),
                () => {
                    this.#firstMeasurement = null;
                    return undefined;
                },
            );
        }
        const asked = this.#firstMeasurement;
        asked.then((first) => {
            if (this.#firstMeasurement !== asked || first === undefined) return;
            this.#firstMeasurementTime = first;
            if (this.#provider.value.firstMeasurement !== first) {
                this.#provider.setValue({ ...this.#provider.value, firstMeasurement: first });
            }
        });
    }

    async #periodAtLastMeasurement(
        period: Period,
        description: Promise<SourceDescription>,
        signal: AbortSignal,
    ): Promise<Period> {
        const lastMeasurement = await description.then(
            (found) => this.#fetchLastMeasurement(found, signal),
            () => undefined,
        );
        const shown = endAtLastMeasurement(period.duration, lastMeasurement, new Date());
        if (!signal.aborted && shown.end.getTime() !== period.end.getTime()) {
            this.#provider.setValue({ ...this.#provider.value, period: shown });
        }
        return shown;
    }

    async #fetchLastMeasurement(description: SourceDescription, signal: AbortSignal): Promise<number | undefined> {
        const shown = findShownDatastreams(description.datastreams, this.#requestedChoices());
        if (shown.length > 0 && shown.length <= MAX_SERIES) {
            const last = await fetchLastMeasurement(shown, signal).catch(() => undefined);
            if (last !== undefined) return last;
        }
        return findLastMeasurement(shown.length > 0 ? shown : description.datastreams);
    }

    async #loadStream(
        choice: SeriesChoice,
        periodOrPending: Period | Promise<Period>,
        signal: AbortSignal,
    ): Promise<void> {
        if (!choice.name && isServiceRoot(this.src)) {
            this.#provider.setValue({ ...this.#provider.value, dataState: { status: 'idle' } });
            return;
        }
        let state: DataState;
        const description = this.#fetchDescription();
        try {
            const period = periodOrPending instanceof Promise ? await periodOrPending : periodOrPending;
            const measurements = findStreamMeasurements((await description).datastreams, choice);
            if (measurements.length === 0) return;
            state = classifyDataState(await fetchObservations(measurements, toPeriodRange(period), signal));
        } catch (error) {
            state = toErrorState(error);
        }
        if (signal.aborted) return;
        const current = this.#provider.value;
        this.#provider.setValue(
            choice.name
                ? { ...current, chosenSeries: new Map(current.chosenSeries).set(toSeriesKey(choice), state) }
                : { ...current, dataState: state },
        );
    }

    #isLoading(): boolean {
        const { dataState, chosenSeries } = this.#provider.value;
        return this.#requestedChoices().some((choice) => {
            const state = choice.name ? chosenSeries.get(toSeriesKey(choice)) : dataState;
            return !state || state.status === 'loading';
        });
    }

    /** Elke getoonde meetreeks slechts één keer ophalen; ook als meerdere
     *  grafieken ze tonen. */
    #requestedChoices(): SeriesChoice[] {
        return [...new Map([...this.#requested.values()].map((choice) => [toSeriesKey(choice), choice])).values()];
    }

    #fetchDescription(): Promise<SourceDescription> {
        if (!this.#description) {
            this.#descriptionRequest = new AbortController();
            const description = fetchDescription(this.src, this.#descriptionRequest.signal);
            this.#description = description;
            description.catch(() => {
                if (this.#description === description) this.#description = null;
            });
        }
        return this.#description;
    }
}

function toErrorState(error: unknown): DataState {
    const problems = [error instanceof Error ? error.message : String(error)];
    return error instanceof SourceError && error.canRetry
        ? { status: 'error', problems, canRetry: true }
        : { status: 'error', problems };
}

type SourceDescription = {
    name?: string;
    measuringPoint?: MeasuringPointDetails;
    datastreams: SensorThingsDatastream[];
};

async function fetchDescription(src: string, signal: AbortSignal): Promise<SourceDescription> {
    const datastreams: SensorThingsDatastream[] = [];
    for (let next: string | null = buildDatastreamsUrl(src); next; ) {
        const page = readDatastreamsPage(await fetchJson(next, signal));
        datastreams.push(...page.datastreams);
        next = page.next;
    }
    return {
        name: findThingName(datastreams),
        measuringPoint: findMeasuringPointDetails(datastreams),
        datastreams: findMeasurements(datastreams),
    };
}

async function fetchLastMeasurement(
    measurements: SensorThingsDatastream[],
    signal: AbortSignal,
): Promise<number | undefined> {
    const times = await Promise.all(
        measurements.map(async (datastream) =>
            readLastObservationTime(await fetchJson(buildLastObservationUrl(datastream), signal)),
        ),
    );
    const known = times.filter((time): time is number => time !== undefined);
    return known.length > 0 ? Math.max(...known) : undefined;
}

async function fetchFirstMeasurement(
    measurements: SensorThingsDatastream[],
    signal?: AbortSignal,
): Promise<number | undefined> {
    if (measurements.length > 0 && measurements.length <= MAX_SERIES) {
        const times = await Promise.all(
            measurements.map(async (datastream) =>
                readFirstObservationTime(await fetchJson(buildFirstObservationUrl(datastream), signal)),
            ),
        ).catch((): (number | undefined)[] => []);
        const known = times.filter((time): time is number => time !== undefined);
        if (known.length > 0) return Math.min(...known);
    }
    return findFirstMeasurement(measurements);
}

async function fetchObservations(measurements: SensorThingsDatastream[], range: PeriodRange, signal: AbortSignal) {
    const months = splitByMonth(range);
    const rows = await Promise.all(
        measurements.map(async (datastream) => {
            const url = findObservationsUrl(datastream);
            // `phenomenonTime` kan verder lopen dan de observaties: een maand na vandaag is nooit af.
            const finishedUntil = Math.min(
                findLastMeasurement([datastream]) ?? -Infinity,
                startOfDay(new Date()).getTime(),
            );
            const rowsPerMonth = await Promise.all(
                months.map((month) =>
                    fetchMonth(buildSensorThingsUrl(url, month), month.to.getTime() <= finishedUntil, signal),
                ),
            );
            return joinObservationRows(rowsPerMonth);
        }),
    );
    return readSensorThings(measurements, rows);
}

async function fetchMonth(url: string, isFinished: boolean, signal: AbortSignal): Promise<ObservationRows> {
    const cached = observationCache.get(url);
    if (cached) return cached;
    const rows = readObservationRows(await fetchPagesOfAnyServer(url, signal));
    if (isFinished) observationCache.set(url, rows);
    return rows;
}

/** Niet elke SensorThings-server kent `dataArray`: die antwoordt 400, dan opnieuw zonder. */
async function fetchPagesOfAnyServer(url: string, signal: AbortSignal): Promise<unknown[]> {
    const server = new URL(url).host;
    if (serversWithoutDataArray.has(server)) return fetchPages(withoutDataArray(url), signal);
    try {
        return await fetchPages(url, signal);
    } catch (error) {
        if (!(error instanceof ResponseError) || error.status !== 400) throw error;
        const pages = await fetchPages(withoutDataArray(url), signal);
        serversWithoutDataArray.add(server);
        return pages;
    }
}

class SourceError extends Error {
    constructor(
        message: string,
        readonly canRetry: boolean,
        readonly reason?: unknown,
    ) {
        super(message);
    }
}

class ResponseError extends SourceError {
    constructor(readonly status: number) {
        super(`De bron antwoordde met status ${status}.`, status >= 500 || status === 408 || status === 429);
    }
}

async function fetchJson(url: string, signal?: AbortSignal): Promise<unknown> {
    const response = await fetch(url, { signal }).catch((error: unknown) => {
        if (signal?.aborted) throw error;
        throw new SourceError('De bron is niet bereikbaar.', true, error);
    });
    if (!response.ok) throw new ResponseError(response.status);
    return JSON.parse(await response.text());
}

async function fetchPages(url: string, signal?: AbortSignal): Promise<unknown[]> {
    const pages: unknown[] = [];
    for (let next: string | null = url; next; next = findNextSensorThingsPage(pages[pages.length - 1])) {
        pages.push(await fetchJson(next, signal));
    }
    return pages;
}
