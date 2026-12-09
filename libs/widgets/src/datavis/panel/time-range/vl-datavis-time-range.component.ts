import { BaseLitElement, registerWebComponents, webComponent } from '@domg-wc/common';
import { VlButtonComponent } from '@domg-wc/components/atom';
import { VlDatepickerComponent } from '@domg-wc/components/form';
import { CSSResult, html, nothing, TemplateResult } from 'lit';
import { PERIOD_DURATIONS, type Period, type PeriodDuration } from '../../models/period.model';
import { describePeriod, isLatestPeriod, PERIOD_DURATION_LABELS, shiftPeriod, startOfDay } from '../../utils/period';
import { consumeContext } from '../../utils/consume-context';
import { sourceContext } from '../../vl-datavis.context';
import { joinPanelZone } from '../utils/panel-zones';
import { vlTimeRangeFluxStyles } from './vl-datavis-time-range.flux-css';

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

registerWebComponents([VlButtonComponent, VlDatepickerComponent]);

const LEGEND = 'Periode';
const PREVIOUS_LABEL = 'Vorige periode';
const NEXT_LABEL = 'Volgende periode';
const END_LABEL = 'Laatste dag';
/** Zoals de andere datumvelden in Flux. */
const DATE_FORMAT = 'd.m.Y';
const COMPLETE_DATE = /^\d{2}\.\d{2}\.\d{4}$/;

/**
 * Kiest de periode van de dichtstbijzijnde vl-datavis: de lengte (24 uur, 7 dagen, ...) en de laatste dag, met vorige,
 * volgende en een kalender. In een vl-datavis-panel staat het onder de kop.
 *
 * @fires vl-datavis-time-range-request - Bij elke andere periode, met `detail: Period`.
 */
function formatDay(date: Date): string {
    const pad = (value: number) => String(value).padStart(2, '0');
    return `${pad(date.getDate())}.${pad(date.getMonth() + 1)}.${date.getFullYear()}`;
}

@webComponent('vl-datavis-time-range')
export class VlDatavisTimeRangeComponent extends BaseLitElement {
    static get styles(): CSSResult[] {
        return [vlTimeRangeFluxStyles];
    }

    // --- states and fields
    #source = consumeContext(this, sourceContext);

    connectedCallback(): void {
        super.connectedCallback();
        joinPanelZone(this, 'filters');
    }

    render(): TemplateResult | typeof nothing {
        const period = this.#source.value?.period;
        if (!period) return nothing;
        return html`<div class="period">
            <fieldset class="durations">
                <legend>${LEGEND}</legend>
                ${PERIOD_DURATIONS.map((duration) => this.#renderDuration(duration, period))}
            </fieldset>
            <div class="days">
                <vl-button
                    class="previous"
                    ghost
                    icon="nav-left"
                    label=${PREVIOUS_LABEL}
                    @vl-click=${() => this.#shift(-1)}
                ></vl-button>
                <vl-datepicker
                    class="end"
                    label=${END_LABEL}
                    format=${DATE_FORMAT}
                    max-date=${formatDay(new Date())}
                    value=${period.end.toISOString()}
                    @vl-change=${this.#pickEnd}
                ></vl-datepicker>
                <vl-button
                    class="next"
                    ghost
                    icon="nav-right"
                    label=${NEXT_LABEL}
                    ?disabled=${isLatestPeriod(period, new Date())}
                    @vl-click=${() => this.#shift(1)}
                ></vl-button>
            </div>
            <span class="current" aria-live="polite">${describePeriod(period)}</span>
        </div>`;
    }

    updated(): void {
        // Volgende wordt zo uitgeschakeld en zou de focus verliezen: die gaat naar vorige (WCAG 2.4.3).
        const period = this.#source.value?.period;
        const next = this.shadowRoot?.querySelector<HTMLElement>('vl-button.next');
        if (period && isLatestPeriod(period, new Date()) && next && this.shadowRoot?.activeElement === next) {
            this.shadowRoot.querySelector<HTMLElement>('vl-button.previous')?.focus();
        }
    }

    #renderDuration(duration: PeriodDuration, period: Period): TemplateResult {
        return html`<label class="duration">
            <input
                type="radio"
                name="duration"
                value=${duration}
                .checked=${duration === period.duration}
                @change=${() => this.#requestPeriod({ duration, end: period.end })}
            />
            <span>${PERIOD_DURATION_LABELS[duration]}</span>
        </label>`;
    }

    #pickEnd(event: CustomEvent<{ value: string }>): void {
        // Bij elke toets komt er een vl-change; enkel een volledige datum vraagt een nieuwe periode.
        const typed = (event.target as VlDatepickerComponent).validationTarget?.value ?? '';
        const period = this.#source.value?.period;
        const picked = new Date(event.detail.value);
        if (!period || !COMPLETE_DATE.test(typed) || Number.isNaN(picked.getTime())) return;
        const end = startOfDay(picked);
        if (end.getTime() !== period.end.getTime()) this.#requestPeriod({ duration: period.duration, end });
    }

    #shift(steps: number): void {
        const period = this.#source.value?.period;
        if (period) this.#requestPeriod(shiftPeriod(period, steps, new Date()));
    }

    #requestPeriod(period: Period): void {
        this.dispatchEvent(createTimeRangeRequestEvent(period));
    }
}
