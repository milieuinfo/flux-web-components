import type { ChartModel, ChartSeries, ChartSource } from '../models/chart.model';
import type { Period } from '../models/period.model';
import {
    findMeasurements,
    readObservationRows,
    readSensorThings,
    type SensorThingsDatastream,
} from '../source/sensorthings';
import beringenObservations from './data/sample-data/beringen-sens-269-2025-12-01-observations.json';
import beringenThings from './data/sample-data/beringen-sens-269-metadata.json';

// Echte records uit de metadatacatalogus van Omgeving (https://metadata.omgeving.vlaanderen.be). De stories geven
// alleen de sleutel, net als de data: titel, eigenaar en licentie leest de grafiek uit de record. De cijfers in de
// stories zijn verzonnen; de bronnen niet.

/** VLOPS kaarten - NH3 - NH3 concentratie: concentratie in de lucht, in µg/m³. Open data. */
export const VLOPS_NH3_SOURCE: ChartSource = { metadataId: '2bee1b5e-c3c4-59bb-8d9a-742d3002d34e' };

/** Ventilus - Magnetische veld hoogspanningslijnen: magnetisch veld, in µT. Beperkte toegang (INSPIRE artikel
 *  13(1)(e)): geen licentie, geen open data. */
export const VENTILUS_SOURCE: ChartSource = { metadataId: '1fe4dff9-87b4-5646-b29a-a026025f520e' };

/** Maatwerkgebieden stikstofdecreet: een kaartlaag, geen meetreeks; in de stories als tweede bron. Open data. */
export const STIKSTOF_SOURCE: ChartSource = { metadataId: '449f14d5-c179-58ae-95be-15fc48fdd414' };

// Voorbeelddata voor de stories van het panel en zijn onderdelen. Een onderdeel leest de data van de grafiek in zijn
// panel; in zijn eigen story geeft `withPanelState` die data, zonder het panel te tonen.

const years = Float64Array.from([2018, 2019, 2020, 2021, 2022, 2023, 2024]);

const buildSeries = (name: string, y: number[]): ChartSeries => ({ name, x: years, y: Float64Array.from(y) });

const buildModel = (series: ChartSeries[]): ChartModel => ({
    meta: {
        sources: [VLOPS_NH3_SOURCE],
        isOpenData: true,
        x: { type: 'number', title: 'Jaar' },
        y: { type: 'number', title: 'Concentratie', unit: 'µg/m³' },
    },
    series,
});

export const twoSeriesModel = buildModel([
    buildSeries('Meetpunt Gent', [12.5, 13.1, 12.8, 11.9, 11.2, 10.8, 10.1]),
    buildSeries('Meetpunt Antwerpen', [15.2, 14.7, 14.9, 13.8, 13.1, 12.6, 12.2]),
]);

/** Met uitleg bij de eenheid: die staat naast de as, achter de info-knop. */
export const unitInfoModel: ChartModel = {
    ...twoSeriesModel,
    meta: {
        ...twoSeriesModel.meta,
        y: { ...twoSeriesModel.meta.y, unitInfo: 'microgram per kubieke meter lucht, gemiddeld over het jaar' },
    },
};

/** Twee bronnen uit de catalogus: onder de grafiek beide titels met hun eigenaar, in "Over deze data" per bron de
 *  link, sleutel en licentie. */
export const catalogueSourceModel: ChartModel = {
    ...twoSeriesModel,
    meta: { ...twoSeriesModel.meta, sources: [VLOPS_NH3_SOURCE, STIKSTOF_SOURCE] },
};

/** Sensor SENS-269 in Beringen op 1 december 2025, gelezen zoals `vl-datavis` een SensorThings-bron leest: echte
 *  metingen, met een onderbreking. */
export const beringenModel: ChartModel = (() => {
    // Zoals `Things(1)/Datastreams` ze geeft: elke Datastream met haar Thing.
    const [thing] = beringenThings.value;
    const datastreams = thing.Datastreams.map((datastream) => ({ ...datastream, Thing: { name: thing.name } }));
    const measurements = findMeasurements(datastreams as SensorThingsDatastream[]);
    const rows = measurements.map((datastream) =>
        readObservationRows([
            {
                value: beringenObservations.value.filter(
                    (group) => group['Datastream@iot.navigationLink'] === datastream['@iot.selfLink'],
                ),
            },
        ]),
    );
    return readSensorThings(measurements, rows);
})();

/** De dag van de voorbeelddata van Beringen. */
export const beringenPeriod: Period = { duration: '24h', end: new Date(2025, 11, 1) };
