import type { ChartModel } from '../models/chart.model';

/** Maximum aantal reeksen op één grafiek voor leesbare kleurscheiding. */
export const MAX_SERIES = 6;

/** Geeft validatieproblemen voor een `ChartModel` terug. */
export function validateChartModel(model: ChartModel): string[] {
    if (!model?.meta?.x || !model.meta.y || !Array.isArray(model.series)) {
        return ['Het model heeft niet de vorm { meta: { x, y }, series: [] }.'];
    }
    const problems: string[] = [];
    if (!model.meta.sources?.length || model.meta.sources.some((source) => !source.title && !source.metadataId)) {
        problems.push('De data heeft geen bron.');
    }
    if (model.series.length > MAX_SERIES) {
        problems.push(
            `Het model heeft ${model.series.length} reeksen; hoogstens ${MAX_SERIES} zijn leesbaar te kleuren.`,
        );
    }
    if (model.series.length > 0 && !model.meta.y.unit) {
        problems.push('De y-as heeft geen eenheid.');
    }

    for (const series of model.series) {
        if (series.x.some((value) => Number.isNaN(value))) {
            problems.push(`Reeks '${series.name}' heeft x-waarden die geen getal zijn.`);
        }
        if (series.x?.length !== series.y?.length) {
            problems.push(`Reeks '${series.name}': x en y zijn niet even lang.`);
        }
    }

    return problems;
}

/** Waarschuwt voor bronnen zonder `metadataId` in de metadatacatalogus. */
export function findSourceWarnings(model: ChartModel): string[] {
    return model.meta.sources
        .filter((source) => !source.metadataId)
        .map(
            (source) => `Bron '${source.title}' heeft geen metadataId: de lezer kan haar niet in de catalogus vinden.`,
        );
}
