import type { ChartModel } from '../../models/chart.model';
import { describePeriod } from '../../utils/period';
import type { SourceState } from '../../vl-datavis.context';

/** Standaard placeholders voor titels (naast `{properties.<pad>}`
 * uit de meetpunt-properties). */
export const HEADING_FIELDS = ['name', 'description', 'location', 'period', 'observed-property', 'unit'] as const;

const PROPERTIES_PREFIX = 'properties.';
const FIELD = /\{([^{}\s]+)\}/g;
const LOOSE_SEPARATORS = /^[\s,;:·|–—-]+|[\s,;:·|–—-]+$/g;

export type FilledHeading = { text: string; unknownFields: string[] };

/** Vervangt `{veld}`-placeholders in een koptekst, ruimt achtergebleven leestekens op en verzamelt onbekende velden. */
export function fillHeading(template: string, readField: (field: string) => string | undefined): FilledHeading {
    const unknownFields: string[] = [];
    const filled = template.replace(FIELD, (_, field: string) => {
        if (!isKnownField(field)) {
            unknownFields.push(field);
            return '';
        }
        return readField(field) ?? '';
    });
    const text = filled
        .replace(/\s+/g, ' ')
        .replace(/\s+([,;:])/g, '$1')
        .replace(/([,;:])(?:\s*[,;:])+/g, '$1')
        .replace(LOOSE_SEPARATORS, '');
    return { text, unknownFields };
}

/** Haalt de waarde voor een titel op uit de bron (`source`)
 * of uit het geladen datamodel (`model`). */
export function readHeadingField(
    field: string,
    source: SourceState | undefined,
    model: ChartModel | null,
): string | undefined {
    const point = source?.measuringPoint;
    if (field.startsWith(PROPERTIES_PREFIX))
        return readProperty(point?.properties, field.slice(PROPERTIES_PREFIX.length));
    switch (field) {
        case 'name':
            return point?.name ?? source?.name;
        case 'description':
            return point?.description;
        case 'location':
            return point?.location;
        case 'period':
            return source ? describePeriod(source.period) : undefined;
        case 'observed-property':
            return model?.meta.y.title;
        case 'unit':
            return model?.meta.y.unit;
        default:
            return undefined;
    }
}

function isKnownField(field: string): boolean {
    return (HEADING_FIELDS as readonly string[]).includes(field) || field.startsWith(PROPERTIES_PREFIX);
}

function readProperty(properties: Record<string, unknown> | undefined, path: string): string | undefined {
    let value: unknown = properties;
    for (const key of path.split('.')) {
        value = value !== null && typeof value === 'object' ? (value as Record<string, unknown>)[key] : undefined;
    }
    return typeof value === 'string' || typeof value === 'number' ? String(value) : undefined;
}
