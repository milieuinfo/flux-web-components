import observations from '../stories/data/sample-data/beringen-sens-269-2025-12-01-observations.json';
import things from '../stories/data/sample-data/beringen-sens-269-metadata.json';
import {
    buildDatastreamsUrl,
    buildFirstObservationUrl,
    buildLastObservationUrl,
    buildSensorThingsUrl,
    findFirstMeasurement,
    findMeasurements,
    findMeasuringPointDetails,
    findNextSensorThingsPage,
    findObservedPropertyNames,
    findShownDatastreams,
    findStreamMeasurements,
    findThingName,
    isServiceRoot,
    findObservationsUrl,
    parseDuration,
    readDatastreamsPage,
    readFirstObservationTime,
    readLastObservationTime,
    joinObservationRows,
    readObservationRows,
    withoutDataArray,
    readSensorThings,
    type SensorThingsDatastream,
} from './sensorthings';
import { toSeriesChoice } from '../utils/series';

const bySeries = (series: string) => toSeriesChoice(series, '');
const byObservedProperty = (name: string) => toSeriesChoice('', name);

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

describe('jest - widgets - findMeasuringPointDetails', () => {
    const thing = {
        name: 'Meetpunt Kruibeke',
        description: 'Verzonnen meetpunt',
        properties: { lijn: '380 kV' },
        Locations: [{ name: 'Kruibeke' }],
    };

    it('should give the name, description, place and properties of the one Thing', () => {
        expect(findMeasuringPointDetails([datastream({ Thing: thing }), datastream({ Thing: thing })])).toEqual({
            name: 'Meetpunt Kruibeke',
            description: 'Verzonnen meetpunt',
            location: 'Kruibeke',
            properties: { lijn: '380 kV' },
        });
    });

    it('should give nothing for Datastreams of more Things', () => {
        const other = { ...thing, name: 'Meetpunt Temse' };
        expect(findMeasuringPointDetails([datastream({ Thing: thing }), datastream({ Thing: other })])).toBeUndefined();
    });

    it('should leave out what the Thing does not have', () => {
        expect(findMeasuringPointDetails([datastream({ Thing: { name: 'Logger' } })])).toEqual({
            name: 'Logger',
            description: undefined,
            location: undefined,
            properties: undefined,
        });
    });
});

describe('jest - widgets - isServiceRoot', () => {
    it('should know the service root by the version at its end, with or without slash', () => {
        expect(isServiceRoot(FROST)).toBe(true);
        expect(isServiceRoot(`${FROST}/`)).toBe(true);
        expect(isServiceRoot('https://sensorthings-wq.brgm-rec.fr/FROST-Server/v1.0')).toBe(true);
        expect(isServiceRoot('api/frost/v1.1')).toBe(true);
    });

    it('should not take a Thing or a Datastream for the service root', () => {
        expect(isServiceRoot(`${FROST}/Things(1)`)).toBe(false);
        expect(isServiceRoot(`${FROST}/Things('v1.1')`)).toBe(false);
        expect(isServiceRoot(`${FROST}/Datastreams(1)`)).toBe(false);
    });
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
        expect(url.searchParams.get('$expand')).toBe('Thing($expand=Locations($select=name;$top=1)),ObservedProperty');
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

describe('jest - widgets - first observation', () => {
    it('should ask the server for the oldest observation of a Datastream', () => {
        const url = new URL(buildFirstObservationUrl(datastream()));

        expect(url.pathname).toBe('/v1.1/Datastreams(1)/Observations');
        expect(Object.fromEntries(url.searchParams)).toEqual({
            $orderby: 'phenomenonTime asc',
            $top: '1',
            $select: 'phenomenonTime',
        });
    });

    it('should read the start of its phenomenonTime, or nothing', () => {
        expect(
            readFirstObservationTime({ value: [{ phenomenonTime: '2025-06-29T00:00:00Z/2025-06-30T00:00:00Z' }] }),
        ).toBe(Date.parse('2025-06-29T00:00:00Z'));
        expect(readFirstObservationTime({ value: [] })).toBeUndefined();
    });

    it('should fall back on the earliest start of the Datastreams', () => {
        const all = [
            datastream({ phenomenonTime: '2025-03-01T00:00:00Z/2026-03-01T00:00:00Z' }),
            datastream({ phenomenonTime: '2025-01-01T00:00:00Z/2026-03-01T00:00:00Z' }),
            datastream({}),
        ];
        expect(findFirstMeasurement(all)).toBe(Date.parse('2025-01-01T00:00:00Z'));
        expect(findFirstMeasurement([datastream({})])).toBeUndefined();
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

        expect(findShownDatastreams(all, [bySeries('PM10')]).map(({ name }) => name)).toEqual(['PM10']);
        expect(findShownDatastreams(all, [bySeries(''), bySeries('PM10')])).toEqual(all);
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

    it('should keep every type that can have numbers, whatever URI the server puts before the name', () => {
        const kept = [
            'http://www.opengis.net/def/observationType/OGC-OM/2.0/OM_CountObservation',
            // Zoals iot.hamburg.de: een eigen URI met het type erin.
            'http://defs.opengis.net/elda-common/ogc-def/resource?uri=http://www.opengis.net/def/ogc-om/OM_Measurement',
            'http://www.opengis.net/def/observationType/OGC-OM/2.0/OM_Observation',
            undefined,
        ];

        expect(findMeasurements(kept.map((observationType) => datastream({ observationType })))).toHaveLength(4);
    });

    it('should leave out categories, truths and objects', () => {
        const types = ['OM_CategoryObservation', 'OM_TruthObservation', 'OM_ComplexObservation', 'OM_Measurement'];

        const kept = findMeasurements(
            types.map((type) =>
                datastream({ observationType: `http://www.opengis.net/def/observationType/OGC-OM/2.0/${type}` }),
            ),
        );

        expect(kept.map((measurement) => measurement.observationType)).toEqual([
            'http://www.opengis.net/def/observationType/OGC-OM/2.0/OM_Measurement',
        ]);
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
        expect(findStreamMeasurements(measurements, bySeries('PM10')).map(({ name }) => name)).toEqual(['PM10']);
    });

    it('should find a name that an editor wrapped over more lines', () => {
        const wrapped = findMeasurements([datastream({ name: 'Fijn stof PM10' })]);

        expect(
            findStreamMeasurements(wrapped, bySeries('\n    Fijn stof\n    PM10\n')).map(({ name }) => name),
        ).toEqual(['Fijn stof PM10']);
    });

    it('should refuse names that only differ in whitespace, as one name', () => {
        const twice = findMeasurements([
            datastream({ name: 'Fijn stof PM10' }),
            datastream({ name: 'Fijn  stof PM10' }),
        ]);

        expect(() => findStreamMeasurements(twice, bySeries('Fijn stof PM10'))).toThrow(
            'Meer dan één meetreeks heet "Fijn stof PM10"',
        );
    });

    it('should refuse a name that two Datastreams share', () => {
        expect(() => findStreamMeasurements(measurements, bySeries('NO2'))).toThrow(
            'Meer dan één meetreeks heet "NO2": `series` kan er geen kiezen.',
        );
    });

    it('should give nothing for an unknown name', () => {
        expect(findStreamMeasurements(measurements, bySeries('SO2'))).toEqual([]);
    });

    it('should give all Datastreams without a name, up to the series a chart can show', () => {
        expect(findStreamMeasurements(measurements, bySeries(''))).toHaveLength(3);
        const many = findMeasurements(Array.from({ length: 7 }, (_, index) => datastream({ name: `Reeks ${index}` })));
        expect(() => findStreamMeasurements(many, bySeries(''))).toThrow('De bron heeft 7 meetreeksen');
    });
});

describe('jest - widgets - findStreamMeasurements with observed-property', () => {
    // Zoals bij ELF: de naam van een Datastream noemt de sensor, de ObservedProperty enkel de grootheid.
    const flux = { name: 'Magnetische fluxdichtheid' };
    const measurements = findMeasurements([
        datastream({ name: 'Magnetische fluxdichtheid — SENS-269', ObservedProperty: flux }),
        datastream({ name: 'Magnetische fluxdichtheid — SENS-270', ObservedProperty: flux }),
        datastream({
            name: 'Elektrische veldsterkte — SENS-269',
            ObservedProperty: { name: 'Elektrische veldsterkte' },
        }),
    ]);

    it('should give every Datastream of that quantity, whatever its sensor', () => {
        expect(
            findStreamMeasurements(measurements, byObservedProperty('Magnetische fluxdichtheid')).map(
                ({ name }) => name,
            ),
        ).toEqual(['Magnetische fluxdichtheid — SENS-269', 'Magnetische fluxdichtheid — SENS-270']);
    });

    it('should find a quantity that an editor wrapped over more lines', () => {
        expect(
            findStreamMeasurements(measurements, byObservedProperty('\n  Elektrische\n  veldsterkte\n')),
        ).toHaveLength(1);
    });

    it('should give nothing for a quantity the source does not measure', () => {
        expect(findStreamMeasurements(measurements, byObservedProperty('NO2'))).toEqual([]);
    });

    it('should refuse more Datastreams of one quantity than a chart can show', () => {
        const many = findMeasurements(
            Array.from({ length: 7 }, (_, index) => datastream({ name: `Sensor ${index}`, ObservedProperty: flux })),
        );
        expect(() => findStreamMeasurements(many, byObservedProperty('Magnetische fluxdichtheid'))).toThrow(
            'De bron heeft 7 meetreeksen van "Magnetische fluxdichtheid"',
        );
    });

    it('should let stream go first when a chart has both', () => {
        expect(toSeriesChoice('Elektrische veldsterkte — SENS-269', 'Magnetische fluxdichtheid')).toEqual({
            by: 'series',
            name: 'Elektrische veldsterkte — SENS-269',
        });
    });

    it('should list every quantity once, for the error that says what there is', () => {
        expect(findObservedPropertyNames(measurements)).toEqual([
            'Magnetische fluxdichtheid',
            'Elektrische veldsterkte',
        ]);
    });

    it('should keep the Datastreams of a chosen quantity for the charts', () => {
        expect(
            findShownDatastreams(measurements, [byObservedProperty('Elektrische veldsterkte')]).map(({ name }) => name),
        ).toEqual(['Elektrische veldsterkte — SENS-269']);
    });
});

/** Zoals de root: eerst de rijen per vraag, dan het model. */
const readPages = (measurements: SensorThingsDatastream[], pages: unknown[][]) =>
    readSensorThings(measurements, pages.map(readObservationRows));

describe('jest - widgets - readSensorThings', () => {
    it('should refuse to draw Datastreams with different units together, but draw each one alone', () => {
        const twoUnits = findMeasurements([datastream(), datastream({ unitOfMeasurement: { symbol: 'V/m' } })]);

        expect(() => readPages(twoUnits, [[], []])).toThrow('kies per grafiek één grootheid met `observed-property`');
        expect(readPages([twoUnits[1]], [[]]).meta.y.unit).toBe('V/m');
    });

    it('should draw the sample as a series of its Thing, with unit, title and source', () => {
        const model = readPages(findMeasurements(thing), [[magneticFieldPage]]);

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

        const model = readPages([datastream({ properties: { source } })], [[magneticFieldPage]]);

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

        const sources = readPages(measurements, [[page([])], [page([])], [page([])]]).meta.sources;

        expect(sources.map((source) => source.dataHref)).toEqual([`${FROST}/Things(1)`, `${FROST}/Datastreams(3)`]);
    });

    it('should name the server as source when the Datastream names none', () => {
        const model = readPages([datastream({ properties: {} })], [[magneticFieldPage]]);

        expect(model.meta.sources).toEqual([{ title: 'frost.example', dataHref: `${FROST}/Datastreams(1)` }]);
    });

    it('should keep a data link the platform gives itself', () => {
        const source = { title: 'Eigen', dataHref: 'https://example.org/download' };

        const model = readPages([datastream({ properties: { source } })], [[magneticFieldPage]]);

        expect(model.meta.sources[0].dataHref).toBe('https://example.org/download');
    });

    it('should place an observation over a period, like a yearly average, at the start of that period', () => {
        const yearly = page([['2024-01-01T00:00:00Z/2025-01-01T00:00:00Z', 12.5]]);

        const [series] = readPages([datastream()], [[yearly]]).series;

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

        expect(readPages(measurements, pages).meta.sources.map((source) => source.title)).toEqual([
            'Maatwerkgebieden stikstofdecreet',
            'Departement Omgeving',
        ]);
    });

    it('should name each series after its Datastream when the Thing has more than one', () => {
        const thingName = { Thing: { name: 'Meetpunt Beringen' } };
        const model = readPages(
            [datastream({ ...thingName, name: 'Sensor A' }), datastream({ ...thingName, name: 'Sensor B' })],
            [[page([])], [page([])]],
        );

        expect(model.series.map((series) => series.name)).toEqual(['Sensor A', 'Sensor B']);
    });

    it('should break the line where the sample is silent for longer than gapThreshold', () => {
        const [series] = readPages(findMeasurements(thing), [[magneticFieldPage]]).series;

        expect(Array.from(series.y).filter(Number.isNaN)).toHaveLength(3);
        expect(series.x).toHaveLength(1380 + 3);
    });

    it('should break the line on a month boundary too, after joining the months', () => {
        const july = readObservationRows([page([['2026-07-31T23:58:00Z', 0.3]])]);
        const august = readObservationRows([page([['2026-08-01T00:10:00Z', 0.4]])]);
        const [series] = readSensorThings([datastream()], [joinObservationRows([july, august])]).series;

        expect(Array.from(series.y)).toEqual([0.3, NaN, 0.4]);
        expect(series.x[1]).toBe(Date.parse('2026-08-01T00:03:00Z'));
    });

    it('should put the gap at the moment the next measurement was due', () => {
        const [series] = readPages(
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
        const [series] = readPages(
            [datastream()],
            [[page([['2025-12-01T10:00:00Z', 0.4]]), page([['2025-12-01T10:01:00Z', null]])]],
        ).series;

        expect(Array.from(series.y)).toEqual([0.4, NaN]);
    });

    it('should prefer the explanation of the unit on the ObservedProperty', () => {
        const model = readPages(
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
        const model = readPages(
            [
                datastream({ phenomenonTime: '2025-11-30T23:00:00Z/2025-12-07T11:36:00Z' }),
                datastream({ phenomenonTime: '2025-12-01T10:00:00Z/2025-12-07T00:41:00Z' }),
            ],
            [[page([])], [page([])]],
        );

        expect(model.meta.lastUpdated).toBe(Date.parse('2025-12-07T11:36:00Z'));
    });

    it('should have no last update when the Datastreams have no phenomenonTime', () => {
        const model = readPages([datastream({ phenomenonTime: null })], [[page([])]]);

        expect(model.meta.lastUpdated).toBeUndefined();
    });

    it('should read plain observations from a server without dataArray', () => {
        const plain = {
            value: [
                { phenomenonTime: '2025-12-01T00:00:00Z', result: 0.4 },
                { phenomenonTime: '2025-12-01T00:01:00Z', result: 'fout' },
            ],
        };

        const rows = readObservationRows([plain]);

        expect(Array.from(rows.times)).toEqual([Date.UTC(2025, 11, 1), Date.UTC(2025, 11, 1, 0, 1)]);
        expect(Array.from(rows.results)).toEqual([0.4, NaN]);
    });

    it('should read an empty month in either form', () => {
        expect(readObservationRows([{ value: [] }]).times).toHaveLength(0);
    });

    it('should refuse an answer that is no list of observations', () => {
        expect(() => readObservationRows([{ error: 'Bad Request' }])).toThrow('geen SensorThings-lijst');
    });
});

describe('jest - widgets - withoutDataArray', () => {
    it('should ask the same observations without $resultFormat, for a server without the extension', () => {
        const range = { from: new Date(Date.UTC(2025, 11, 1)), to: new Date(Date.UTC(2025, 11, 2)) };
        const url = buildSensorThingsUrl(`${FROST}/Datastreams(1)/Observations`, range);

        const plain = new URL(withoutDataArray(url));

        expect(plain.searchParams.has('$resultFormat')).toBe(false);
        expect(plain.searchParams.get('$filter')).toBe(new URL(url).searchParams.get('$filter'));
        expect(withoutDataArray(url)).not.toContain('+');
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
        expect(url.searchParams.get('$select')).toBe('phenomenonTime,result');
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
