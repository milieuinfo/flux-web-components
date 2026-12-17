type ResponsePredicate = (response: Response) => boolean;

/** Een handler die `false` teruggeeft (of een Promise van `false`), geeft de fout door aan de volgende handler. */
type ErrorHandler<T> = (error: T) => unknown;

/** Krijgt de request vlak voor die verstuurd wordt, en mag de headers aanpassen. Een async handler wordt afgewacht. */
type BeforeSendHandler = (request: Request) => unknown;

type QueryParameters = Record<string, string | number | boolean | null | undefined>;

/**
 * Het resultaat van `send()`. Na een geslaagde response bevat `data` de JSON, of `undefined` als de response geen body
 * heeft (bv. 204). Na een HTTP-fout, een body die geen JSON is, een netwerkfout of een time-out (status 0) is `ok`
 * `false`, ook als een handler de fout afhandelde.
 */
export type FluxFetchResult<T> = { ok: true; status: number; data: T } | { ok: false; status: number };

const globalResponseHandlers: ErrorHandler<Response>[] = [];
const globalNetworkErrorHandlers: ErrorHandler<unknown>[] = [];
const globalBeforeSendHandlers: BeforeSendHandler[] = [];

/** De reden van `AbortSignal.timeout()`, ook via `AbortSignal.any()`. Een time-out is geen bewuste abort. */
const isTimeout = (reason: unknown): boolean => reason instanceof DOMException && reason.name === 'TimeoutError';

const isHandled = async <T>(handlers: ErrorHandler<T>[], error: T): Promise<boolean> => {
    for (const handler of handlers) {
        if ((await handler(error)) !== false) return true;
    }
    return false;
};

abstract class ResponseHandlers {
    protected constructor(protected readonly responseHandlers: ErrorHandler<Response>[]) {}

    /**
     * Handelt een fout-response af waarvoor de predicate `true` geeft. Geef `false` terug om de fout door te geven.
     * Een geslaagde response waarvan de body geen JSON is, is ook een fout-response, met `response.ok` `true`.
     */
    on(predicate: ResponsePredicate, handler: ErrorHandler<Response>): this {
        // een clone per handler: de body blijft leesbaar voor de volgende handler als deze hem las en `false` teruggaf
        this.responseHandlers.push((response) => (predicate(response) ? handler(response.clone()) : false));
        return this;
    }

    /** Handelt een 401 (niet aangemeld) af. */
    on401(handler: ErrorHandler<Response>): this {
        return this.onStatus(401, handler);
    }

    /** Handelt een 403 (geen toegang) af. */
    on403(handler: ErrorHandler<Response>): this {
        return this.onStatus(403, handler);
    }

    /** Handelt een 404 (niet gevonden) af. */
    on404(handler: ErrorHandler<Response>): this {
        return this.onStatus(404, handler);
    }

    /** Handelt een 409 (conflict) af. */
    on409(handler: ErrorHandler<Response>): this {
        return this.onStatus(409, handler);
    }

    /** Handelt een 422 (validatiefouten) af. */
    on422(handler: ErrorHandler<Response>): this {
        return this.onStatus(422, handler);
    }

    /** Negeert een 404: geen andere handlers en geen melding in de console. */
    ignore404(): this {
        return this.on404(() => undefined);
    }

    private onStatus(status: number, handler: ErrorHandler<Response>): this {
        return this.on((response) => response.status === status, handler);
    }
}

class GlobalHandlers extends ResponseHandlers {
    constructor() {
        super(globalResponseHandlers);
    }

    /**
     * Handelt een netwerkfout af, ook een time-out met `AbortSignal.timeout()`. `send()` geeft daarna `ok: false` met
     * status 0.
     */
    onNetworkError(handler: ErrorHandler<unknown>): this {
        globalNetworkErrorHandlers.push(handler);
        return this;
    }

    /**
     * Geeft elke request vlak voor die verstuurd wordt aan de handler, bv. om een header toe te voegen. Gooit de
     * handler een fout, dan wordt de request niet verstuurd en gooit `send()` die fout.
     */
    beforeSend(handler: BeforeSendHandler): this {
        globalBeforeSendHandlers.push(handler);
        return this;
    }

    /** Verwijdert alle globale handlers, ook die van `beforeSend()`, bv. na elke test. */
    clear(): void {
        globalResponseHandlers.length = 0;
        globalNetworkErrorHandlers.length = 0;
        globalBeforeSendHandlers.length = 0;
    }
}

export class FluxFetchRequest extends ResponseHandlers {
    private readonly queryParameters = new URLSearchParams();
    private readonly requestHeaders = new Headers();
    private body?: string;
    private abortSignal?: AbortSignal;

    constructor(
        private readonly method: string,
        private readonly url: string,
    ) {
        super([]);
    }

    /** Voegt query parameters toe aan de URL. Parameters met de waarde `undefined` of `null` worden overgeslagen. */
    query(parameters: QueryParameters): this {
        Object.entries(parameters).forEach(([name, value]) => {
            if (value !== undefined && value !== null) this.queryParameters.set(name, String(value));
        });
        return this;
    }

    /** Voegt headers toe aan de request. */
    headers(headers: HeadersInit): this {
        new Headers(headers).forEach((value, name) => this.requestHeaders.set(name, value));
        return this;
    }

    /** Zet de body als JSON, met `Content-Type: application/json` als die header niet zelf opgegeven is. */
    json(body: unknown): this {
        this.body = JSON.stringify(body);
        return this;
    }

    /**
     * Koppelt een abort signal. Een afgebroken request wordt enkel naar de aanroeper van `send()` gegooid. Een time-out
     * met `AbortSignal.timeout()` is een netwerkfout.
     */
    signal(signal: AbortSignal): this {
        this.abortSignal = signal;
        return this;
    }

    /**
     * Verstuurt de request en geeft het resultaat terug: `ok` met de JSON in `data` na een geslaagde response, anders
     * `ok: false`. Een afgebroken request wordt gegooid.
     */
    async send<T = unknown>(): Promise<FluxFetchResult<T>> {
        const request = new Request(this.fullUrl, this.requestInit);
        for (const handler of globalBeforeSendHandlers) await handler(request);

        let response: Response;
        let text = '';
        try {
            response = await fetch(request);
            // een clone: is de body geen JSON, dan krijgen de handlers de response met een ongelezen body
            if (response.ok) text = await response.clone().text();
        } catch (error) {
            return this.handleNetworkError(error);
        }

        if (!response.ok) return this.handleErrorResponse(response, `HTTP-fout met status ${response.status}`);
        try {
            return { ok: true, status: response.status, data: text ? JSON.parse(text) : undefined };
        } catch (error) {
            const description = `geen geldige JSON in de response met status ${response.status}`;
            return this.handleErrorResponse(response, description, error);
        }
    }

    private get fullUrl(): string {
        const query = this.queryParameters.toString();
        if (!query) return this.url;
        return `${this.url}${this.url.includes('?') ? '&' : '?'}${query}`;
    }

    private get requestInit(): RequestInit {
        const headers = new Headers(this.requestHeaders);
        if (this.body !== undefined && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
        return { method: this.method, headers, body: this.body, signal: this.abortSignal };
    }

    private async handleErrorResponse(
        response: Response,
        description: string,
        ...details: unknown[]
    ): Promise<FluxFetchResult<never>> {
        if (!(await isHandled([...this.responseHandlers, ...globalResponseHandlers], response))) {
            console.error(`${this.method} ${this.fullUrl} - ${description}`, ...details);
        }
        return { ok: false, status: response.status };
    }

    private async handleNetworkError(error: unknown): Promise<FluxFetchResult<never>> {
        // niet op de naam van de fout: na `abort(reden)` gooien de meeste browsers die reden, geen AbortError
        if (this.abortSignal?.aborted && !isTimeout(this.abortSignal.reason)) throw error;
        if (!(await isHandled(globalNetworkErrorHandlers, error))) {
            console.error(`${this.method} ${this.fullUrl} - netwerkfout`, error);
        }
        return { ok: false, status: 0 };
    }
}

export class FluxFetch {
    /**
     * Handlers voor elke request vóór die verstuurd wordt, voor een fout-response die de request niet afhandelt, en
     * voor een netwerkfout. Registreer ze bij de start van de applicatie.
     */
    static readonly global = new GlobalHandlers();

    /** Maakt een GET-request. */
    static get(url: string): FluxFetchRequest {
        return this.request('GET', url);
    }

    /** Maakt een POST-request. */
    static post(url: string): FluxFetchRequest {
        return this.request('POST', url);
    }

    /** Maakt een PUT-request. */
    static put(url: string): FluxFetchRequest {
        return this.request('PUT', url);
    }

    /** Maakt een PATCH-request. */
    static patch(url: string): FluxFetchRequest {
        return this.request('PATCH', url);
    }

    /** Maakt een DELETE-request. */
    static delete(url: string): FluxFetchRequest {
        return this.request('DELETE', url);
    }

    /** Maakt een request met een vrije method, bv. `HEAD`. */
    static request(method: string, url: string): FluxFetchRequest {
        return new FluxFetchRequest(method, url);
    }
}
