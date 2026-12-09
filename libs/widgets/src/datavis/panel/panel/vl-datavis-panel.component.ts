import { BaseLitElement, registerWebComponents, webComponent } from '@domg-wc/common';
import { VlTextComponent } from '@domg-wc/components/atom';
import { VlAccordionComponent, VlPagerComponent, VlTableComponent } from '@domg-wc/components/block';
import { ContextProvider } from '@lit/context';
import { CSSResult, html, nothing, PropertyValues, TemplateResult } from 'lit';
import { property, state } from 'lit/decorators.js';
import { CHART_CHANGE_EVENT } from '../../chart/chart-base/vl-chart.component';
import { type ChartModel } from '../../models/chart.model';
import { findModel } from '../../utils/data-state';
import { consumeContext } from '../../utils/consume-context';
import { describePeriod } from '../../utils/period';
import { sourceContext } from '../../vl-datavis.context';
import { VlDatavisControlBarComponent } from '../control-bar/vl-datavis-control-bar.component';
import { VlDatavisDownloadButtonComponent } from '../download-button/vl-datavis-download-button.component';
import { VlDatavisFullscreenButtonComponent } from '../fullscreen-button/vl-datavis-fullscreen-button.component';
import { hasAboutDetails } from '../utils/about-entries';
import { describeLastUpdated } from '../utils/last-updated';
import { buildDataTable, type DataTable } from './data-table';
import { dataTableStyles } from './data-table.flux-css';
import { explanationStyles } from '../utils/explanation.flux-css';
import { VlDatavisAboutComponent } from '../about/vl-datavis-about.component';
import { VlDatavisReadingGuideComponent } from '../reading-guide/vl-datavis-reading-guide.component';
import { panelContext, type PanelState, type PanelVisual } from './vl-datavis-panel.context';
import { panelDefaults } from './vl-datavis-panel.defaults';
import { vlPanelFluxStyles } from './vl-datavis-panel.flux-css';

registerWebComponents([
    VlAccordionComponent,
    VlDatavisAboutComponent,
    VlDatavisControlBarComponent,
    VlDatavisDownloadButtonComponent,
    VlDatavisFullscreenButtonComponent,
    VlDatavisReadingGuideComponent,
    VlPagerComponent,
    VlTableComponent,
    VlTextComponent,
]);

const TABLE_TOGGLE_TEXT = 'Bekijk de cijfers';
const TABLE_GAP_NOTE = 'Een lege cel betekent: geen gegevens.';
const TABLE_ROWS_PER_PAGE = 25;

/**
 * Zet rond één grafiek een kop, controls, een tabel en uitleg, altijd in dezelfde volgorde. De onderdelen lezen de
 * toestand van de grafiek via `panelContext`. De tabel met de cijfers is het tekstalternatief van de grafiek en
 * staat er daarom altijd bij.
 *
 * @slot title - De kop: wat de lezer in de grafiek moet zien, bv. een vl-title. Ook de bestandsnaam en de titel op de PNG.
 * @slot subtitle - Wat, waar en wanneer, bv. een vl-text annotation met "Jaargemiddelde, 2018-2024". Leeg in een
 *  vl-datavis: het meetpunt en de periode van de bron, bv. "Meetpunt Beringen, 1 dec 2025".
 * @slot - Plaats hier de grafiek, bv. vl-chart-line.
 * @slot footnote - Een voetnoot onder de bron, bv. een vl-text annotation met "* In vergelijking met het jaargemiddelde".
 *  Komt ook op de PNG.
 * @slot controls - Extra controls naast de kop. Een vl-datavis-control-bar komt hier vanzelf en vervangt de standaardknoppen.
 * @slot filters - Wat bepaalt welke data de grafiek toont. Een vl-datavis-time-range komt hier vanzelf.
 * @slot key-figures - De kerncijfers tussen de filters en de grafiek. Een vl-datavis-key-figures komt hier vanzelf.
 * @slot explanations - Uitleg onder de tabel. vl-datavis-reading-guide en vl-datavis-about komen hier vanzelf.
 */
@webComponent('vl-datavis-panel')
export class VlDatavisPanelComponent extends BaseLitElement {
    static get styles(): CSSResult[] {
        return [vlPanelFluxStyles, explanationStyles, dataTableStyles];
    }

    // --- properties
    /** Toont onder de grafiek wanneer de bron het laatst gemeten heeft, ook buiten de getoonde periode. Enkel als de
     *  data dat zegt: bij een SensorThings-bron het einde van `phenomenonTime` van de Datastreams. */
    @property({ type: Boolean, attribute: 'show-last-updated' }) showLastUpdated = panelDefaults.showLastUpdated;

    // --- states and fields
    @state() private hasOwnControls = false;
    @state() private hasOwnAbout = false;
    @state() private hasFootnote = false;
    @state() private tablePage = 1;
    #tableModel: ChartModel | null = null;
    #source = consumeContext(this, sourceContext);
    #provider = new ContextProvider(this, {
        context: panelContext,
        initialValue: {
            dataState: { status: 'loading' },
            visual: null,
            element: this,
            isFullscreen: false,
            showLastUpdated: panelDefaults.showLastUpdated,
        },
    });
    #onFullscreenChange = () => this.#sharePanelState({ isFullscreen: document.fullscreenElement === this });

    constructor() {
        super();
        // De visual meldt elke toestand; het panel geeft ze door aan wie de context leest.
        this.addEventListener(CHART_CHANGE_EVENT, (event) => {
            this.#sharePanelState({ dataState: event.detail, visual: event.target as PanelVisual });
            this.requestUpdate(); // of "Over deze data" er standaard staat, hangt af van de data
        });
    }

    connectedCallback(): void {
        super.connectedCallback();
        document.addEventListener('fullscreenchange', this.#onFullscreenChange);
    }

    disconnectedCallback(): void {
        super.disconnectedCallback();
        document.removeEventListener('fullscreenchange', this.#onFullscreenChange);
    }

    protected willUpdate(changed: PropertyValues<this>): void {
        if (changed.has('showLastUpdated')) this.#sharePanelState({ showLastUpdated: this.showLastUpdated });
        const model = findModel(this.#provider.value.dataState);
        if (model !== this.#tableModel) this.tablePage = 1;
        this.#tableModel = model;
    }

    render(): TemplateResult {
        return html`<figure aria-labelledby="caption">
            <div class="header">
                ${this.#renderCaption()}
                <div class="controls">
                    <slot name="controls" @slotchange=${this.#onContentChange}></slot>
                    ${this.hasOwnControls ? nothing : this.#renderDefaultControls()}
                </div>
            </div>
            <slot name="filters"></slot>
            <slot name="key-figures"></slot>
            <slot @slotchange=${this.#onContentChange}></slot>
            ${this.#renderNotes()}
            <div class="explanations">
                ${this.#renderTable()}
                <slot name="explanations" @slotchange=${this.#onContentChange}></slot>
                ${this.#showsDefaultAbout ? html`<vl-datavis-about></vl-datavis-about>` : nothing}
            </div>
        </figure>`;
    }

    // De figcaption staat in de header, niet rechtstreeks in de figure: zonder `aria-labelledby` geeft ze de figure
    // geen naam (HTML-AAM). Zo geeft de kop het panel ook voor een schermlezer een naam.
    #renderCaption(): TemplateResult {
        return html`<figcaption id="caption">
            <slot name="title" @slotchange=${this.#onTitleChange}></slot>
            <slot name="subtitle">${this.#renderSourceSubtitle()}</slot>
        </figcaption>`;
    }

    /** Zonder eigen ondertitel: het meetpunt en de periode van de bron, bv. "Meetpunt Beringen, 1 dec 2025". Een slot
     *  toont zijn inhoud enkel als er niets in staat. */
    #renderSourceSubtitle(): TemplateResult | typeof nothing {
        const source = this.#source.value;
        if (!source) return nothing;
        const text = [source.name, describePeriod(source.period)].filter(Boolean).join(', ');
        return html`<vl-text class="source-subtitle" annotation>${text}</vl-text>`;
    }

    // De slot staat er altijd, ook verborgen: anders hoort het panel niet dat er een voetnoot bijkomt.
    #renderNotes(): TemplateResult {
        const lastUpdated = this.showLastUpdated ? describeLastUpdated(this.#provider.value.dataState) : '';
        return html`<div class="notes" ?hidden=${!lastUpdated && !this.hasFootnote}>
            ${lastUpdated ? html`<vl-text class="last-updated" annotation small>${lastUpdated}</vl-text>` : nothing}
            <slot name="footnote" @slotchange=${this.#onContentChange}></slot>
        </div>`;
    }

    get #showsDefaultAbout(): boolean {
        const model = findModel(this.#provider.value.dataState);
        return !this.hasOwnAbout && model !== null && hasAboutDetails(model.meta);
    }

    #renderDefaultControls(): TemplateResult {
        return html`<vl-datavis-control-bar>
            <vl-datavis-download-button format="png"></vl-datavis-download-button>
            <vl-datavis-fullscreen-button></vl-datavis-fullscreen-button>
        </vl-datavis-control-bar>`;
    }

    #renderTable(): TemplateResult | typeof nothing {
        if (!this.#tableModel) return nothing;
        const table = buildDataTable(this.#tableModel);
        return html`<vl-accordion class="explanation" toggle-text=${TABLE_TOGGLE_TEXT} content-padding="none">
            <vl-datavis-download-button slot="menu" format="csv" show-label></vl-datavis-download-button>
            ${table.hasGaps ? html`<vl-text class="gap-note" annotation small>${TABLE_GAP_NOTE}</vl-text>` : nothing}
            <vl-table>
                <table>
                    <caption>
                        ${table.caption}
                    </caption>
                    <thead>
                        <tr>
                            <th scope="col">${table.rowHeaderTitle}</th>
                            ${table.columns.map((name) => html`<th scope="col" class="numeric">${name}</th>`)}
                        </tr>
                    </thead>
                    <tbody>
                        ${this.#tableRowsOnPage(table).map(
                            (row) =>
                                html`<tr>
                                    <th scope="row">${row.header}</th>
                                    ${row.cells.map((cell) => html`<td class="numeric">${cell}</td>`)}
                                </tr>`,
                        )}
                    </tbody>
                </table>
            </vl-table>
            ${this.#renderTablePager(table.rows.length)}
        </vl-accordion>`;
    }

    #tableRowsOnPage(table: DataTable): DataTable['rows'] {
        const start = (this.tablePage - 1) * TABLE_ROWS_PER_PAGE;
        return table.rows.slice(start, start + TABLE_ROWS_PER_PAGE);
    }

    #renderTablePager(rowCount: number): TemplateResult | typeof nothing {
        if (rowCount <= TABLE_ROWS_PER_PAGE) return nothing;
        return html`<vl-pager
            class="pager"
            total-items=${rowCount}
            items-per-page=${TABLE_ROWS_PER_PAGE}
            current-page=${this.tablePage}
            @change=${(event: CustomEvent<{ currentPage: number }>) => (this.tablePage = event.detail.currentPage)}
        ></vl-pager>`;
    }

    #sharePanelState(update: Partial<PanelState>): void {
        this.#provider.setValue({ ...this.#provider.value, ...update });
    }

    // De ondertitel hoort dicht bij de kop: de marge van vl-title zit in zijn shadow DOM, buiten bereik van onze CSS.
    #onTitleChange(event: Event): void {
        (event.target as HTMLSlotElement)
            .assignedElements()
            .filter((element) => element.localName === 'vl-title')
            .forEach((title) => title.setAttribute('no-space-bottom', ''));
    }

    #onContentChange(): void {
        this.hasOwnControls = this.querySelector(':scope > vl-datavis-control-bar') !== null;
        this.hasOwnAbout = this.querySelector(':scope > vl-datavis-about') !== null;
        this.hasFootnote = this.querySelector(':scope > [slot="footnote"]') !== null;
    }
}
