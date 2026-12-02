/**
 * Hoeveel er over het gebruik van een toepassing gemeten mag worden:
 * - `none`: geen statistieken
 * - `minimal`: anonieme statistieken, zonder cookies
 * - `detailed`: uitgebreide statistieken, met cookies
 */
export type AnalyticsLevel = 'none' | 'minimal' | 'detailed';

// van laag naar hoog
export const ANALYTICS_LEVELS: readonly AnalyticsLevel[] = ['none', 'minimal', 'detailed'];

export const isAnalyticsLevel = (value: unknown): value is AnalyticsLevel =>
    ANALYTICS_LEVELS.includes(value as AnalyticsLevel);

export const parseAnalyticsLevel = (value: unknown): AnalyticsLevel | undefined =>
    isAnalyticsLevel(value) ? value : undefined;

export const lowestAnalyticsLevel = (...levels: AnalyticsLevel[]): AnalyticsLevel =>
    ANALYTICS_LEVELS[Math.min(...levels.map((level) => ANALYTICS_LEVELS.indexOf(level)))];

export const analyticsLevelsUpTo = (highest: AnalyticsLevel): AnalyticsLevel[] =>
    ANALYTICS_LEVELS.slice(0, ANALYTICS_LEVELS.indexOf(highest) + 1);
