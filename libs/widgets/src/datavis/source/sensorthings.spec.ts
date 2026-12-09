import observations from '../stories/data/sample-data/beringen-sens-269-2025-12-01-observations.json';
import things from '../stories/data/sample-data/beringen-sens-269-metadata.json';
import {
    buildDatastreamsUrl,
    buildLastObservationUrl,
    buildSensorThingsUrl,
    findMeasurements,
    findNextSensorThingsPage,
    findShownDatastreams,
    findStreamMeasurements,
    findThingName,
    findObservationsUrl,
    parseDuration,
    readDatastreamsPage,
    readLastObservationTime,
    readSensorThings,
    type SensorThingsDatastream,
} from './sensorthings';

const MEASUREMENT = 'http://www.opengis.net/def/observationType/OGC-OM/2.0/OM_Measurement';
const FROST = 'https://frost.example/v1.1';

/** De Datastreams van de Thing van de voorbeelddata, elk met hun Thing, zoals `Things(1)/Datastreams` ze geeft. */
const sample = things.value[0];
const thing = sample.Datastreams.map((datastream) => ({
    ...datastream,
    Thing: { name: sample.name },
})) as SensorThingsDatastream[];
/** De observaties van de voorbeelddata van Datastream 1, zoals `Datastreams(1)/Observations` ze geeft. */
const magneticFieldPage = { value: [observations.value[0]] };

const datastream = (overrides: object = {}) => ({
    '@iot.selfLink': `${FROST}/Datastreams(1)`,
    name: 'Magnetische fluxdichtheid — SENS-269',
    observationType: MEASUREMENT,
    unitOfMeasurement: { name: 'microtesla', symbol: 'µT' },
    properties: { source: { title: 'Departement Omgeving' }, gapThreshold: 'PT5M' },
    ...overrides,
});

const page = (rows: [string, number | null][]) => ({
    value: [
        {
            components: ['id', 'phenomenonTime', 'result'],
            dataArray: rows.map(([time, result], id) => [id, time, result]),
        },
    ],
});

describe('jest - widgets - buildDatastreamsUrl', () => {
    const path = (src: string) => decodeURIComponent(new URL(buildDatastreamsUrl(src)).pathname);

    it('should read every Datastream of the server from the service root, with or without slash', () => {
        expect(path(FROST)).toBe('/v1.1/Datastreams');
        expect(path(`${FROST}/`)).toBe('/v1.1/Datastreams');
    });

    it('should read the Datastreams of a Thing', () => {
        expect(path(`${FROST}/Things(1)`)).toBe('/v1.1/Things(1)/Datastreams');
        expect(path(`${FROST}/Things('beringen')`)).toBe("/v1.1/Things('beringen')/Datastreams");
    });

    it('should keep Datastreams, and ask them with their Thing and ObservedProperty', () => {
        const url = new URL(buildDatastreamsUrl(`${FROST}/Datastreams(1)`));

        expect(url.pathname).toBe('/v1.1/Datastreams(1)');
        expect(url.searchParams.get('$expand')).toBe('Thing,ObservedProperty');
        expect(path(`${FROST}/Datastreams`)).toBe('/v1.1/Datastreams');
    });
});

describe('jest - widgets - readDatastreamsPage', () => {
    it('should read a list of Datastreams with its next page', () => {
        const page = { '@iot.nextLink': `${FROST}/Datastreams?$skip=100`, value: [datastream()] };

        expect(readDatastreamsPage(page)).toEqual({
            datastreams: [datastream()],
            next: `${FROST}/Datastreams?$skip=100`,
        });
    });

    it('should read one Datastream', () => {
        expect(readDatastreamsPage(datastream())).toEqual({ datastreams: [datastream()], next: null });
    });
});

describe('jest - widgets - last observation', () => {
    it('should ask the server for the newest observation of a Datastream', () => {
        const url = new URL(buildLastObservationUrl(datastream()));

        expect(url.pathname).toBe('/v1.1/Datastreams(1)/Observations');
        expect(Object.fromEntries(url.searchParams)).toEqual({
            $orderby: 'phenomenonTime desc',
            $top: '1',
            $select: 'phenomenonTime',
        });
    });

    it('should read the end of its phenomenonTime, or nothing', () => {
        expect(readLastObservationTime({ value: [{ phenomenonTime: '2026-06-30T00:00:00Z' }] })).toBe(
            Date.parse('2026-06-30T00:00:00Z'),
        );
        expect(
            readLastObservationTime({ value: [{ phenomenonTime: '2026-06-29T00:00:00Z/2026-06-30T00:00:00Z' }] }),
        ).toBe(Date.parse('2026-06-30T00:00:00Z'));
        expect(readLastObservationTime({ value: [] })).toBeUndefined();
    });

    it('should keep the Datastreams that the charts show', () => {
        const all = [datastream({ name: 'NO2' }), datastream({ name: 'PM10' })];

        expect(findShownDatastreams(all, ['PM10']).map(({ name }) => name)).toEqual(['PM10']);
        expect(findShownDatastreams(all, ['', 'PM10'])).toEqual(all);
    });
});

describe('jest - widgets - findMeasurements', () => {
    it('should keep only the Datastreams with numbers of the sample, with their Thing', () => {
        const measurements = findMeasurements(thing);

        expect(measurements.map((one) => one.name)).toEqual(['Magnetische fluxdichtheid — SENS-269']);
        expect(measurements[0].Thing?.name).toBe('Meetpunt Beringen');
        expect(findObservationsUrl(measurements[0])).toBe(
            'https://example.org/FROST-Server/v1.1/Datastreams(1)/Observations',
        );
    });

    it('should keep Datastreams with different units, so that each can have a chart of its own', () => {
        const twoUnits = [datastream(), datastream({ unitOfMeasurement: { symbol: 'V/m' } })];

        expect(findMeasurements(twoUnits)).toHaveLength(2);
    });

    it('should keep counts too, but only the observationTypes of the standard', () => {
        const count = 'http://www.opengis.net/def/observationType/OGC-OM/2.0/OM_CountObservation';
        const ownPath =
            'http://defs.opengis.net/elda-common/ogc-def/resource?uri=http://www.opengis.net/def/ogc-om/OM_Measurement';

        expect(
            findMeasurements([
                datastream({ observationType: count }),
                datastream({ observationType: ownPath }),
                datastream({ observationType: 'OM_Measurement' }),
            ]),
        ).toHaveLength(1);
    });

    it('should refuse a source without numbers', () => {
        expect(() => findMeasurements([datastream({ observationType: 'OM_TruthObservation' })])).toThrow(
            'geen Datastream met getallen',
        );
    });
});

describe('jest - widgets - findThingName', () => {
    it('should name the Thing that all Datastreams share', () => {
        const atBeringen = { name: 'Meetpunt Beringen' };

        expect(findThingName([datastream({ Thing: atBeringen }), datastream({ Thing: atBeringen })])).toBe(
            'Meetpunt Beringen',
        );
    });

    it('should have no name for Datastreams of different Things, or without Thing', () => {
        expect(
            findThingName([datastream({ Thing: { name: 'Beringen' } }), datastream({ Thing: { name: 'Temse' } })]),
        ).toBeUndefined();
        expect(findThingName([datastream()])).toBeUndefined();
        expect(findThingName([])).toBeUndefined();
    });
});

describe('jest - widgets - findStreamMeasurements', () => {
    const measurements = findMeasurements([
        datastream({ name: 'NO2' }),
        datastream({ name: 'NO2' }),
        datastream({ name: 'PM10' }),
    ]);

    it('should give only the Datastream with that name', () => {
        expect(findStreamMeasurements(measurements, 'PM10').map(({ name }) => name)).toEqual(['PM10']);
    });

    it('should find a name that an editor wrapped over more lines', () => {
        const wrapped = findMeasurements([datastream({ name: 'Fijn stof PM10' })]);

        expect(findStreamMeasurements(wrapped, '\n    Fijn stof\n    PM10\n').map(({ name }) => name)).toEqual([
            'Fijn stof PM10',
        ]);
    });

    it('should refuse names that only differ in whitespace, as one name', () => {
        const twice = findMeasurements([
            datastream({ name: 'Fijn stof PM10' }),
            datastream({ name: 'Fijn  stof PM10' }),
        ]);

        expect(() => findStreamMeasurements(twice, 'Fijn stof PM10')).toThrow(
            'Meer dan één meetreeks heet "Fijn stof PM10"',
        );
    });

    it('should refuse a name that two Datastreams share', () => {
        expect(() => findStreamMeasurements(measurements, 'NO2')).toThrow(
            'Meer dan één meetreeks heet "NO2": `stream` kan er geen kiezen.',
        );
    });

    it('should give nothing for an unknown name', () => {
        expect(findStreamMeasurements(measurements, 'SO2')).toEqual([]);
    });

    it('should give all Datastreams without a name, up to the series a chart can show', () => {
        expect(findStreamMeasurements(measurements, '')).toHaveLength(3);
        const many = findMeasurements(Array.from({ length: 7 }, (_, index) => datastream({ name: `Reeks ${index}` })));
        expect(() => findStreamMeasurements(many, '')).toThrow('De bron heeft 7 meetreeksen');
    });
});

describe('jest - widgets - readSensorThings', () => {
    it('should refuse to draw Datastreams with different units together, but draw each one alone', () => {
        const twoUnits = findMeasurements([datastream(), datastream({ unitOfMeasurement: { symbol: 'V/m' } })]);

        expect(() => readSensorThings(twoUnits, [[], []])).toThrow('kies er één per grafiek met `stream`');
        expect(readSensorThings([twoUnits[1]], [[]]).meta.y.unit).toBe('V/m');
    });

    it('should draw the sample as a series of its Thing, with unit, title and source', () => {
        const model = readSensorThings(findMeasurements(thing), [[magneticFieldPage]]);

        expect(model.series.map((series) => series.name)).toEqual(['Meetpunt Beringen']);
        expect(model.meta).toMatchObject({
            sources: [
                {
                    metadataId: '1fe4dff9-87b4-5646-b29a-a026025f520e',
                    dataHref: 'https://example.org/FROST-Server/v1.1/Datastreams(1)',
                },
            ],
            isOpenData: false,
            x: { type: 'time' },
            y: { type: 'number', title: 'Magnetische fluxdichtheid', unit: 'µT' },
        });
        expect(model.meta.y.unitInfo).toContain('microtesla');
    });

    it('should keep the owner and license of a source', () => {
        const source = {
            title: 'Maatwerkgebieden stikstofdecreet',
            owner: 'Agentschap voor Natuur en Bos',
            license: { title: 'Modellicentie gratis hergebruik' },
        };

        const model = readSensorThings([datastream({ properties: { source } })], [[magneticFieldPage]]);

        expect(model.meta.sources).toEqual([{ ...source, dataHref: `${FROST}/Datastreams(1)` }]);
    });

    it('should link a source to its data: its Datastream, or the Thing they share', () => {
        const thing = { name: 'Meetpunt Beringen', '@iot.selfLink': `${FROST}/Things(1)` };
        const elf = { title: 'ELF-meetnet' };
        const measurements = [
            datastream({ Thing: thing, properties: { source: elf } }),
            datastream({ Thing: thing, '@iot.selfLink': `${FROST}/Datastreams(2)`, properties: { source: elf } }),
            datastream({ '@iot.selfLink': `${FROST}/Datastreams(3)`, properties: { source: { title: 'Eigen' } } }),
        ];

        const sources = readSensorThings(measurements, [[page([])], [page([])], [page([])]]).meta.sources;

        expect(sources.map((source) => source.dataHref)).toEqual([`${FROST}/Things(1)`, `${FROST}/Datastreams(3)`]);
    });

    it('should name the server as source when the Datastream names none', () => {
        const model = readSensorThings([datastream({ properties: {} })], [[magneticFieldPage]]);

        expect(model.meta.sources).toEqual([{ title: 'frost.example', dataHref: `${FROST}/Datastreams(1)` }]);
    });

    it('should keep a data link the platform gives itself', () => {
        const source = { title: 'Eigen', dataHref: 'https://example.org/download' };

        const model = readSensorThings([datastream({ properties: { source } })], [[magneticFieldPage]]);

        expect(model.meta.sources[0].dataHref).toBe('https://example.org/download');
    });

    it('should place an observation over a period, like a yearly average, at the start of that period', () => {
        const yearly = page([['2024-01-01T00:00:00Z/2025-01-01T00:00:00Z', 12.5]]);

        const [series] = readSensorThings([datastream()], [[yearly]]).series;

        expect(Array.from(series.x as Float64Array)).toEqual([Date.parse('2024-01-01T00:00:00Z')]);
    });

    it('should name every source once, also when several Datastreams share one', () => {
        const nitrogen = {
            title: 'Maatwerkgebieden stikstofdecreet',
            metadataId: '449f14d5-c179-58ae-95be-15fc48fdd414',
        };
        const measurements = [
            datastream({ properties: { source: nitrogen } }),
            datastream({ properties: { source: { title: 'Departement Omgeving' } } }),
            datastream({ properties: { source: nitrogen } }),
        ];
        const pages = measurements.map(() => [magneticFieldPage]);

        expect(readSensorThings(measurements, pages).meta.sources.map((source) => source.title)).toEqual([
            'Maatwerkgebieden stikstofdecreet',
            'Departement Omgeving',
        ]);
    });

    it('should name each series after its Datastream when the Thing has more than one', () => {
        const thingName = { Thing: { name: 'Meetpunt Beringen' } };
        const model = readSensorThings(
            [datastream({ ...thingName, name: 'Sensor A' }), datastream({ ...thingName, name: 'Sensor B' })],
            [[page([])], [page([])]],
        );

        expect(model.series.map((series) => series.name)).toEqual(['Sensor A', 'Sensor B']);
    });

    it('should break the line where the sample is silent for longer than gapThreshold', () => {
        const [series] = readSensorThings(findMeasurements(thing), [[magneticFieldPage]]).series;

        expect(Array.from(series.y).filter(Number.isNaN)).toHaveLength(3);
        expect(series.x).toHaveLength(1380 + 3);
    });

    it('should put the gap at the moment the next measurement was due', () => {
        const [series] = readSensorThings(
            [datastream()],
            [
                [
                    page([
                        ['2025-12-01T10:00:00Z', 0.4],
                        ['2025-12-01T10:20:00Z', 0.5],
                    ]),
                ],
            ],
        ).series;

        expect(Array.from(series.x as Float64Array)).toEqual([
            Date.parse('2025-12-01T10:00:00Z'),
            Date.parse('2025-12-01T10:05:00Z'),
            Date.parse('2025-12-01T10:20:00Z'),
        ]);
        expect(Array.from(series.y)).toEqual([0.4, NaN, 0.5]);
    });

    it('should read all pages, and a missing result as a gap', () => {
        const [series] = readSensorThings(
            [datastream()],
            [[page([['2025-12-01T10:00:00Z', 0.4]]), page([['2025-12-01T10:01:00Z', null]])]],
        ).series;

        expect(Array.from(series.y)).toEqual([0.4, NaN]);
    });

    it('should prefer the explanation of the unit on the ObservedProperty', () => {
        const model = readSensorThings(
            [
                datastream({
                    properties: { source: { title: 'Departement Omgeving' }, unitDefinition: 'Van de Datastream' },
                    ObservedProperty: { name: 'Magnetisch veld', properties: { unitDefinition: 'Van de grootheid' } },
                }),
            ],
            [[page([])]],
        );

        expect(model.meta.y.unitInfo).toBe('Van de grootheid');
    });

    it('should take the last update from the latest end of phenomenonTime, also outside the period', () => {
        const model = readSensorThings(
            [
                datastream({ phenomenonTime: '2025-11-30T23:00:00Z/2025-12-07T11:36:00Z' }),
                datastream({ phenomenonTime: '2025-12-01T10:00:00Z/2025-12-07T00:41:00Z' }),
            ],
            [[page([])], [page([])]],
        );

        expect(model.meta.lastUpdated).toBe(Date.parse('2025-12-07T11:36:00Z'));
    });

    it('should have no last update when the Datastreams have no phenomenonTime', () => {
        const model = readSensorThings([datastream({ phenomenonTime: null })], [[page([])]]);

        expect(model.meta.lastUpdated).toBeUndefined();
    });

    it('should refuse an answer that is not a dataArray', () => {
        expect(() => readSensorThings([datastream()], [[{ value: [{ result: 1 }] }]])).toThrow('dataArray');
    });
});

describe('jest - widgets - buildSensorThingsUrl', () => {
    const range = { from: new Date(Date.UTC(2025, 10, 30, 23)), to: new Date(Date.UTC(2025, 11, 1, 23)) };

    it('should ask the observations of the period as a dataArray, in time order', () => {
        const url = new URL(buildSensorThingsUrl(`${FROST}/Datastreams(1)/Observations`, range));

        expect(url.searchParams.get('$filter')).toBe(
            'phenomenonTime ge 2025-11-30T23:00:00.000Z and phenomenonTime lt 2025-12-01T23:00:00.000Z',
        );
        expect(url.searchParams.get('$resultFormat')).toBe('dataArray');
        expect(url.searchParams.get('$orderby')).toBe('phenomenonTime asc');
        expect(url.search).not.toContain('+');
    });
});

describe('jest - widgets - findNextSensorThingsPage', () => {
    it('should follow @iot.nextLink until there is none', () => {
        expect(findNextSensorThingsPage({ value: [], '@iot.nextLink': `${FROST}/next` })).toBe(`${FROST}/next`);
        expect(findNextSensorThingsPage({ value: [] })).toBeNull();
    });
});

describe('jest - widgets - parseDuration', () => {
    it('should read an ISO 8601 duration in milliseconds, and never a gap without one', () => {
        expect(parseDuration('PT5M')).toBe(5 * 60 * 1000);
        expect(parseDuration('PT1H30S')).toBe((60 * 60 + 30) * 1000);
        expect(parseDuration(null)).toBe(Infinity);
        expect(parseDuration('P')).toBe(Infinity);
    });
});
