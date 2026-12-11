/** De keuzes voor de lengte van een periode, zoals in de PoC van de ELF-sensoren. De waarde is ook de waarde van
 *  het attribuut `period` op `vl-datavis`. */
export const PERIOD_DURATIONS = ['24h', '7d', '30d', '1y'] as const;
export type PeriodDuration = (typeof PERIOD_DURATIONS)[number];

/** Een periode: zoveel volle dagen, tot en met de dag `end` (lokale tijd, 00:00). "24 uur" is één kalenderdag,
 *  van middernacht tot middernacht: zo vergelijk je dag met dag, en stap je met vorige en volgende per dag. */
export type Period = { duration: PeriodDuration; end: Date };

/** Van `from` (inbegrepen) tot `to` (niet inbegrepen), om de data van de periode op te vragen. */
export type PeriodRange = { from: Date; to: Date };
