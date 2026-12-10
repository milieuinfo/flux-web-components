import { buildMeasuringPointSearchUrl, readGeometry, readMeasuringPointPage } from './measuring-points';

const ROOT = 'https://frost.example/v1.1';

describe('jest - widgets - buildMeasuringPointSearchUrl', () => {
    it('should let the server search the names, without case, one page with the link of each Thing', () => {
        const url = new URL(buildMeasuringPointSearchUrl(`${ROOT}/`, 'Meerhout', 20));

        expect(url.pathname).toBe('/v1.1/Things');
        expect(url.searchParams.get('$filter')).toBe("substringof('meerhout',tolower(name))");
        expect(url.searchParams.get('$select')).toBe('@iot.selfLink,name,description');
        expect(url.searchParams.get('$expand')).toBe('Locations($select=location;$top=1)');
        expect(url.searchParams.get('$top')).toBe('20');
    });

    it('should double a quote in the term, as in an OData text', () => {
        const url = new URL(buildMeasuringPointSearchUrl(ROOT, "d'Ambilly", 20));

        expect(url.searchParams.get('$filter')).toBe("substringof('d''ambilly',tolower(name))");
    });

    it('should write spaces as %20, not +', () => {
        expect(buildMeasuringPointSearchUrl(ROOT, 'Groundwater Logger', 20)).not.toContain('+');
    });
});

describe('jest - widgets - readMeasuringPointPage', () => {
    it('should give each Thing as a measuring point, with its link as src', () => {
        const page = {
            value: [
                {
                    '@iot.selfLink': `${ROOT}/Things(1)`,
                    name: 'BGS Groundwater Logger GGA01',
                    description: 'Glasgow',
                    Locations: [{ location: { type: 'Point', coordinates: [-4.2, 55.84] } }],
                },
            ],
        };

        expect(readMeasuringPointPage(page)).toEqual({
            points: [
                {
                    src: `${ROOT}/Things(1)`,
                    format: 'sensorthings',
                    name: 'BGS Groundwater Logger GGA01',
                    description: 'Glasgow',
                    location: { type: 'Point', coordinates: [-4.2, 55.84] },
                },
            ],
            hasMore: false,
        });
    });

    it('should keep a Thing without Location, without a place', () => {
        const page = { value: [{ '@iot.selfLink': `${ROOT}/Things(2)`, name: 'Zonder plaats', Locations: [] }] };

        expect(readMeasuringPointPage(page).points[0].location).toBeNull();
    });

    it('should leave out a Thing without link, which vl-datavis cannot fetch', () => {
        expect(readMeasuringPointPage({ value: [{ name: 'Zonder link' }] }).points).toEqual([]);
    });

    it('should tell that there are more when the server gives a next page', () => {
        const page = { value: [], '@iot.nextLink': `${ROOT}/Things?$skip=20` };

        expect(readMeasuringPointPage(page)).toEqual({ points: [], hasMore: true });
    });

    it('should refuse an answer that is no list of Things', () => {
        expect(() => readMeasuringPointPage({ code: 400 })).toThrow('geen SensorThings-lijst');
    });
});

describe('jest - widgets - readGeometry', () => {
    it('should take the geometry out of a GeoJSON Feature, as iot.hamburg.de sends it', () => {
        const feature = { type: 'Feature', geometry: { type: 'Point', coordinates: [10.02, 53.56] } };

        expect(readGeometry(feature)).toEqual({ type: 'Point', coordinates: [10.02, 53.56] });
    });

    it('should give no place for another encoding or nothing', () => {
        expect(readGeometry('POINT (10 53)')).toBeNull();
        expect(readGeometry(undefined)).toBeNull();
        expect(readGeometry({ type: 'Feature', geometry: null })).toBeNull();
    });
});
