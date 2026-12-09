import { BaseLitElement, webComponent } from '@domg-wc/common';
import { ContextProvider } from '@lit/context';
import { CSSResult, html, PropertyValues, TemplateResult } from 'lit';
import { property } from 'lit/decorators.js';
import { TIME_RANGE_REQUEST_EVENT } from './panel/time-range/vl-datavis-time-range.component';
import type { DataState } from './models/chart.model';
import { classifyDataState } from './utils/data-state';
import { normalizeStreamName } from './utils/series';
import type { Period, PeriodRange } from './models/period.model';
import {
    endAtLastMeasurement,
    formatPeriodEnd,
    parsePeriodDuration,
    parsePeriodEnd,
    toPeriodRange,
} from './utils/period';
import { datavisDefaults } from './vl-datavis.defaults';
import {
    buildDatastreamsUrl,
    buildLastObservationUrl,
    buildSensorThingsUrl,
    findLastMeasurement,
    findMeasurements,
    findNextSensorThingsPage,
    findObservationsUrl,
    findShownDatastreams,
    findStreamMeasurements,
    findThingName,
    readDatastreamsPage,
    readLastObservationTime,
    readSensorThings,
    type SensorThingsDatastream,
} from './source/sensorthings';
import { MAX_SERIES } from './utils/chart-model-validation';
import { sourceContext, type SourceState } from './vl-datavis.context';
import { vlDatavisFluxStyles } from './vl-datavis.flux-css';

/**
 * Haalt de data van één meetpunt of meetreeks uit een SensorThings API op, voor één periode, en deelt ze met de
 * panels en grafieken erin. Een grafiek toont alle meetreeksen samen, of met `stream` één ervan.
 *
 * @slot - Plaats hier een of meer vl-datavis-panel componenten.
 */
@webComponent('vl-datavis')
export class VlDatavisComponent extends BaseLitElement {
    static get styles(): CSSResult[] {
        return [vlDatavisFluxStyles];
    }

    // --- attributes
    /** De service root van een SensorThings API, bv. `…/FROST-Server/v1.1`, of één entiteit met Datastreams, bv.
     *  `…/v1.1/Things(1)`. Kies met `stream` op een grafiek één meetreeks. */
    @property() src = datavisDefaults.src;
    /** De lengte van de periode: `24h`, `7d`, `30d` of `1y`. */
    @property() period = datavisDefaults.period;
    /** De laatste dag van de periode, als "2026-08-28". Zonder: de dag van de laatste meting van de bron, nooit na
     *  vandaag. */
    @property() end = datavisDefaults.end;

    // --- states and fields
    /** Wat de grafieken opvroegen: hun `stream`, of `''` voor alle meetreeksen samen. */
    #requested = new Set<string>();
    /** Een grafiek vraagt haar meetreeks op; zo halen we bij een Thing met duizenden Datastreams enkel die op. */
    #requestStream = (stream: string): void => {
        if (this.#requested.has(stream)) return;
        this.#requested.add(stream);
        if (this.#request)
            this.#loadStream(stream, this.#pendingPeriod ?? this.#provider.value.period, this.#request.signal);
    };
    #provider = new ContextProvider(this, {
        context: sourceContext,
        initialValue: this.#buildState({ status: 'loading' }, this.#readPeriod()),
    });
    #request: AbortController | null = null;
    #description: Promise<SourceDescription> | null = null;
    /** Zonder `end` kent de periode pas haar laatste dag als de bron zegt wanneer ze het laatst mat. */
    #pendingPeriod: Promise<Period> | null = null;

    constructor() {
        super();
        // `vl-datavis-time-range` vraagt een andere periode; het event bubbelt tot hier. De root zet ze op zijn eigen
        // properties `period` en `end`, zodat de pagina de getoonde periode op één plek leest. `updated` haalt ze dan
        // op. De dichtstbijzijnde root beslist: een root errond krijgt het event niet.
        this.addEventListener(TIME_RANGE_REQUEST_EVENT, (event) => {
            event.stopPropagation();
            const { detail } = event;
            this.period = detail.duration;
            this.end = formatPeriodEnd(detail.end);
        });
    }

    disconnectedCallback(): void {
        super.disconnectedCallback();
        this.#request?.abort();
    }

    protected updated(changed: PropertyValues<this>): void {
        if (changed.has('src')) this.#description = null;
        if (changed.has('period') || changed.has('end')) {
            this.#load(this.#readPeriod());
        } else if (changed.has('src')) {
            // Een andere bron houdt de periode die de gebruiker koos.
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
        return { dataState, streams: new Map(), streamNames: [], period, request: this.#requestStream };
    }

    #load(period: Period): void {
        this.#request?.abort();
        this.#request = null;
        // Ook zonder bron: de periode staat al in de controls en de ondertitel.
        this.#provider.setValue(this.#buildState({ status: 'loading' }, period));
        if (!this.src) return;
        const request = new AbortController();
        this.#request = request;
        const description = this.#fetchDescription();
        this.#pendingPeriod = this.end ? null : this.#periodAtLastMeasurement(period, description, request.signal);
        description.then(
            ({ name, datastreams }) => {
                if (request.signal.aborted) return;
                const streamNames = [...new Set(datastreams.map((datastream) => normalizeStreamName(datastream.name)))];
                this.#provider.setValue({ ...this.#provider.value, streamNames, name });
            },
            (error) => {
                if (request.signal.aborted) return;
                this.#provider.setValue(this.#buildState(toErrorState(error), period));
            },
        );
        for (const stream of this.#requested) this.#loadStream(stream, this.#pendingPeriod ?? period, request.signal);
    }

    /** Zonder `end`: de periode tot de laatste meting van de bron, gedeeld met de controls zodra ze bekend is. */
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

    /** De nieuwste observatie van de meetreeksen die de grafieken tonen, gevraagd aan de server. Zijn dat er te veel,
     *  of antwoordt de server niet, dan het einde van hun `phenomenonTime`. */
    async #fetchLastMeasurement(description: SourceDescription, signal: AbortSignal): Promise<number | undefined> {
        const shown = findShownDatastreams(description.datastreams, this.#requested);
        try {
            if (shown.length > 0 && shown.length <= MAX_SERIES) {
                const last = await fetchLastMeasurement(shown, signal);
                if (last !== undefined) return last;
            }
        } catch {
            // dan de beschrijving
        }
        return findLastMeasurement(shown.length > 0 ? shown : description.datastreams);
    }

    async #loadStream(stream: string, periodOrPending: Period | Promise<Period>, signal: AbortSignal): Promise<void> {
        let state: DataState;
        // Vóór het wachten op de periode: een mislukte beschrijving valt intussen uit de cache, en dan zou een tweede
        // vraag vertrekken.
        const description = this.#fetchDescription();
        try {
            const period = periodOrPending instanceof Promise ? await periodOrPending : periodOrPending;
            const measurements = findStreamMeasurements((await description).datastreams, stream);
            // Een onbekende naam: `findStreamState` zegt welke er wel zijn.
            if (measurements.length === 0) return;
            state = classifyDataState(await fetchObservations(measurements, toPeriodRange(period), signal));
        } catch (error) {
            state = toErrorState(error);
        }
        if (signal.aborted) return;
        const current = this.#provider.value;
        this.#provider.setValue(
            stream
                ? { ...current, streams: new Map(current.streams).set(stream, state) }
                : { ...current, dataState: state },
        );
    }

    /** Het meetpunt en zijn Datastreams, één keer per `src`. */
    #fetchDescription(): Promise<SourceDescription> {
        if (!this.#description) {
            const description = fetchDescription(this.src);
            this.#description = description;
            // Mislukt het, dan probeert de volgende periode opnieuw.
            description.catch(() => {
                if (this.#description === description) this.#description = null;
            });
        }
        return this.#description;
    }
}

function toErrorState(error: unknown): DataState {
    return { status: 'error', problems: [error instanceof Error ? error.message : String(error)] };
}

type SourceDescription = { name?: string; datastreams: SensorThingsDatastream[] };

/** De Datastreams met getallen van `src`, over alle pagina's. */
async function fetchDescription(src: string): Promise<SourceDescription> {
    const datastreams: SensorThingsDatastream[] = [];
    for (let next: string | null = buildDatastreamsUrl(src); next; ) {
        const page = readDatastreamsPage(await fetchJson(next));
        datastreams.push(...page.datastreams);
        next = page.next;
    }
    return { name: findThingName(datastreams), datastreams: findMeasurements(datastreams) };
}

/** De nieuwste observatie van deze Datastreams samen, gevraagd aan de server. */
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

/** De observaties van een periode, per Datastream alle pagina's. */
async function fetchObservations(measurements: SensorThingsDatastream[], range: PeriodRange, signal: AbortSignal) {
    const pages = await Promise.all(
        measurements.map((datastream) =>
            fetchPages(buildSensorThingsUrl(findObservationsUrl(datastream), range), signal),
        ),
    );
    return readSensorThings(measurements, pages);
}

async function fetchJson(url: string, signal?: AbortSignal): Promise<unknown> {
    const response = await fetch(url, { signal });
    if (!response.ok) throw new Error(`De bron antwoordde met status ${response.status}.`);
    return JSON.parse(await response.text());
}

/** Alle pagina's van een SensorThings-lijst. */
async function fetchPages(url: string, signal?: AbortSignal): Promise<unknown[]> {
    const pages: unknown[] = [];
    for (let next: string | null = url; next; next = findNextSensorThingsPage(pages[pages.length - 1])) {
        pages.push(await fetchJson(next, signal));
    }
    return pages;
}
