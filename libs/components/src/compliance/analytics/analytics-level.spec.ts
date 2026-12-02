import { analyticsLevelsUpTo, isAnalyticsLevel, lowestAnalyticsLevel, parseAnalyticsLevel } from './analytics-level';

describe('jest - components - analytics - analytics level', () => {
    it('should recognize the analytics levels', () => {
        expect(isAnalyticsLevel('none')).toBe(true);
        expect(isAnalyticsLevel('minimal')).toBe(true);
        expect(isAnalyticsLevel('detailed')).toBe(true);
        expect(isAnalyticsLevel('full')).toBe(false);
        expect(isAnalyticsLevel(undefined)).toBe(false);
    });

    it('should parse a valid analytics level and ignore other values', () => {
        expect(parseAnalyticsLevel('minimal')).toBe('minimal');
        expect(parseAnalyticsLevel('Minimal')).toBeUndefined();
        expect(parseAnalyticsLevel(null)).toBeUndefined();
        expect(parseAnalyticsLevel(true)).toBeUndefined();
    });

    it('should return the lowest analytics level', () => {
        expect(lowestAnalyticsLevel('detailed', 'minimal')).toBe('minimal');
        expect(lowestAnalyticsLevel('minimal', 'detailed')).toBe('minimal');
        expect(lowestAnalyticsLevel('detailed', 'none')).toBe('none');
        expect(lowestAnalyticsLevel('detailed', 'detailed')).toBe('detailed');
    });

    it('should return the analytics levels up to the highest level', () => {
        expect(analyticsLevelsUpTo('none')).toEqual(['none']);
        expect(analyticsLevelsUpTo('minimal')).toEqual(['none', 'minimal']);
        expect(analyticsLevelsUpTo('detailed')).toEqual(['none', 'minimal', 'detailed']);
    });
});
