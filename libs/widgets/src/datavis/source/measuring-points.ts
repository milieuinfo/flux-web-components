// Meetpunten zoeken in een bron, voor `vl-datavis-select-measuring-point`. Elke bron levert dezelfde `MeasuringPoint`;
// `format` zegt hoe `vl-datavis` de data van het meetpunt leest.

/** GeoJSON-geometrie (RFC 7946) van een meetpunt. */
export type MeasuringPointGeometry = { type: string; coordinates?: unknown; geometries?: unknown };

export type MeasuringPoint = {
    src: string; // Bron-URL voor `vl-datavis`.
    format: 'sensorthings'; // Bronformaat voor `vl-datavis`.
    name: string;
    description?: string;
    location: MeasuringPointGeometry | null;
};

export type MeasuringPointSearch = { points: MeasuringPoint[]; hasMore: boolean };

/** Zoekbron voor meetpunten op naam (eigen API, SPARQL, LDES, enz.). */
export interface MeasuringPointCatalogue {
    search(term: string, options: { limit: number; signal: AbortSignal }): Promise<MeasuringPointSearch>;
}

/**
 * Bouwt de SensorThings-query-URL voor hoofdletterongevoelig zoeken op naam.
 * Gebruikt `substringof` + `tolower` (OGC 18-088) in plaats van OData 4 `contains` voor FROST-compatibiliteit,
 * verdubbelt enkele aanhalingstekens (`''`) en vraagt `@iot.selfLink` op als kant-en-klare `src`.
 * https://docs.ogc.org/is/18-088/18-088.html#_built_in_query_functions
 */
export function buildMeasuringPointSearchUrl(serviceRoot: string, term: string, limit: number): string {
    const url = new URL(`${serviceRoot.replace(/\/+$/, '')}/Things`, document.baseURI);
    const text = term.trim().toLowerCase().replace(/'/g, "''");
    url.searchParams.set('$select', '@iot.selfLink,name,description');
    url.searchParams.set('$expand', 'Locations($select=location;$top=1)');
    url.searchParams.set('$filter', `substringof('${text}',tolower(name))`);
    url.searchParams.set('$orderby', 'name');
    url.searchParams.set('$top', String(limit));
    url.search = url.searchParams.toString().replace(/\+/g, '%20');
    return url.toString();
}

type ThingsPage = {
    value?: {
        '@iot.selfLink'?: string;
        name?: string;
        description?: string;
        Locations?: { location?: unknown }[];
    }[];
    '@iot.nextLink'?: string;
};

// Parsed een SensorThings `Things`-pagina; slaat items zonder
// `@iot.selfLink` over.
export function readMeasuringPointPage(page: unknown): MeasuringPointSearch {
    const answer = page as ThingsPage | null;
    if (!Array.isArray(answer?.value))
        throw new Error('Het antwoord van de bron is geen SensorThings-lijst met Things.');
    const points = answer.value.flatMap((thing): MeasuringPoint[] => {
        const src = thing['@iot.selfLink'];
        if (!src) return [];
        return [
            {
                src,
                format: 'sensorthings',
                name: thing.name ?? src,
                ...(thing.description ? { description: thing.description } : {}),
                location: readGeometry(thing.Locations?.[0]?.location),
            },
        ];
    });
    return { points, hasMore: Boolean(answer['@iot.nextLink']) };
}

/** Haalt de geometrie uit een GeoJSON-geometrie of -Feature (OGC 18-088) */
export function readGeometry(location: unknown): MeasuringPointGeometry | null {
    const geoJson = location as { type?: unknown; geometry?: unknown } | null | undefined;
    if (geoJson?.type === 'Feature') return readGeometry(geoJson.geometry);
    return typeof geoJson?.type === 'string' ? (geoJson as MeasuringPointGeometry) : null;
}

/** Maakt een `MeasuringPointCatalogue` voor een SensorThings-service root. */
export function createSensorThingsCatalogue(serviceRoot: string): MeasuringPointCatalogue {
    return {
        async search(term, { limit, signal }) {
            const response = await fetch(buildMeasuringPointSearchUrl(serviceRoot, term, limit), { signal });
            if (!response.ok) throw new Error(`De bron antwoordde met status ${response.status}.`);
            return readMeasuringPointPage(await response.json());
        },
    };
}
