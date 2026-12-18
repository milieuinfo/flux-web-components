export interface ChartAxis {
    type: 'number' | 'time' | 'category';
    title?: string; // naam van de eenheid.
    unit?: string; // symbool van de eenheid.
    unitInfo?: string;
}

/** Eén bron van de data, zoals beschreven in de metadatacatalogus van
 *  Departement Omgeving. Met een `metadataId` komen titel, eigenaar en
 *  licentie uit de metadata (zie metadata-catalogue.ts).
 *
 *  @bron metadata.omgeving.vlaanderen.be/
 *  */
export interface ChartSource {
    metadataId?: string; // De sleutel (UUID) van de metadatarecord in de catalogus.
    title?: string;
    href?: string;
    owner?: string;
    license?: { title: string; href?: string };
    dataHref?: string;
    isOpenData?: boolean;
}

export interface ChartMeta {
    sources: ChartSource[];
    isOpenData?: boolean;
    lastUpdated?: number;
    x: ChartAxis;
    y: ChartAxis;
}

export interface ChartSeries {
    name: string;
    x: Float64Array | string[];
    y: Float64Array;
}

/** Datamodel die elk grafiektype tekent */
export interface ChartModel {
    meta: ChartMeta;
    series: ChartSeries[];
}

export type DataState =
    | { status: 'idle' } // `vl-datavis` component zonder `src` is idle
    | { status: 'loading' }
    | { status: 'data'; model: ChartModel }
    | { status: 'empty' }
    | { status: 'error'; problems: string[]; canRetry?: boolean };
