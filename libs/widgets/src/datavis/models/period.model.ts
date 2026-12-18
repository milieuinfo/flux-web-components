/** De keuzes voor de lengte van een periode */
export const PERIOD_DURATIONS = ['24h', '7d', '30d', '1y'] as const;
export type PeriodDuration = (typeof PERIOD_DURATIONS)[number];

/** Een periode: aantal volle dagen, tot en met de dag `end` (lokale tijd,
 *  00:00). */
export type Period = { duration: PeriodDuration; end: Date };

/** Van `from` (inbegrepen) tot `to` (niet inbegrepen), om de data van de periode op te vragen. */
export type PeriodRange = { from: Date; to: Date };
