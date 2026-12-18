export const selectMeasuringPointDefaults = {
    src: '' as string,
    maxResults: 20 as number,
    placeholder: 'Kies een meetpunt' as string,
    searchPlaceholder: 'Zoek een meetpunt op naam' as string,
} as const;

export const MIN_SEARCH_LENGTH = 2;

export const SEARCH_HINTS = {
    tooShort: `Typ minstens ${MIN_SEARCH_LENGTH} letters`,
    searching: 'Zoeken…',
    none: 'Geen meetpunt gevonden',
    failed: 'De meetpunten konden niet opgehaald worden',
    more: (limit: number) => `Meer dan ${limit} meetpunten: typ verder`,
} as const;
