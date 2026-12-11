import { delay, http, HttpResponse } from 'msw';
import { VENTILUS_SOURCE } from './datavis.stories-util.data';
import sensorThingsObservations from './data/sample-data/beringen-sens-269-2025-12-01-observations.json';
import sensorThingsThings from './data/sample-data/beringen-sens-269-metadata.json';

// Voorbeelddata voor de stories: een gesimuleerde ELF-sensor (magnetisch veld langs een hoogspanningslijn), zoals in
// de PoC. De mock-SensorThings API maakt metingen voor elke gevraagde periode, zoals een echte bron.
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
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** Hoe lang de periode, hoe minder punten per uur: een lijn van 50.000 punten leest niemand. */
function pickStep(span: number): number {
    if (span <= DAY) return 10 * MINUTE;
    if (span <= 7 * DAY) return HOUR;
    if (span <= 31 * DAY) return 4 * HOUR;
    return DAY;
}

/** Een veld dat met het verbruik meegaat: hoger overdag, lager 's nachts, met wat ruis. Altijd dezelfde waarde voor
 *  hetzelfde tijdstip, zodat de story bij elke keer laden hetzelfde toont. */
function fieldAt(time: number): number {
    const hours = new Date(time).getHours() + new Date(time).getMinutes() / 60;
    const daily = 0.12 * Math.sin(((hours - 9) / 24) * 2 * Math.PI);
    const noise = 0.02 * Math.sin(time / (7 * MINUTE)) + 0.015 * Math.sin(time / (53 * MINUTE));
    return Math.round((0.3 + daily + noise) * 1000) / 1000;
}

const ELF_THING = {
    name: 'Hoogspanningslijn Temse',
    Datastreams: [
        {
            '@iot.selfLink': 'https://example.org/FROST-Server/v1.1/Datastreams(10)',
            name: 'Magnetische veldsterkte — ELF_L_0004',
            observationType: 'http://www.opengis.net/def/observationType/OGC-OM/2.0/OM_Measurement',
            unitOfMeasurement: { name: 'microtesla', symbol: 'µT' },
            properties: { source: VENTILUS_SOURCE },
            ObservedProperty: {
                name: 'Magnetische veldsterkte',
                properties: {
                    unitDefinition:
                        'microtesla, de sterkte van het magnetisch veld. De EU-limiet voor de bevolking is 100 µT.',
                },
            },
        },
    ],
};

/** De metingen van de gevraagde periode, uit de `$filter` die de root meestuurt. */
function buildElfObservations(url: string) {
    const filter = new URL(url).searchParams.get('$filter') ?? '';
    const [, from = '', to = ''] = /phenomenonTime ge (\S+) and phenomenonTime lt (\S+)/.exec(filter) ?? [];
    const start = Date.parse(from);
    const step = pickStep(Date.parse(to) - start);
    const end = Math.min(Date.parse(to), Date.now()); // geen metingen in de toekomst
    const dataArray: [string, number][] = [];
    for (let time = start; time < end; time += step) dataArray.push([new Date(time).toISOString(), fieldAt(time)]);
    return { value: [{ components: ['phenomenonTime', 'result'], dataArray }] };
}

export const elfHandlers = [
    http.get(/\/api\/frost\/v1\.1\/Things\(2\)\/Datastreams/, () =>
        HttpResponse.json(linkToMock(toDatastreams(ELF_THING))),
    ),
    http.get(/\/api\/frost\/v1\.1\/Datastreams\(10\)\/Observations/, async ({ request }) => {
        await delay(300); // zoals een echte bron: even laden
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
