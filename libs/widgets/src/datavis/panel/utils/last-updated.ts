import { formatDateTime } from '../../layouts/time-format';
import { type DataState } from '../../models/chart.model';
import { findModel } from '../../utils/data-state';

export const LAST_UPDATED_LABEL = 'Laatst bijgewerkt:';

/** "Laatst bijgewerkt: 7 dec 2026, 12:36 CET", voor het panel en de PNG. Leeg als de data niet zegt wanneer de bron
 *  het laatst gemeten heeft. */
export function describeLastUpdated(dataState: DataState): string {
    const lastUpdated = findModel(dataState)?.meta.lastUpdated;
    return lastUpdated === undefined ? '' : `${LAST_UPDATED_LABEL} ${formatDateTime(lastUpdated, true)}`;
}
