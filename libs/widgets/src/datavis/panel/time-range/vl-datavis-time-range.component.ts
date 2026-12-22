import { BaseLitElement, registerWebComponents, webComponent } from '@domg-wc/common';
import { VlButtonComponent } from '@domg-wc/components/atom';
import { VlDatepickerComponent } from '@domg-wc/components/form';
import { CSSResult, html, nothing, PropertyValues, TemplateResult } from 'lit';
import { property } from 'lit/decorators.js';
import { createTimeRangeRequestEvent } from '../../events/time-range-request';
import { PERIOD_DURATIONS, type Period, type PeriodDuration } from '../../models/period.model';
import {
    describePeriod,
    isFirstPeriod,
    isLatestPeriod,
    parsePeriodDurations,
    PERIOD_DURATION_LABELS,
    shiftPeriod,
    startOfDay,
} from '../../utils/period';
import { consumeContext } from '../../utils/consume-context';
import { sourceContext } from '../../vl-datavis.context';
import { joinPanelZone } from '../utils/panel-zones';
import { vlDatavisTimeRangeStyles } from './vl-datavis-time-range.css';

registerWebComponents([VlButtonComponent, VlDatepickerComponent]);

const LEGEND = 'Periode';
const PREVIOUS_LABEL = 'Vorige periode';
const NEXT_LABEL = 'Volgende periode';
const END_LABEL = 'Laatste dag';
/** Zoals de andere datumvelden in Flux. */
const DATE_FORMAT = 'd.m.Y';
const COMPLETE_DATE = /^\d{2}\.\d{2}\.\d{4}$/;

/** Laat de gebruiker de periode van de dichtstbijzijnde `vl-datavis` kiezen
 *  (duur en einddag, inclusief vorige/volgende en datumkiezer).
 *
 * @fires vl-datavis-time-range-request - Wanneer een andere periode wordt gekozen (`detail: Period`).
 */
function formatDay(date: Date): string {
    const pad = (value: number) => String(value).padStart(2, '0');
    return `${pad(date.getDate())}.${pad(date.getMonth() + 1)}.${date.getFullYear()}`;
}

@webComponent('vl-datavis-time-range')
export class VlDatavisTimeRangeComponent extends BaseLitElement {
    static get styles(): CSSResult[] {
        return [vlDatavisTimeRangeStyles];
    }

    // --- attributes
    /** Beschikbare periodeduren als spatiegescheiden lijst bv. "24h 7d 30d". */
    @property({ type: String }) durations = '';

    // --- states and fields
    #source = consumeContext(this, sourceContext);

    connectedCallback(): void {
        super.connectedCallback();
        joinPanelZone(this, 'filters');
    }

    protected willUpdate(changed: PropertyValues<this>): void {
        // Vraagt de oudste meting op zodat terugbladeren en `min-date` bij de eerste meting stoppen.
        this.#source.value?.requestFirstMeasurement?.();
        if (!changed.has('durations')) return;
        const { unknown } = parsePeriodDurations(this.durations);
        if (unknown.length > 0) {
            console.warn(`<${this.localName}>: onbekende lengte in durations: ${unknown.join(', ')}.`);
        }
    }

    render(): TemplateResult | typeof nothing {
        const period = this.#source.value?.period;
        if (!period) return nothing;
        const firstMeasurement = this.#source.value?.firstMeasurement;
        return html`<div class="period">
            <fieldset class="durations">
                <legend>${LEGEND}</legend>
                ${this.#readDurations(period).map((duration) => this.#renderDuration(duration, period))}
            </fieldset>
            <div class="days">
                <vl-button
                    class="previous"
                    ghost
                    icon="nav-left"
                    label=${PREVIOUS_LABEL}
                    ?disabled=${isFirstPeriod(period, firstMeasurement)}
                    @vl-click=${() => this.#shift(-1)}
                ></vl-button>
                <vl-datepicker
                    class="end"
                    label=${END_LABEL}
                    format=${DATE_FORMAT}
                    min-date=${firstMeasurement === undefined ? nothing : formatDay(new Date(firstMeasurement))}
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
        const period = this.#source.value?.period;
        if (!period) return;
        const isLatest = isLatestPeriod(period, new Date());
        const isFirst = isFirstPeriod(period, this.#source.value?.firstMeasurement);
        if (isLatest) this.#moveFocusFrom('next', isFirst ? 'end' : 'previous');
        if (isFirst) this.#moveFocusFrom('previous', isLatest ? 'end' : 'next');
    }

    #moveFocusFrom(from: string, to: string): void {
        const root = this.shadowRoot;
        if (root?.activeElement !== root?.querySelector(`.${from}`)) return;
        root?.querySelector<HTMLElement>(`.${to}`)?.focus();
    }

    #readDurations(period: Period): PeriodDuration[] {
        const { durations } = parsePeriodDurations(this.durations);
        if (durations.includes(period.duration)) return durations;
        return PERIOD_DURATIONS.filter((duration) => duration === period.duration || durations.includes(duration));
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
