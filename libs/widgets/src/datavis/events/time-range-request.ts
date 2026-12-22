import type { Period } from '../models/period.model';

export const TIME_RANGE_REQUEST_EVENT = 'vl-datavis-time-range-request';

export type VlTimeRangeRequestEventDetail = Period;

export function createTimeRangeRequestEvent(period: Period): CustomEvent<VlTimeRangeRequestEventDetail> {
    return new CustomEvent(TIME_RANGE_REQUEST_EVENT, { detail: period, bubbles: true, composed: true });
}

declare global {
    interface HTMLElementEventMap {
        [TIME_RANGE_REQUEST_EVENT]: CustomEvent<VlTimeRangeRequestEventDetail>;
    }
}
