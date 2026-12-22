import { BaseLitElement, registerWebComponents, webComponent } from '@domg-wc/common';
import { VlIconComponent, VlTextComponent } from '@domg-wc/components/atom';
import { CSSResult, html, nothing, TemplateResult } from 'lit';
import { property } from 'lit/decorators.js';
import { classMap } from 'lit/directives/class-map.js';
import type { ChartReference } from '../../layouts/reference-lines';
import { countDecimalsInData, countDecimalsInValue, formatValue, UNIT_SEPARATOR } from '../../layouts/value-format';
import type { ChartModel, DataState } from '../../models/chart.model';
import { consumeContext } from '../../utils/consume-context';
import { findModel } from '../../utils/data-state';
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
import { KeyFigureTagsController, VlDatavisKeyFigureComponent } from './vl-datavis-key-figure.component';
import { keyFiguresDefaults, type KeyFiguresAppearance, type KeyFigureType } from './vl-datavis-key-figures.defaults';
import { vlDatavisKeyFiguresStyles } from './vl-datavis-key-figures.css';

registerWebComponents([VlIconComponent, VlTextComponent, VlDatavisKeyFigureComponent]);

const MAXIMUM_LABEL = 'Hoogste waarde';
const DAY_AVERAGE_LABEL = 'Daggemiddelde';
const PERIOD_AVERAGE_LABEL = 'Gemiddelde';
const LOADING_VALUE = '–';
/** Voorgelezen tekst tijdens laden, omdat niet elke schermlezer `aria-busy` volgt. */
const LOADING_TEXT = 'laden';

const COMPARISON_WORDS: Record<ReferenceComparison, string> = {
    below: 'onder de',
    equal: 'gelijk aan de',
    above: 'boven de',
};

type KeyFigure = { label: string; value: number; detail?: TemplateResult | string };

type KeyFigureGroup = { name?: string; figures: KeyFigure[] };

/** Toont kerncijfers in `vl-datavis-panel` (standaard hoogste waarde met
 *  tijdstip en gemiddelde).
 *
 * @slot - Kerncijfers als `vl-datavis-key-figure`-elementen in weergavevolgorde.
 */
@webComponent('vl-datavis-key-figures')
export class VlDatavisKeyFiguresComponent extends BaseLitElement {
    static get styles(): CSSResult[] {
        return [vlDatavisKeyFiguresStyles];
    }

    // --- attributes
    /** Weergavestijl van de kerncijfers: `compact` of `tiles`. */
    @property() appearance: KeyFiguresAppearance = keyFiguresDefaults.appearance;

    // --- states and fields
    #panel = consumeContext(this, panelContext);
    #source = consumeContext(this, sourceContext);
    #tags = new KeyFigureTagsController(this);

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

    /** `role="group"` met naam koppelt een reeksnaam aan de cijfers voor schermlezers. */
    #renderGroup({ name, figures }: KeyFigureGroup, index: number): TemplateResult {
        const nameId = `series-name-${index}`;
        return html`<div class="group" role=${name ? 'group' : nothing} aria-labelledby=${name ? nameId : nothing}>
            ${name ? html`<vl-text id=${nameId} class="series-name" bold>${name}</vl-text>` : nothing}
            <dl>${figures.map((figure) => this.#renderFigure(figure))}</dl>
        </div>`;
    }

    #renderFigure({ label, value, detail }: KeyFigure): TemplateResult {
        return html`<div class="figure">
            <dt>${label}</dt>
            <dd class="value">
                ${Number.isNaN(value)
                    ? html`<span class="number" aria-hidden="true">${LOADING_VALUE}</span
                          ><span class="visually-hidden">${LOADING_TEXT}</span>`
                    : html`<span class="number">${this.#formatNumber(value)}</span>`}${this.#unit
                    ? html`<span class="unit">${UNIT_SEPARATOR}${this.#unit}</span>`
                    : nothing}
            </dd>
            ${detail ? html`<dd class="detail">${detail}</dd>` : nothing}
        </div>`;
    }

    #renderComparison(value: number, reference: ChartReference): TemplateResult {
        const comparison = compareToReference(value, reference.value);
        const referenceValue = formatValue(reference.value, countDecimalsInValue(reference.value), this.#unit);
        const isBelow = comparison === 'below';
        return html`<vl-text class="comparison" ?success=${isBelow} ?warning=${!isBelow}>
            <vl-icon icon=${isBelow ? 'check' : 'warning'} small right-margin></vl-icon>${COMPARISON_WORDS[comparison]}
            ${reference.label} (${referenceValue})
        </vl-text>`;
    }

    #buildGroups(): KeyFigureGroup[] {
        const fixedFigures = this.#fixedFigures;
        if (this.#isLoading) return [{ figures: [...this.#buildSeriesFigures(null), ...fixedFigures] }];
        const seriesFigures = (this.#model?.series ?? [])
            .map(computeKeyFigures)
            .filter((figures): figures is SeriesKeyFigures => figures !== null);
        if (seriesFigures.length <= 1) {
            const figures = seriesFigures.flatMap((series) => this.#buildSeriesFigures(series));
            return figures.length + fixedFigures.length > 0 ? [{ figures: [...figures, ...fixedFigures] }] : [];
        }
        const groups = seriesFigures
            .map((series) => ({ name: series.name, figures: this.#buildSeriesFigures(series) }))
            .filter((group) => group.figures.length > 0);
        return fixedFigures.length > 0 ? [...groups, { figures: fixedFigures }] : groups;
    }

    /** Bouwt reekskerncijfers; met `series: null` tijdens laden zonder berekende waarden. */
    #buildSeriesFigures(series: SeriesKeyFigures | null): KeyFigure[] {
        return this.#tags.tags
            .filter((tag): tag is { type: KeyFigureType; label?: string } => 'type' in tag)
            .map(({ type, label }) =>
                type === 'maximum' ? this.#maximum(series, label) : this.#average(series, label),
            );
    }

    #maximum(series: SeriesKeyFigures | null, label = MAXIMUM_LABEL): KeyFigure {
        const axisType = this.#model?.meta.x.type ?? 'number';
        return {
            label,
            value: series?.maximum.value ?? NaN,
            detail: series ? describeMaximumPosition(axisType, series.maximum.position, this.#isOneDay) : undefined,
        };
    }

    #average(series: SeriesKeyFigures | null, label?: string): KeyFigure {
        return {
            label: label ?? (this.#isOneDay ? DAY_AVERAGE_LABEL : PERIOD_AVERAGE_LABEL),
            value: series?.average ?? NaN,
        };
    }

    get #fixedFigures(): KeyFigure[] {
        return this.#tags.tags.flatMap((tag) =>
            'value' in tag
                ? [
                      {
                          label: tag.label,
                          value: tag.value,
                          detail: tag.reference ? this.#renderComparison(tag.value, tag.reference) : undefined,
                      },
                  ]
                : [],
        );
    }

    get #isOneDay(): boolean {
        return this.#source.value?.period?.duration === '24h';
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
