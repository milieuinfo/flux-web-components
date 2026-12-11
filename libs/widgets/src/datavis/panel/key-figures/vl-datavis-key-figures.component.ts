import { BaseLitElement, registerWebComponents, webComponent } from '@domg-wc/common';
import { VlIconComponent, VlTextComponent } from '@domg-wc/components/atom';
import { CSSResult, html, nothing, TemplateResult } from 'lit';
import { property } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import { ReferenceTagsController } from '../../chart/chart-base/reference-tags.controller';
import type { ChartReference } from '../../layouts/reference-lines';
import { countDecimalsInData, countDecimalsInValue, formatValue, UNIT_SEPARATOR } from '../../layouts/value-format';
import type { ChartModel, DataState } from '../../models/chart.model';
import { consumeContext } from '../../utils/consume-context';
import { findModel } from '../../utils/data-state';
import { describePeriod } from '../../utils/period';
import { sourceContext } from '../../vl-datavis.context';
import { panelContext } from '../panel/vl-datavis-panel.context';
import { joinPanelZone } from '../utils/panel-zones';
import {
    compareToReference,
    computeKeyFigures,
    describeMaximumPosition,
    type ReferenceComparison,
    type SeriesKeyFigures,
} from './key-figures';
import { keyFiguresDefaults, type KeyFiguresAppearance } from './vl-datavis-key-figures.defaults';
import { vlKeyFiguresFluxStyles } from './vl-datavis-key-figures.flux-css';

registerWebComponents([VlIconComponent, VlTextComponent]);

const MAXIMUM_LABEL = 'Hoogste waarde';
const DAY_AVERAGE_LABEL = 'Daggemiddelde';
const PERIOD_AVERAGE_LABEL = 'Gemiddelde';
const LOADING_VALUE = '–';
/** Wat de schermlezer hoort in plaats van het streepje: niet elke schermlezer volgt `aria-busy`. */
const LOADING_TEXT = 'laden';

const COMPARISON_WORDS: Record<ReferenceComparison, string> = {
    below: 'onder de',
    equal: 'gelijk aan de',
    above: 'boven de',
};

/** Eén kerncijfer: een begrip, een waarde en wat uitleg eronder. Zolang de data laadt, is de waarde `NaN`. */
type KeyFigure = { label: string; value: number; detail?: TemplateResult | string; isPeriod?: boolean };

/** De kerncijfers van één reeks; zonder naam als het panel er maar één heeft. */
type KeyFigureGroup = { name?: string; figures: KeyFigure[] };

/**
 * Toont de kerncijfers van de data in een vl-datavis-panel, tussen de periode en de grafiek: de hoogste waarde met
 * haar tijdstip en het gemiddelde over de getoonde periode. Een jaargemiddelde komt van buiten en vergelijkt met een
 * vl-chart-reference erin.
 *
 * @slot - Een `vl-chart-reference`: het jaargemiddelde zegt of het eronder of erboven ligt.
 */
@webComponent('vl-datavis-key-figures')
export class VlDatavisKeyFiguresComponent extends BaseLitElement {
    static get styles(): CSSResult[] {
        return [vlKeyFiguresFluxStyles];
    }

    // --- attributes
    /** `compact`: één regel. `tiles`: tegels met grote cijfers. */
    @property() appearance: KeyFiguresAppearance = keyFiguresDefaults.appearance;
    /** Het gemiddelde over het jaar, in de eenheid van de data. Het panel kent enkel de getoonde periode. */
    @property({ type: Number, attribute: 'year-average' }) yearAverage = keyFiguresDefaults.yearAverage;
    /** Het begrip bij het jaargemiddelde, bv. "Jaargemiddelde 2025". */
    @property({ attribute: 'year-average-label' }) yearAverageLabel = keyFiguresDefaults.yearAverageLabel;
    /** Zonder de hoogste waarde. */
    @property({ type: Boolean, attribute: 'hide-maximum' }) hideMaximum = keyFiguresDefaults.hideMaximum;
    /** Zonder het gemiddelde over de getoonde periode. */
    @property({ type: Boolean, attribute: 'hide-average' }) hideAverage = keyFiguresDefaults.hideAverage;

    // --- states and fields
    #panel = consumeContext(this, panelContext);
    #source = consumeContext(this, sourceContext);
    #references = new ReferenceTagsController(this);

    connectedCallback(): void {
        super.connectedCallback();
        joinPanelZone(this, 'key-figures');
    }

    render(): TemplateResult | typeof nothing {
        const groups = this.#buildGroups();
        if (groups.length === 0) return nothing;
        return html`<div
            class=${classMap({ 'key-figures': true, tiles: this.appearance === 'tiles' })}
            aria-busy=${this.#isLoading ? 'true' : nothing}
        >
            ${groups.map((group, index) => this.#renderGroup(group, index))}
        </div>`;
    }

    /** Een groep met een naam is een `group` met die naam: zo hoort de schermlezer bij welke reeks de cijfers horen. */
    #renderGroup({ name, figures }: KeyFigureGroup, index: number): TemplateResult {
        const nameId = `series-name-${index}`;
        return html`<div
            class="group"
            role=${name ? 'group' : nothing}
            aria-labelledby=${name ? nameId : nothing}
        >
            ${name ? html`<vl-text id=${nameId} class="series-name" bold>${name}</vl-text>` : nothing}
            <dl>
                ${figures.map((figure) => this.#renderFigure(figure))}
            </dl>
        </div>`;
    }

    #renderFigure({ label, value, detail, isPeriod }: KeyFigure): TemplateResult {
        return html`<div class="figure">
            <dt>${label}</dt>
            <dd class="value">
                ${Number.isNaN(value)
                    ? html`<span class="number" aria-hidden="true">${LOADING_VALUE}</span
                          ><span class="visually-hidden">${LOADING_TEXT}</span>`
                    : html`<span class="number">${this.#formatNumber(value)}</span>`}${this.#unit ? html`<span class="unit">${UNIT_SEPARATOR}${this.#unit}</span>` : nothing}
            </dd>
            ${detail ? html`<dd class=${classMap({ detail: true, period: !!isPeriod })}>${detail}</dd>` : nothing}
        </div>`;
    }

    #renderComparison(reference: ChartReference): TemplateResult {
        const comparison = compareToReference(this.yearAverage, reference.value);
        const referenceValue = formatValue(reference.value, countDecimalsInValue(reference.value), this.#unit);
        const isBelow = comparison === 'below';
        return html`<vl-text class="comparison" ?success=${isBelow} ?warning=${!isBelow}>
            <vl-icon icon=${isBelow ? 'check' : 'warning'} small right-margin></vl-icon
            >${COMPARISON_WORDS[comparison]} ${reference.label} (${referenceValue})
        </vl-text>`;
    }

    #buildGroups(): KeyFigureGroup[] {
        const yearFigures = this.#yearFigures;
        if (this.#isLoading) return [{ figures: [...this.#buildSeriesFigures(null), ...yearFigures] }];
        const seriesFigures = (this.#model?.series ?? [])
            .map(computeKeyFigures)
            .filter((figures): figures is SeriesKeyFigures => figures !== null);
        if (seriesFigures.length <= 1) {
            const figures = seriesFigures.flatMap((series) => this.#buildSeriesFigures(series));
            return figures.length + yearFigures.length > 0 ? [{ figures: [...figures, ...yearFigures] }] : [];
        }
        const groups = seriesFigures
            .map((series) => ({ name: series.name, figures: this.#buildSeriesFigures(series) }))
            .filter((group) => group.figures.length > 0);
        return yearFigures.length > 0 ? [...groups, { figures: yearFigures }] : groups;
    }

    /** Zonder `series` (tijdens het laden): dezelfde begrippen, zonder waarde. */
    #buildSeriesFigures(series: SeriesKeyFigures | null): KeyFigure[] {
        const period = this.#source.value?.period;
        const isOneDay = period?.duration === '24h';
        const axisType = this.#model?.meta.x.type ?? 'number';
        const maximum: KeyFigure = {
            label: MAXIMUM_LABEL,
            value: series?.maximum.value ?? NaN,
            detail: series ? describeMaximumPosition(axisType, series.maximum.position, isOneDay) : undefined,
        };
        const average: KeyFigure = {
            label: isOneDay ? DAY_AVERAGE_LABEL : PERIOD_AVERAGE_LABEL,
            value: series?.average ?? NaN,
            detail: series && period ? describePeriod(period) : undefined,
            isPeriod: true,
        };
        return [...(this.hideMaximum ? [] : [maximum]), ...(this.hideAverage ? [] : [average])];
    }

    /** Een gemiddelde over het jaar vergelijkt met een norm; een piek nooit. */
    get #yearFigures(): KeyFigure[] {
        if (!Number.isFinite(this.yearAverage)) return [];
        const [reference] = this.#references.references;
        return [
            {
                label: this.yearAverageLabel,
                value: this.yearAverage,
                detail: reference ? this.#renderComparison(reference) : undefined,
            },
        ];
    }

    #formatNumber(value: number): string {
        const decimals = this.#model ? countDecimalsInData(this.#model) : countDecimalsInValue(value);
        return formatValue(value, decimals);
    }

    get #dataState(): DataState | undefined {
        return this.#panel.value?.dataState;
    }

    get #isLoading(): boolean {
        return this.#dataState?.status === 'loading';
    }

    get #model(): ChartModel | null {
        return findModel(this.#dataState);
    }

    get #unit(): string | undefined {
        return this.#model?.meta.y.unit;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        'vl-datavis-key-figures': VlDatavisKeyFiguresComponent;
    }
}
