import { type ChartMeta, type ChartSource } from '../../models/chart.model';
import { findSourceHref, isOpenData, nameSource } from '../../utils/chart-sources';

export type AboutEntry = { term: string; description: string; href?: string; isSubtle?: boolean };

/** Tekst/paragraphs dat samen horen. */
export type AboutGroup = AboutEntry[];

const OPEN_DATA_DESCRIPTIONS = {
    one: 'De bron publiceert deze cijfers als Vlaamse Open Data.',
    many: 'Alle bronnen publiceren deze cijfers als Vlaamse Open Data.',
};
const DATA_DESCRIPTION = 'De cijfers bij de bron';

/** Bouwt groepen met metadata per bron en een slotgroep met eenheid en open-data-info. */
export function buildAboutGroups(meta: ChartMeta, openDataHref: string): AboutGroup[] {
    const isMany = meta.sources.length > 1;
    const groups = meta.sources.map((source, index) => describeSource(source, isMany ? `Bron ${index + 1}` : 'Bron'));
    const panelGroup: AboutGroup = [];
    if (meta.y.unit) panelGroup.push({ term: 'Eenheid', description: meta.y.unit });
    if (isOpenData(meta)) {
        const description = isMany ? OPEN_DATA_DESCRIPTIONS.many : OPEN_DATA_DESCRIPTIONS.one;
        panelGroup.push({ term: 'Open data', description, href: openDataHref });
    }
    return panelGroup.length > 0 ? [...groups, panelGroup] : groups;
}

function describeSource(source: ChartSource, term: string): AboutGroup {
    const group: AboutGroup = [{ term, description: nameSource(source), href: findSourceHref(source) }];
    if (source.owner) group.push({ term: 'Eigenaar', description: source.owner });
    if (source.license) group.push({ term: 'Licentie', description: source.license.title, href: source.license.href });
    if (source.metadataId) group.push({ term: 'Metadata-ID', description: source.metadataId, isSubtle: true });
    if (source.dataHref) group.push({ term: 'Data', description: DATA_DESCRIPTION, href: source.dataHref });
    return group;
}

export function hasAboutDetails(meta: ChartMeta): boolean {
    return meta.sources.some((source) => source.metadataId || source.license || source.dataHref);
}
