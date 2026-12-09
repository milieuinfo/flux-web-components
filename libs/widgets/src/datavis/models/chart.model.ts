// Het ChartModel is het contract tussen data en de benodigde data
// om de grafiek te tekenen. Elk grafiektype tekent vanuit dit model.

/** Eén as en bijhorende schaal van de grafiek */
export interface ChartAxis {
    type: 'number' | 'time' | 'category';
    title?: string;
    unit?: string;
    unitInfo?: string;
}

/** Eén bron van de data, zoals beschreven in de metadatacatalogus van Omgeving. Met een `metadataId` volstaat die
 *  sleutel: titel, eigenaar en licentie komen dan uit de record (zie metadata-catalogue.ts). */
export interface ChartSource {
    /** De sleutel (UUID) van de metadatarecord in de catalogus. */
    metadataId?: string;
    title?: string;
    href?: string;
    owner?: string;
    license?: { title: string; href?: string };
    dataHref?: string;
    isOpenData?: boolean;
}
// TODO: referentiedata
export interface ChartMeta {
    /** Minstens één; een grafiek kan data van meer dan één bron combineren. */
    sources: ChartSource[];
    isOpenData?: boolean;
    /** De laatste meting bij de bron, in milliseconden sinds 1970; ook als die buiten de getoonde periode valt. */
    lastUpdated?: number;
    x: ChartAxis;
    y: ChartAxis;
}

/** Eén volledige reeks (alle metingen van 1 object) getekend als één lijn. */
export interface ChartSeries {
    name: string;
    x: Float64Array | string[];
    y: Float64Array;
}

/** Het contract tussen data en grafiek en bevat alles
 *  wat een grafiektype nodig heeft om te kunnen tekenen. */
export interface ChartModel {
    meta: ChartMeta;
    series: ChartSeries[];
}

/** Wat de grafiek op elk moment kan tonen.
 *  Alleen 'data' en 'partial' hebben een model om te tekenen. */
// TODO: `partial` overbodig?
export type DataState =
    | { status: 'loading' }
    | { status: 'data'; model: ChartModel }
    | { status: 'partial'; model: ChartModel }
    | { status: 'empty' }
    | { status: 'error'; problems: string[] };
