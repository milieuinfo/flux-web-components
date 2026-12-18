import type { ChartSource } from '../models/chart.model';

/**
 * Test-only mock van een SensorThings API: één Thing met één Datastream, en voor elke gevraagde periode twee metingen.
 * Gebruik de builders in `cy.intercept`; de tests kiezen zelf de vertraging of de fout.
 */

export const MOCK_FROST = 'https://frost.example/v1.1';
export const MOCK_THING_SRC = `${MOCK_FROST}/Things(1)`;
/** Waar vl-datavis de Datastreams van `MOCK_THING_SRC` opvraagt. */
export const MOCK_THING_PATH = /^\/v1\.1\/Things\(1\)\/Datastreams$/;
export const MOCK_OBSERVATIONS_PATH = /^\/v1\.1\/Datastreams\(1\)\/Observations$/;

const MEASUREMENT = 'http://www.opengis.net/def/observationType/OGC-OM/2.0/OM_Measurement';

/** Een Thing met zijn Datastreams, zoals `Things(1)/Datastreams?$expand=Thing(…),ObservedProperty&$count=true` hem
 *  geeft: elke Datastream met haar Thing, en met `location` de naam van zijn Location. */
export function toMockDatastreams({
    Datastreams,
    location,
    ...thing
}: {
    name: string;
    description?: string;
    properties?: Record<string, unknown>;
    location?: string;
    Datastreams: object[];
}) {
    const withLocation = location ? { ...thing, Locations: [{ name: location }] } : thing;
    return {
        '@iot.count': Datastreams.length,
        value: Datastreams.map((datastream) => ({ ...datastream, Thing: withLocation })),
    };
}

/** `phenomenonTime`: van de eerste tot de laatste meting, zoals FROST die zelf bijhoudt. Zonder: de bron zegt het niet. */
export function buildMockThing(source: ChartSource = { title: 'Departement Omgeving' }, phenomenonTime?: string) {
    return toMockDatastreams({
        name: 'Hoogspanningslijn Temse',
        Datastreams: [
            {
                '@iot.selfLink': `${MOCK_FROST}/Datastreams(1)`,
                name: 'Magnetische fluxdichtheid — ELF_L_0004',
                observationType: MEASUREMENT,
                unitOfMeasurement: { name: 'microtesla', symbol: 'µT' },
                properties: { source },
                ObservedProperty: { name: 'Magnetische fluxdichtheid' },
                ...(phenomenonTime ? { phenomenonTime } : {}),
            },
        ],
    });
}

/** Dezelfde metingen als gewone observaties: het antwoord van een server zonder `dataArray`. */
export function buildMockPlainObservations(url: string, value = 0.28) {
    const [group] = buildMockObservations(url, value).value;
    return { value: (group?.dataArray ?? []).map(([phenomenonTime, result]) => ({ phenomenonTime, result })) };
}

/** De periode uit de `$filter` van een vraag naar Observations, als ISO 8601. */
export function readMockPeriod(url: string): { from: string; to: string } {
    const filter = new URL(url).searchParams.get('$filter') ?? '';
    const [, from = '', to = ''] = /phenomenonTime ge (\S+) and phenomenonTime lt (\S+)/.exec(filter) ?? [];
    return { from, to };
}

/** Twee metingen: bij het begin en vlak voor het einde van de gevraagde periode. `value` onderscheidt de antwoorden. */
export function buildMockObservations(url: string, value = 0.28) {
    const { from, to } = readMockPeriod(url);
    // De vraag naar de nieuwste observatie heeft geen periode: dan geen observaties, en geldt vandaag.
    if (!from) return { value: [] };
    const beforeEnd = new Date(Date.parse(to) - 60 * 1000).toISOString();
    return {
        value: [
            {
                components: ['phenomenonTime', 'result'],
                dataArray: [
                    [from, value],
                    [beforeEnd, value + 0.03],
                ],
            },
        ],
    };
}
