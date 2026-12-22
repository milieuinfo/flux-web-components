import { BaseLitElement, registerWebComponents } from '@domg-wc/common';
import {
    VlButtonComponent,
    VlIconComponent,
    VlLinkComponent,
    VlParagraphComponent,
    VlTextComponent,
} from '@domg-wc/components/atom';
import { VlAlert, VlPopoverComponent } from '@domg-wc/components/block';
import { CSSResult, html, nothing, PropertyValues, TemplateResult } from 'lit';
import { consumeContext } from '../../utils/consume-context';
import { toSeriesChoice, type SeriesChoice } from '../../utils/series';
import { findSeriesState, sourceContext, type SourceState } from '../../vl-datavis.context';
import { type ChartModel, type ChartSource, type DataState } from '../../models/chart.model';
import { isOpenData, nameSource } from '../../utils/chart-sources';
import { classifyDataState, findModel } from '../../utils/data-state';
import { metadataCatalogue } from '../../source/metadata-catalogue';
import { findSourceWarnings } from '../../utils/chart-model-validation';
import { vlChartStyles } from './vl-chart.css';
import Plotly from 'plotly.js-basic-dist-min';
import type { Layout, PlotData } from 'plotly.js-basic-dist-min';
import { property, query, state } from 'lit/decorators.js';
import { chartDefaults, type ChartMargin } from './vl-chart.defaults';
import { buildPlotLayout } from './plot-layout';
import { buildPixelColumns, type PixelColumns } from './pixel-columns';
import { readPlotPixels, type PlotPixels } from './plot-pixels';
import { readChartTheme, type ChartTheme } from '../utils/chart-theme';
import { buildPngWithFurniture, PNG_SCALE, type PngLegendItem } from './png-export';
import { classMap } from 'lit/directives/class-map.js';
import { styleMap } from 'lit/directives/style-map.js';
import { buildAxisTitle } from '../../layouts/axis-titles';
import { findTooltipHalf } from '../../layouts/hover-positions';
import {
    describeOutOfRangeReferences,
    describeReference,
    findOutOfRangeArrow,
    LABEL_PADDING,
    placeReferences,
    type ChartReference,
    type PlacedReferences,
} from '../../layouts/reference-lines';
import { findReferenceLabelPlaces, type LabelPlace, type Size } from '../../layouts/reference-label-places';
import { buildPositionRange, type ValueScale } from '../../layouts/axis-ranges';
import { measureTextWidth } from '../utils/measure-text';
import { ChartInteractionController } from './chart-interaction.controller';
import { ReferenceTagsController, REFERENCES_CHANGE } from '../chart-reference/reference-tags.controller';
import { VlChartReferenceComponent } from '../chart-reference/vl-chart-reference.component';
import { choosePalette, type PaletteChoice, type PaletteColor } from './vl-chart.palette';
import { labelSources, OPEN_DATA_LABEL, renderSourceAttribution } from '../../utils/source-attribution';
import { plotlyLocaleConfig } from '../../layouts/time-format';
import { describeDay, isBeforeFirstMeasurement } from '../../utils/period';

/** Bij elke nieuwe toestand van de grafiek (laden, data, leeg, fout). `vl-datavis-panel` luistert ernaar. */
export const CHART_CHANGE_EVENT = 'vl-chart-change';

export type VlChartChangeEventDetail = DataState;

export function createChartChangeEvent(dataState: DataState): CustomEvent<VlChartChangeEventDetail> {
    return new CustomEvent(CHART_CHANGE_EVENT, { detail: dataState, bubbles: true, composed: true });
}

// Zo kent `addEventListener('vl-chart-change', …)` het type van `detail`.
declare global {
    interface HTMLElementEventMap {
        [CHART_CHANGE_EVENT]: CustomEvent<VlChartChangeEventDetail>;
    }
}

registerWebComponents([
    VlAlert,
    VlButtonComponent,
    VlParagraphComponent,
    VlChartReferenceComponent,
    VlIconComponent,
    VlLinkComponent,
    VlPopoverComponent,
    VlTextComponent,
]);

const LOADING_MESSAGE = 'Grafiek wordt geladen.';
const IDLE_MESSAGE = 'Kies een meetpunt om de metingen te zien.';
const EMPTY_MESSAGE = 'Geen gegevens voor deze selectie.';
const BEFORE_FIRST_MESSAGE = 'Geen metingen vóór';
const ERROR_MESSAGE = 'Deze grafiek kan nu niet getoond worden.';
const UNREACHABLE_MESSAGE = 'De gegevens kunnen nu niet opgehaald worden.';
const RETRY_LABEL = 'Opnieuw proberen';
const CHART_ROLE_DESCRIPTION = 'grafiek';
const KEYBOARD_HINT =
    'Gebruik de pijltjestoetsen links en rechts om de waarden te lezen, Home en End voor de eerste en de laatste.';
export const UNIT_INFO_LABEL = 'Uitleg bij de eenheid';
const REFERENCE_DESCRIPTION_LABELS = { one: 'Referentielijn', many: 'Referentielijnen' };
/** vl-popover zoekt zijn knop met `for` in het document: met meer grafieken op een pagina moet elk id uniek zijn. */
let unitInfoCount = 0;

/** Basisklasse voor elk grafiektype. Volgt de data (van `vl-datavis` of `.model`), toont laden, leeg en fout, tekent
 *  met Plotly en maakt de PNG. Een grafiektype, bv. `vl-chart-line`, vult minstens `buildTraces` in. */
export abstract class VlChart extends BaseLitElement {
    static get styles(): CSSResult[] {
        return [vlChartStyles];
    }

    // --- attributes
    /** Eén meetreeks van de bron, bv. de naam van een SensorThings-Datastream. Leeg: alle meetreeksen. */
    @property() series = '';
    /** Alle meetreeksen van één grootheid, bv. "Magnetische fluxdichtheid". */
    @property({ attribute: 'observed-property' }) observedProperty = '';
    /** @example
     * 1. `categorical` voor losse reeksen, bv. meetpunten.
     * 2. Een kleurfamilie, bv. `omgevingsgroen`, voor reeksen met een
     * volgorde, bv. jaren. */
    @property() palette = chartDefaults.palette;

    // --- properties
    /** Wat de auteur zelf meegeeft. Zonder `model` leest de grafiek de bron van `vl-datavis`. */
    @property({ attribute: false }) model?: ChartModel;

    // --- states and fields
    /** Begint op 'loading': tot de bron of `.model` iets zegt, toont de grafiek een skelet. */
    @state() protected dataState: DataState = { status: 'loading' };
    @query('.plot') private plotElement!: HTMLDivElement;
    #drawnModel: ChartModel | null = null;
    #drawnSize = '';
    // Aantal px dat Plotly het tekenvlak smaller maalte voor labels
    // die niet pasten (`automargin`).
    #automarginShift = 0; //
    #unitInfoId = `unit-info-${++unitInfoCount}`;
    #shownSource: { value: SourceState; series: string; observedProperty: string } | null = null;
    #sourceWarnings = new Set<string>();
    #paletteWarning = '';
    #source = consumeContext(this, sourceContext);
    // Een ResizeObserver meldt zich ook één keer bij de start, zonder dat de maat veranderde; dan niet opnieuw tekenen.
    #resizeObserver = new ResizeObserver(() => {
        if (this.#readPlotSize() !== this.#drawnSize) this.#draw();
    });
    #referenceTags = new ReferenceTagsController(this);
    #interaction = new ChartInteractionController(this, {
        readModel: () => this.loadedModel,
        readPlotElement: () => this.plotElement,
        readSeriesColor: (seriesIndex) => this.seriesColor(seriesIndex),
    });

    connectedCallback(): void {
        super.connectedCallback();
        // Bij de eerste keer bestaat .plot pas na de eerste render; intussen kan de grafiek alweer weg zijn.
        this.updateComplete.then(() => {
            if (this.isConnected) this.#resizeObserver.observe(this.plotElement);
        });
    }

    disconnectedCallback(): void {
        super.disconnectedCallback();
        this.#resizeObserver.disconnect();
        this.#source.value?.release?.(this);
        // Ruimt de listeners en het geheugen van Plotly op; weggenomen vóór de eerste render is er nog geen .plot.
        if (this.plotElement) Plotly.purge(this.plotElement);
        this.#drawnModel = null;
        this.#drawnSize = '';
    }

    // https://lit.dev/docs/components/lifecycle/#willupdate
    protected willUpdate(changed: PropertyValues<this>): void {
        // De bron haalt enkel de meetreeksen op die een grafiek vraagt.
        if (!this.model && this.isConnected) this.#source.value?.request?.(this.#choice(), this);
        // Pas na `request` lezen: de vraag kan de bron meteen op laden zetten, en Lit plant daar tijdens `willUpdate`
        // geen nieuwe update voor.
        const source = this.#source.value;
        if (changed.has('model') && this.model) {
            // Valt het model later weg, dan toont de grafiek de bron opnieuw.
            this.#shownSource = null;
            this.#showDataState(classifyDataState(this.model));
        } else if (!this.model && source && !this.#isShown(source)) {
            // De bron heeft de toestand al bepaald (laden, fout, ...); de grafiek neemt die van haar meetreeks over.
            // We vergelijken de bron zelf: `findSeriesState` maakt bij een fout telkens een nieuw object.
            this.#shownSource = { value: source, series: this.series, observedProperty: this.observedProperty };
            this.#showDataState(findSeriesState(source, this.#choice()));
        }
    }

    #isShown(source: SourceState): boolean {
        const shown = this.#shownSource;
        return (
            shown?.value === source && shown.series === this.series && shown.observedProperty === this.observedProperty
        );
    }

    #choice(): SeriesChoice {
        return toSeriesChoice(this.series, this.observedProperty);
    }

    #showDataState(dataState: DataState): void {
        // https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/this#callbacks
        const shown = withSources(dataState, (sources) => metadataCatalogue.completeSourcesFromCache(sources));
        this.dataState = shown;
        this.#interaction.reset();
        const model = findModel(shown);
        if (!model?.meta.sources.some((source) => source.metadataId && !source.title)) return;
        metadataCatalogue.completeSources(model.meta.sources).then((sources) => {
            if (this.dataState === shown) this.dataState = withSources(shown, () => sources);
        });
    }

    /** Het model van de huidige toestand; `null` tijdens het laden, bij een fout of zonder data. */
    protected get loadedModel(): ChartModel | null {
        return findModel(this.dataState);
    }

    protected get isReloading(): boolean {
        return this.dataState.status === 'loading' && this.#drawnModel !== null;
    }

    /** Wat de lezer ziet: het geladen model, of tijdens het herladen het vorige, gedimd. */
    protected get shownModel(): ChartModel | null {
        return this.loadedModel ?? (this.isReloading ? this.#drawnModel : null);
    }

    // Lit roept updated op ná render.
    // https://lit.dev/docs/components/lifecycle/#updated
    protected updated(changed: PropertyValues): void {
        if (changed.has('dataState') || changed.has(REFERENCES_CHANGE) || changed.has('palette')) this.#draw();
        if (changed.has('dataState') || changed.has('palette')) this.#warnAboutPalette();
        if (changed.has('dataState')) {
            if (this.dataState.status === 'error') {
                console.warn(`<${this.localName}>: ${this.dataState.problems.join(' ')}`);
            }
            this.#warnAboutSources();
            this.dispatchEvent(createChartChangeEvent(this.dataState));
        }
    }

    render(): TemplateResult {
        return html`
            ${this.#renderStateMessage()}
            <div class="plot-header">${this.#renderUnit()} ${this.#renderReferenceNotes()}</div>
            ${this.renderLegend()}
            <div class=${classMap({ 'plot-frame': true, 'is-reloading': this.isReloading })}>
                <div
                    class="plot"
                    ?hidden=${this.#isPlotHidden}
                    aria-busy=${this.isReloading ? 'true' : nothing}
                    tabindex=${this.loadedModel ? 0 : nothing}
                    role="group"
                    aria-roledescription=${CHART_ROLE_DESCRIPTION}
                    aria-label=${this.#plotLabel ?? nothing}
                    aria-describedby=${this.#referenceTags.references.length > 0
                        ? 'keyboard-hint references'
                        : 'keyboard-hint'}
                    @keydown=${this.#interaction.onKeydown}
                    @pointerdown=${this.#interaction.onPointerDown}
                    @pointerup=${this.#interaction.onPointerUp}
                    @blur=${this.#interaction.onBlur}
                ></div>
                ${this.#renderHover()}
            </div>
            <p id="keyboard-hint" hidden>${KEYBOARD_HINT}</p>
            ${this.#renderReferenceDescription()}
            <p class="visually-hidden" aria-live="polite">${this.#interaction.announcement}</p>
            ${renderSourceAttribution(this.shownModel?.meta)}
        `;
    }

    get #isPlotHidden(): boolean {
        return !this.loadedModel && !this.isReloading;
    }

    // De naam voor de screen-reader (`aria-label`).
    get #plotLabel(): string | undefined {
        return this.loadedModel ? buildAxisTitle(this.loadedModel.meta.y) : undefined;
    }

    #warnAboutPalette(): void {
        if (!this.loadedModel) return;
        const warning = this.#paletteChoice.warning ?? '';
        if (warning && warning !== this.#paletteWarning) console.warn(`<${this.localName}>: ${warning}`);
        this.#paletteWarning = warning;
    }

    #warnAboutSources(): void {
        const model = this.loadedModel;
        if (!model) return;
        for (const warning of findSourceWarnings(model)) {
            if (this.#sourceWarnings.has(warning)) continue;
            this.#sourceWarnings.add(warning);
            console.warn(`<${this.localName}>: ${warning}`);
        }
    }

    /** Rendert de eenheid en bijhorende eenheid informatieknop. */
    #renderUnit(): TemplateResult | typeof nothing {
        const model = this.shownModel;
        const unit = model && buildAxisTitle(model.meta.y);
        if (!unit) return nothing;
        const unitInfo = model.meta.y.unitInfo;
        if (!unitInfo) return html`<vl-text class="unit" annotation small>${unit}</vl-text>`;
        return html`<div class="unit">
            <vl-text annotation small>${unit}</vl-text>
            <vl-button id=${this.#unitInfoId} icon="info-circle" ghost label=${UNIT_INFO_LABEL}></vl-button>
            <vl-popover for=${this.#unitInfoId} trigger="click" placement="bottom-start">
                <vl-paragraph class="unit-info">${unitInfo}</vl-paragraph>
            </vl-popover>
        </div>`;
    }

    /** De referentielijnen buiten het bereik van de waarde-as worden
     * als string boven de grafiek weergegeven.
     * @example ↑ EU-referentieniveau: 100 µT. */
    #renderReferenceNotes(): TemplateResult | typeof nothing {
        const model = this.shownModel;
        if (!model) return nothing;
        const { valueScale, outOfRange } = this.#placeReferences(model);
        if (outOfRange.length === 0) return nothing;
        return html`<ul class="reference-notes">
            ${outOfRange.map(
                (reference) =>
                    html`<li>
                        <vl-text small
                            ><span aria-hidden="true">${findOutOfRangeArrow(reference, valueScale)}</span>
                            ${describeReference(reference, model.meta.y.unit)}</vl-text
                        >
                    </li>`,
            )}
        </ul>`;
    }

    #renderReferenceDescription(): TemplateResult | typeof nothing {
        const references = this.#referenceTags.references;
        if (references.length === 0) return nothing;
        const unit = this.shownModel?.meta.y.unit;
        const label = references.length === 1 ? REFERENCE_DESCRIPTION_LABELS.one : REFERENCE_DESCRIPTION_LABELS.many;
        const lines = references.map((reference) => describeReference(reference, unit));
        // Eén tekstknoop: Chromium voegt tussen de knopen van een Lit-template een spatie in de beschrijving ("Referentielijn : …").
        const description = `${label}: ${lines.join('; ')}.`;
        return html`<p id="references" hidden>${description}</p>`;
    }

    /** Crosshair, stippen en tooltip, in HTML over de plot. */
    #renderHover(): TemplateResult | typeof nothing {
        const hover = this.#interaction.hover;
        if (!hover) return nothing;
        const { x, area } = hover;
        return html`<div class="hover" aria-hidden="true">
            <span
                class="crosshair"
                style=${styleMap({ left: `${x}px`, top: `${area.top}px`, height: `${area.height}px` })}
            ></span>
            ${hover.dots.map(
                (dot) =>
                    html`<span
                        class="hover-dot"
                        style=${styleMap({ left: `${x}px`, top: `${dot.y}px`, backgroundColor: dot.color })}
                    ></span>`,
            )}
            <div class="tooltip" style=${styleMap(hover.tooltipPosition)}>
                <div class="tooltip-title">
                    <vl-text bold>${hover.title}</vl-text>
                    ${hover.unit ? html`<vl-text class="tooltip-unit" small>${hover.unit}</vl-text>` : nothing}
                </div>
                <table>
                    ${hover.rows.map(
                        (row) =>
                            html`<tr class=${classMap({ 'no-value': row.value === null })}>
                                <td>
                                    <span
                                        class="swatch"
                                        style=${styleMap({ backgroundColor: this.seriesColor(row.seriesIndex) })}
                                    ></span
                                    >${row.name}
                                </td>
                                <td class="tooltip-value">${row.label}</td>
                            </tr>`,
                    )}
                </table>
            </div>
        </div>`;
    }

    #renderStateMessage(): TemplateResult {
        const classes = { 'state-message': true, 'takes-plot-space': this.#isMessageShown };
        return html`<div class=${classMap(classes)} role="status">${this.#renderStateContent()}</div>`;
    }

    get #isMessageShown(): boolean {
        return ['idle', 'empty', 'error'].includes(this.dataState.status);
    }

    #renderStateContent(): TemplateResult | typeof nothing {
        switch (this.dataState.status) {
            case 'loading':
                return html`${this.isReloading ? nothing : html`<div class="skeleton" aria-hidden="true"></div>`}
                    <span class="visually-hidden">${LOADING_MESSAGE}</span>`;
            case 'idle':
                return html`<vl-alert type="info" alert-role="no-role">${IDLE_MESSAGE}</vl-alert>`;
            case 'empty':
                return html`<vl-alert type="info" alert-role="no-role">${this.#describeEmpty()}</vl-alert>`;
            case 'error':
                return this.#renderError(this.dataState.canRetry === true);
            default:
                return nothing;
        }
    }

    #renderError(canRetry: boolean): TemplateResult {
        const retry = canRetry && !this.model ? this.#source.value?.retry : undefined;
        return html`<vl-alert type="error">
            ${retry ? UNREACHABLE_MESSAGE : ERROR_MESSAGE}
            ${retry ? html`<vl-button slot="actions" secondary @click=${retry}>${RETRY_LABEL}</vl-button>` : nothing}
        </vl-alert>`;
    }

    // --- export
    async buildPng(title = '', subtitle = '', notes: string[] = []): Promise<Blob | null> {
        const model = this.loadedModel;
        if (!model) return null;
        const { clientWidth: width, clientHeight: height } = this.plotElement;
        const url = await Plotly.toImage(this.#buildPngFigure(model), {
            format: 'png',
            width,
            height,
            scale: PNG_SCALE,
        });
        return buildPngWithFurniture(
            { url, width, height },
            {
                title,
                subtitle,
                legend: this.buildPngLegend(),
                unit: buildAxisTitle(model.meta.y) ?? '',
                referenceNotes: describeOutOfRangeReferences(this.#placeReferences(model), model.meta.y.unit),
                sourceLabel: labelSources(model.meta.sources),
                sources: model.meta.sources.map((source) => ({
                    title: nameSource(source),
                    owner: source.owner,
                    metadataId: source.metadataId,
                })),
                openDataLabel: isOpenData(model.meta) ? OPEN_DATA_LABEL : '',
                notes,
            },
            readChartTheme(this.plotElement),
        );
    }

    // --- hooks for chart types
    /** Legende boven de grafiek als er geen plaats is voor labels. */
    protected renderLegend(): TemplateResult | typeof nothing {
        return nothing;
    }

    protected buildPngLegend(): PngLegendItem[] {
        return [];
    }

    protected get plotWidth(): number {
        return this.plotElement.clientWidth;
    }

    /** Haalt de afmetingen van de plot op voor de layout wordt gerenderd om
     *  te bepalen of er direct labels nodig zijn of een legende. */
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    protected beforeLayout(_model: ChartModel, _theme: ChartTheme): void {}

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    protected buildMargin(_model: ChartModel, _theme: ChartTheme): ChartMargin {
        return chartDefaults.margin;
    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    protected buildRelayout(_model: ChartModel, _theme: ChartTheme, _pixels: PlotPixels): Record<string, number> {
        return {};
    }

    /** Extra aan layout, bv. directe labels. */
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    protected buildChartLayout(_model: ChartModel, _theme: ChartTheme): Partial<Layout> {
        return {};
    }

    /** De kleur voor de lijn en dot van reeks `seriesIndex`. */
    protected seriesColor(seriesIndex: number): string {
        return this.#paletteColorOf(seriesIndex).line;
    }

    /** De kleur van tekst over reeks `seriesIndex`, bv. het directe label. */
    protected seriesLabelColor(seriesIndex: number): string {
        return this.#paletteColorOf(seriesIndex).label;
    }

    get #paletteChoice(): PaletteChoice {
        return choosePalette(this.palette, this.shownModel?.series.length ?? 0);
    }

    /** Na laatste kleur roteert het palette opnieuw. */
    #paletteColorOf(seriesIndex: number): PaletteColor {
        const { colors } = this.#paletteChoice;
        return colors[seriesIndex % colors.length];
    }

    /** De traces van dit type grafiek: lijnen, bars, area, ...
     *  @param columns De pixelkolommen waarin het beeld getekend wordt: van het scherm, of van de PNG. */
    protected abstract buildTraces(
        model: ChartModel,
        theme: ChartTheme,
        columns: PixelColumns | undefined,
    ): Partial<PlotData>[];

    // --- drawing
    /** Tekent bij nieuwe data, nieuwe referenties en een andere maat. */
    #draw(isAutomarginCorrection = false): void {
        const model = this.loadedModel;
        if (!model) return;
        this.#drawnModel = model;
        this.#drawnSize = this.#readPlotSize();
        const theme = readChartTheme(this.plotElement);
        this.beforeLayout(model, theme);
        const margin = this.buildMargin(model, theme);
        const marginWidth = this.plotElement.clientWidth - margin.left - margin.right;
        const drawingWidth = Math.max(0, marginWidth - this.#automarginShift);
        const columns = buildPixelColumns(model, drawingWidth, window.devicePixelRatio);
        const traces = this.buildTraces(model, theme, columns);
        const { valueScale, inRange } = this.#placeReferences(model);
        const drawingArea = { width: drawingWidth, height: this.plotElement.clientHeight - margin.top - margin.bottom };
        const layout = buildPlotLayout({
            model,
            theme,
            valueScale,
            margin,
            chartLayout: this.buildChartLayout(model, theme),
            references: inRange,
            allReferences: this.#referenceTags.references,
            referencePlaces: this.#findReferenceLabelPlaces(model, theme, inRange, valueScale, drawingArea),
            size: { width: this.plotElement.clientWidth, height: this.plotElement.clientHeight },
        });
        this.#interaction.startNewDrawing(findTooltipHalf(model, valueScale.range));
        Plotly.react(this.plotElement, traces, layout, { displayModeBar: false, ...plotlyLocaleConfig }).then(() => {
            this.#interaction.bindToPlot();
            // De SVG's van Plotly zijn voor een schermlezer losse afbeeldingen met de ticks als naam; de waarden lees je
            // met het toetsenbord, en het panel geeft de tabel (WCAG 1.1.1).
            this.plotElement.querySelectorAll('svg').forEach((svg) => svg.setAttribute('aria-hidden', 'true'));
            const pixels = readPlotPixels(this.plotElement);
            // Tekende Plotly op een andere breedte dan de traces verwachtten, dan één keer opnieuw met de echte breedte.
            const shift = pixels ? marginWidth - pixels.area.width : this.#automarginShift;
            if (!isAutomarginCorrection && Math.abs(shift - this.#automarginShift) >= 0.5) {
                this.#automarginShift = shift;
                this.#draw(true);
                return;
            }
            const relayout = pixels ? this.buildRelayout(model, theme, pixels) : {};
            if (Object.keys(relayout).length > 0) Plotly.relayout(this.plotElement, relayout);
        });
    }

    #readPlotSize(): string {
        return `${this.plotElement.clientWidth}x${this.plotElement.clientHeight}`;
    }

    /** Ligt de periode vóór de oudste meting van de bron, dan zegt de melding vanaf wanneer er wel data is. */
    #describeEmpty(): string {
        const source = this.#source.value;
        if (this.model || !source || !isBeforeFirstMeasurement(source.period, source.firstMeasurement)) {
            return EMPTY_MESSAGE;
        }
        return `${BEFORE_FIRST_MESSAGE} ${describeDay(source.firstMeasurement as number)}.`;
    }

    /** De getekende grafiek, met traces voor de pixelkolommen van de PNG. */
    #buildPngFigure(model: ChartModel): { data: Partial<PlotData>[]; layout: Partial<Layout> } {
        const plot = this.plotElement as HTMLDivElement & { layout: Partial<Layout> };
        const drawingWidth = readPlotPixels(plot)?.area.width ?? 0;
        const columns = buildPixelColumns(model, drawingWidth, PNG_SCALE);
        return { data: this.buildTraces(model, readChartTheme(plot), columns), layout: plot.layout };
    }

    #placeReferences(model: ChartModel): PlacedReferences {
        return placeReferences(model, this.#referenceTags.references);
    }

    /** Waar de labels van de referentielijnen de data niet raken. Zonder positie-as (categorieën): links boven. */
    #findReferenceLabelPlaces(
        model: ChartModel,
        theme: ChartTheme,
        references: readonly ChartReference[],
        valueScale: ValueScale,
        drawingArea: Size,
    ): LabelPlace[] | undefined {
        const positionRange = buildPositionRange(model);
        if (!positionRange || references.length === 0) return undefined;
        const labelSizes = references.map((reference) => ({
            width: measureTextWidth(describeReference(reference, model.meta.y.unit), theme) + 2 * LABEL_PADDING,
            height: theme.fontSize * LABEL_LINE_HEIGHT + 2 * LABEL_PADDING,
        }));
        return findReferenceLabelPlaces(model, references, labelSizes, drawingArea, positionRange, valueScale.range);
    }
}

/** De hoogte van een regel in een annotatie van Plotly, als deel van de lettergrootte. */
const LABEL_LINE_HEIGHT = 1.3;

/** Vult bronnen van de data aan. */
function withSources(dataState: DataState, complete: (sources: ChartSource[]) => ChartSource[]): DataState {
    if (!('model' in dataState)) return dataState;
    const { model } = dataState;
    return { ...dataState, model: { ...model, meta: { ...model.meta, sources: complete(model.meta.sources) } } };
}
