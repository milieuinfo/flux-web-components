import type { ChartMeta, ChartSource } from '../models/chart.model';

/** GeoNetwork-metadatacatalogus van Omgeving voor records op basis van `metadataId`. */
export const METADATA_CATALOGUE = 'https://metadata.omgeving.vlaanderen.be';

const RECORD_PAGE = `${METADATA_CATALOGUE}/srv/dut/catalog.search#/metadata/`;

export function nameSource(source: ChartSource): string {
    return source.title || `Metadatarecord ${source.metadataId ?? ''}`.trim();
}

/** Geeft `source.href` of de cataloguspagina voor `source.metadataId`. */
export function findSourceHref(source: ChartSource): string | undefined {
    if (source.href) return source.href;
    return source.metadataId ? `${RECORD_PAGE}${encodeURIComponent(source.metadataId)}` : undefined;
}

export function isOpenData(meta: ChartMeta): boolean {
    const fromRecords = meta.sources.map((source) => source.isOpenData);
    if (fromRecords.includes(false)) return false;
    if (fromRecords.every((value) => value === true)) return true;
    return meta.isOpenData ?? false;
}
