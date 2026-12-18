import type { ChartModel } from '../../models/chart.model';
import type { SourceState } from '../../vl-datavis.context';
import { fillHeading, readHeadingField } from './panel-heading';

const source = {
    dataState: { status: 'loading' },
    chosenSeries: new Map(),
    period: { duration: '24h', end: new Date('2025-12-01T00:00:00') },
    name: 'Meetpunt Kruibeke',
    measuringPoint: {
        name: 'Meetpunt Kruibeke',
        description: 'Verzonnen meetpunt voor de demo.',
        location: 'Kruibeke',
        properties: { lijn: '380 kV', adres: { gemeente: 'Kruibeke' }, sensoren: ['A', 'B'], hoogte: 12 },
    },
} as SourceState;
const model = { meta: { y: { title: 'Magnetische fluxdichtheid', unit: 'µT' } } } as unknown as ChartModel;
const fill = (template: string, from = source) =>
    fillHeading(template, (field) => readHeadingField(field, from, model));

describe('jest - widgets - fillHeading', () => {
    it('should fill own words with the fields of the measuring point', () => {
        expect(fill('ELF in {location}').text).toBe('ELF in Kruibeke');
        expect(fill('{name}: {description}').text).toBe('Meetpunt Kruibeke: Verzonnen meetpunt voor de demo.');
    });

    it('should fill the quantity, the unit and the period from the data', () => {
        expect(fill('{observed-property} ({unit})').text).toBe('Magnetische fluxdichtheid (µT)');
        expect(fill('{period}').text).toBe('1 dec 2025');
    });

    it('should read a text or a number from the properties, also deeper, but not a list', () => {
        expect(fill('Lijn van {properties.lijn}, {properties.hoogte} m').text).toBe('Lijn van 380 kV, 12 m');
        expect(fill('{properties.adres.gemeente}').text).toBe('Kruibeke');
        expect(fill('{properties.sensoren}').text).toBe('');
    });

    it('should leave out an empty field with its loose separator', () => {
        const withoutLocation = { ...source, measuringPoint: { name: 'Meetpunt Kruibeke' } } as SourceState;
        expect(fill('{location}, {period}', withoutLocation).text).toBe('1 dec 2025');
        expect(fill('{name} — {location}', withoutLocation).text).toBe('Meetpunt Kruibeke');
        expect(fill('{name}, {location}, {period}', withoutLocation).text).toBe('Meetpunt Kruibeke, 1 dec 2025');
    });

    it('should name an unknown field, and leave it out', () => {
        expect(fill('ELF in {gemeente}')).toEqual({ text: 'ELF in', unknownFields: ['gemeente'] });
    });

    it('should keep text without fields as it is', () => {
        expect(fill('Luchtkwaliteit in Gent')).toEqual({ text: 'Luchtkwaliteit in Gent', unknownFields: [] });
    });

    it('should know the name without details, e.g. from a source with more measuring points', () => {
        const onlyName = { ...source, measuringPoint: undefined } as SourceState;
        expect(fill('{name}', onlyName).text).toBe('Meetpunt Kruibeke');
        expect(fill('{location}', onlyName).text).toBe('');
    });
});
