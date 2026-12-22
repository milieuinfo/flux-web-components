import {
    BaseLitElement,
    HeadingLevelController,
    headingLevelProperty,
    registerWebComponents,
    webComponent,
} from '@domg-wc/common';
import { VlTextComponent, VlTitleComponent } from '@domg-wc/components/atom';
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
import { VlDatavisDownloadButtonComponent } from '../download-button/vl-datavis-download-button.component';
import { VlDatavisFullscreenButtonComponent } from '../fullscreen-button/vl-datavis-fullscreen-button.component';
import { hasAboutDetails } from '../utils/about-entries';
import { describeLastUpdated } from '../utils/last-updated';
import { buildDataTable, type DataTable, type DataTableRow } from './data-table';
import { dataTableStyles } from './data-table.css';
import { explanationStyles } from '../utils/explanation.css';
import { VlDatavisAboutComponent } from '../about/vl-datavis-about.component';
import { VlDatavisReadingGuideComponent } from '../reading-guide/vl-datavis-reading-guide.component';
import { panelContext, type PanelState, type PanelVisual } from './vl-datavis-panel.context';
import { panelDefaults } from './vl-datavis-panel.defaults';
import { vlDatavisPanelStyles } from './vl-datavis-panel.css';

import { fillHeading, HEADING_FIELDS, readHeadingField } from './panel-heading';

registerWebComponents([
    VlAccordionComponent,
    VlDatavisAboutComponent,
    VlDatavisDownloadButtonComponent,
    VlDatavisFullscreenButtonComponent,
    VlDatavisReadingGuideComponent,
    VlPagerComponent,
    VlTableComponent,
    VlTextComponent,
    VlTitleComponent,
]);

const DEFAULT_HEADING_LEVEL = '3';
const HEADING_LEVELS = ['1', '2', '3', '4', '5', '6']; // `vl-title` verwacht het niveau als `type` (`h1`..`h6`).
const TABLE_TOGGLE_TEXT = 'Bekijk de cijfers';
const TABLE_GAP_NOTE = 'Een lege cel betekent: geen gegevens.';
const TABLE_ROWS_PER_PAGE = 25;

/**
 * Groepeert een grafiek met kop, acties, datatabel en toelichting via `panelContext`.
 *
 * @slot - De grafiekcomponent, bijv. `vl-chart-line`.
 * @slot footnote - Voetnoot onder de bron (wordt meegenomen bij PNG-export).
 * @slot controls - Extra acties naast de kop; eigen download- of fullscreen-knoppen vervangen de standaardknoppen.
 * @slot filters - Filtercontrols boven de grafiek, zoals `vl-datavis-time-range`.
 * @slot key-figures - Kerncijfers tussen filters en grafiek, zoals `vl-datavis-key-figures`.
 * @slot explanations - Extra uitleg onder de tabel, zoals `vl-datavis-reading-guide` en `vl-datavis-about`.
 */
@webComponent('vl-datavis-panel')
export class VlDatavisPanelComponent extends BaseLitElement {
    static get styles(): CSSResult[] {
        return [vlDatavisPanelStyles, explanationStyles, dataTableStyles];
    }

    // --- properties
    @property({ type: Boolean, attribute: 'show-last-updated' }) showLastUpdated = panelDefaults.showLastUpdated;
    @property(headingLevelProperty) headingLevel = panelDefaults.headingLevel;
    @property() heading = panelDefaults.heading;
    @property({ attribute: 'heading-appearance' }) headingAppearance = panelDefaults.headingAppearance;
    @property() subheading = panelDefaults.subheading;

    // --- states and fields
    @state() private hasOwnControls = false;
    @state() private hasOwnAbout = false;
    @state() private hasFootnote = false;
    @state() private tablePage = 1;
    #dataTitle = '';
    #warnedTemplates = new Set<string>();
    #tableModel: ChartModel | null = null;
    #table: DataTable | null = null;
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
    #onFullscreenChange = () => {
        // In een `ShadowRoot` wijst `document.fullscreenElement` naar
        // de shadow host i.p.v. dit element.
        const root = this.getRootNode() as Document | ShadowRoot;
        this.#sharePanelState({ isFullscreen: root.fullscreenElement === this });
    };

    constructor() {
        super();
        new HeadingLevelController(this, DEFAULT_HEADING_LEVEL);
        this.addEventListener(CHART_CHANGE_EVENT, (event) => {
            this.#sharePanelState({ dataState: event.detail, visual: event.composedPath()[0] as PanelVisual });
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
        if (model?.meta.y.title) this.#dataTitle = model.meta.y.title;
        if (model !== this.#tableModel) {
            this.tablePage = 1;
            this.#table = model ? buildDataTable(model) : null;
        }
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

    #renderCaption(): TemplateResult {
        return html`<figcaption id="caption">${this.#renderDataTitle()}${this.#renderSourceSubtitle()}</figcaption>`;
    }

    /** `heading` ingevuld, anders wat er gemeten wordt. */
    #renderDataTitle(): TemplateResult | typeof nothing {
        const text = this.heading ? this.#fill(this.heading) : this.#dataTitle;
        if (!text) return nothing;
        const level = HEADING_LEVELS.includes(String(this.headingLevel)) ? this.headingLevel : DEFAULT_HEADING_LEVEL;
        const appearance = HEADING_LEVELS.includes(String(this.headingAppearance))
            ? `h${this.headingAppearance}`
            : nothing;
        return html`<vl-title class="data-title" type=${`h${level}`} appearance=${appearance} no-space-bottom
            >${text}</vl-title
        >`;
    }

    /** `subheading` ingevuld, anders het meetpunt en de periode van de bron, bv. "Meetpunt Beringen, 1 dec 2025". */
    #renderSourceSubtitle(): TemplateResult | typeof nothing {
        const text = this.subheading ? this.#fill(this.subheading) : this.#describeSource();
        if (!text) return nothing;
        return html`<vl-text class="source-subtitle" annotation>${text}</vl-text>`;
    }

    #describeSource(): string {
        const source = this.#source.value;
        return source ? [source.name, describePeriod(source.period)].filter(Boolean).join(', ') : '';
    }

    /** Vult de velden in met de bron en de data van nu; een onbekend veld meldt het één keer in de console. */
    #fill(template: string): string {
        const model = findModel(this.#provider.value.dataState);
        const { text, unknownFields } = fillHeading(template, (field) =>
            readHeadingField(field, this.#source.value, model),
        );
        if (unknownFields.length > 0 && !this.#warnedTemplates.has(template)) {
            this.#warnedTemplates.add(template);
            const fields = unknownFields.map((field) => `{${field}}`).join(', ');
            const known = HEADING_FIELDS.map((field) => `{${field}}`).join(', ');
            console.warn(
                `<${this.localName}>: onbekend veld ${fields} in "${template}". Kies uit: ${known} of {properties.…}.`,
            );
        }
        return text;
    }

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
        return html`<vl-datavis-download-button format="png"></vl-datavis-download-button>
            <vl-datavis-fullscreen-button></vl-datavis-fullscreen-button>`;
    }

    #renderTable(): TemplateResult | typeof nothing {
        const table = this.#table;
        if (!table) return nothing;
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
            ${this.#renderTablePager(table.rowCount)}
        </vl-accordion>`;
    }

    #tableRowsOnPage(table: DataTable): DataTableRow[] {
        const start = (this.tablePage - 1) * TABLE_ROWS_PER_PAGE;
        return table.buildRows(start, start + TABLE_ROWS_PER_PAGE);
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

    #onContentChange(): void {
        this.hasOwnControls =
            this.querySelector(':scope > vl-datavis-download-button, :scope > vl-datavis-fullscreen-button') !== null;
        this.hasOwnAbout = this.querySelector(':scope > vl-datavis-about') !== null;
        this.hasFootnote = this.querySelector(':scope > [slot="footnote"]') !== null;
    }
}
