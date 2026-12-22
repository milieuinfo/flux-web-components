import { ObservationCache } from './observation-cache';

const rows = (count: number) => ({ times: new Float64Array(count), results: new Float64Array(count) });

describe('jest - widgets - ObservationCache', () => {
    it('should give back what it keeps', () => {
        const cache = new ObservationCache(10);
        const august = rows(4);
        cache.set('augustus', august);

        expect(cache.get('augustus')).toBe(august);
        expect(cache.get('september')).toBeUndefined();
        expect(cache.points).toBe(4);
    });

    it('should drop the month asked longest ago when it is full', () => {
        const cache = new ObservationCache(10);
        cache.set('juli', rows(4));
        cache.set('augustus', rows(4));
        cache.get('juli');
        cache.set('september', rows(4));

        expect(cache.get('augustus')).toBeUndefined();
        expect(cache.get('juli')).toBeDefined();
        expect(cache.get('september')).toBeDefined();
        expect(cache.points).toBe(8);
    });

    it('should count a month that is kept again only once', () => {
        const cache = new ObservationCache(10);
        cache.set('augustus', rows(4));
        cache.set('augustus', rows(6));

        expect(cache.points).toBe(6);
    });

    it('should not keep a month that is larger than the whole cache, and keep the rest', () => {
        const cache = new ObservationCache(10);
        cache.set('juli', rows(4));
        cache.set('heel-groot', rows(11));

        expect(cache.get('heel-groot')).toBeUndefined();
        expect(cache.get('juli')).toBeDefined();
    });
});
