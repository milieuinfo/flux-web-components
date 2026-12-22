import { delay, http, HttpResponse } from 'msw';
import { VENTILUS_SOURCE } from './datavis.stories-util.data';
import sensorThingsObservations from './data/sample-data/beringen-sens-269-2025-12-01-observations.json';
import sensorThingsThings from './data/sample-data/beringen-sens-269-metadata.json';

// Voorbeelddata voor de stories: een gesimuleerde ELF-sensor (magnetisch veld langs een hoogspanningslijn), zoals in
// de PoC. De mock-SensorThings API maakt metingen voor elke gevraagde periode met het volume van een echte bron: één
// per minuut, in pagina's zoals FROST. Een jaar is zo 525.600 metingen in 53 pagina's.
export const ELF_SRC = 'api/frost/v1.1/Things(2)';

// Een SensorThings API zoals FROST, met de voorbeelddata van sensor SENS-269 in Beringen op 1 december 2025. De
// mock antwoordt altijd met die dag, welke periode er ook gevraagd wordt.
export const ELF_SENSORTHINGS_SRC = 'api/frost/v1.1/Things(1)';
export const ELF_SENSORTHINGS_END = '2025-12-01';

/** Een Thing zoals `Things(1)/Datastreams` het geeft: zijn Datastreams, elk met hun Thing. */
function toDatastreams(thing: { name: string; Datastreams: object[] }) {
    return { value: thing.Datastreams.map((datastream) => ({ ...datastream, Thing: { name: thing.name } })) };
}

/** De voorbeelddata linkt naar example.org; de mock laat die links naar zichzelf wijzen. */
function linkToMock<T>(data: T): T {
    const mock = new URL('api/frost/v1.1', document.baseURI).href;
    return JSON.parse(JSON.stringify(data).split('https://example.org/FROST-Server/v1.1').join(mock));
}

const MINUTE = 60 * 1000;

/** Zoals de FROST van ELF: enkel het laatste jaar, oudere metingen zijn opgeruimd. */
const RETENTION = 365 * 24 * 60 * MINUTE;

/** Zoals FROST: hoogstens 10.000 observaties per antwoord, de rest via `@iot.nextLink`. */
const PAGE_SIZE = 10000;
/** Zoveel duurt één pagina bij een lokale FROST (gemeten, december 2026). */
const PAGE_DELAY = 70;

/** Een veld dat met het verbruik meegaat: hoger overdag, lager 's nachts, met wat ruis. Altijd dezelfde waarde voor
 *  hetzelfde tijdstip, zodat de story bij elke keer laden hetzelfde toont. */
function fieldAt(time: number): number {
    const hours = new Date(time).getHours() + new Date(time).getMinutes() / 60;
    const daily = 0.12 * Math.sin(((hours - 9) / 24) * 2 * Math.PI);
    const noise = 0.02 * Math.sin(time / (7 * MINUTE)) + 0.015 * Math.sin(time / (53 * MINUTE));
    // Om de 19 dagen een avond met een piek, zoals bij een hoge belasting van de lijn.
    const peak = dayNumber(time) % 19 === 0 && hours >= 18 && hours < 19 ? 0.5 * Math.sin((hours - 18) * Math.PI) : 0;
    return Math.round((0.3 + daily + noise + peak) * 1000) / 1000;
}

/** Om de 47 dagen valt de sensor 's nachts vier uur uit: geen metingen, dus een onderbreking (`gapThreshold`). */
function isOutage(time: number): boolean {
    const hours = new Date(time).getHours();
    return dayNumber(time) % 47 === 0 && hours >= 2 && hours < 6;
}

function dayNumber(time: number): number {
    return Math.floor(time / (24 * 60 * MINUTE));
}

const ELF_THING = {
    name: 'Hoogspanningslijn Temse',
    Datastreams: [
        {
            '@iot.selfLink': 'https://example.org/FROST-Server/v1.1/Datastreams(10)',
            name: 'Magnetische fluxdichtheid — ELF_L_0004',
            observationType: 'http://www.opengis.net/def/observationType/OGC-OM/2.0/OM_Measurement',
            unitOfMeasurement: { name: 'microtesla', symbol: 'µT' },
            properties: { source: VENTILUS_SOURCE, gapThreshold: 'PT5M' },
            ObservedProperty: {
                name: 'Magnetische fluxdichtheid',
                properties: {
                    unitDefinition:
                        'microtesla, de sterkte van het magnetisch veld. De EU-limiet voor de bevolking is 100 µT.',
                },
            },
        },
    ],
};

/** Zoals FROST: elke Datastream zegt van wanneer tot wanneer ze mat. Zo weet vl-datavis welke maanden voorbij zijn. */
function withPhenomenonTime(thing: typeof ELF_THING) {
    const now = Date.now();
    const phenomenonTime = `${new Date(findOldest(now)).toISOString()}/${new Date(now).toISOString()}`;
    return { ...thing, Datastreams: thing.Datastreams.map((datastream) => ({ ...datastream, phenomenonTime })) };
}

function findOldest(now: number): number {
    return Math.ceil((now - RETENTION) / MINUTE) * MINUTE;
}

/** Eén pagina met metingen van de gevraagde periode, uit de `$filter` en `$skip` die de root meestuurt. */
function buildElfObservations(url: string) {
    const params = new URL(url).searchParams;
    const filter = params.get('$filter') ?? '';
    const [, from = '', to = ''] = /phenomenonTime ge (\S+) and phenomenonTime lt (\S+)/.exec(filter) ?? [];
    const oldest = findOldest(Date.now());
    // De vraag naar de oudste observatie; die naar de nieuwste krijgt niets, en dan geldt vandaag.
    if (!from && params.get('$orderby') === 'phenomenonTime asc') {
        return { value: [{ phenomenonTime: new Date(oldest).toISOString() }] };
    }
    if (!from) return { value: [] };
    const start = Math.max(Date.parse(from), oldest);
    const end = Math.min(Date.parse(to), Date.now()); // geen metingen in de toekomst
    const count = Math.max(0, Math.ceil((end - start) / MINUTE));
    const skip = Number(params.get('$skip') ?? 0);
    const last = Math.min(count, skip + PAGE_SIZE);
    const dataArray: [string, number][] = [];
    for (let index = skip; index < last; index++) {
        const time = start + index * MINUTE;
        if (!isOutage(time)) dataArray.push([new Date(time).toISOString(), fieldAt(time)]);
    }
    const page: { value: object[]; '@iot.nextLink'?: string } = {
        value: [{ components: ['phenomenonTime', 'result'], dataArray }],
    };
    if (last < count) {
        const next = new URL(url);
        next.searchParams.set('$skip', String(last));
        page['@iot.nextLink'] = next.href;
    }
    return page;
}

export const elfHandlers = [
    http.get(/\/api\/frost\/v1\.1\/Things\(2\)\/Datastreams/, () =>
        HttpResponse.json(linkToMock(toDatastreams(withPhenomenonTime(ELF_THING)))),
    ),
    http.get(/\/api\/frost\/v1\.1\/Datastreams\(10\)\/Observations/, async ({ request }) => {
        await delay(PAGE_DELAY);
        return HttpResponse.json(buildElfObservations(request.url));
    }),
    http.get(/\/api\/frost\/v1\.1\/Things\(1\)\/Datastreams/, () =>
        HttpResponse.json(linkToMock(toDatastreams(sensorThingsThings.value[0]))),
    ),
    http.get(/\/api\/frost\/v1\.1\/Datastreams\(\d+\)\/Observations/, async ({ request }) => {
        const datastream = /Datastreams\(\d+\)/.exec(request.url)?.[0] ?? '';
        const group = sensorThingsObservations.value.find((one) =>
            one['Datastream@iot.navigationLink'].endsWith(datastream),
        );
        await delay(300);
        return HttpResponse.json({ value: group ? [group] : [] });
    }),
];

/** De meetpunten van de mock: de twee voorbeelden en één zonder plaats, zoals bij een echte server. */
const MEASURING_POINTS = [
    { id: 1, name: sensorThingsThings.value[0].name, location: sensorThingsThings.value[0].Locations[0].location },
    { id: 2, name: ELF_THING.name, location: { type: 'Point', coordinates: [4.2097, 51.1229] } },
    { id: 3, name: 'Meetpunt zonder plaats', location: null },
];

/** Zoekt zoals een SensorThings-server met `$filter=substringof('…',tolower(name))`. */
export const measuringPointHandlers = [
    http.get(/\/api\/frost\/v1\.1\/Things(\?|$)/, async ({ request }) => {
        const filter = new URL(request.url).searchParams.get('$filter') ?? '';
        const term = (/substringof\('(.*)',tolower\(name\)\)/.exec(filter)?.[1] ?? '').replace(/''/g, "'");
        const mock = new URL('api/frost/v1.1', document.baseURI).href;
        await delay(300);
        return HttpResponse.json({
            value: MEASURING_POINTS.filter((point) => point.name.toLowerCase().includes(term)).map((point) => ({
                '@iot.selfLink': `${mock}/Things(${point.id})`,
                name: point.name,
                Locations: point.location ? [{ location: point.location }] : [],
            })),
        });
    }),
    ...elfHandlers,
];
