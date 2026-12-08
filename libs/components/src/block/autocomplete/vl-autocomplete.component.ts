import { BaseLitElement, registerWebComponents } from '@domg-wc/common';
import { baseStyle, resetStyle } from '@domg/govflanders-style/common';
import { autocompleteStyle, inputFieldStyle } from '@domg/govflanders-style/component';
import { vlStackedStyles } from '@domg-wc/styles';
import { html, PropertyValues } from 'lit';
import { customElement } from 'lit/decorators.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import 'reflect-metadata';
import {
    DEFAULT_CAPTION_FORMAT,
    DEFAULT_CLEAR_TOOLTIP,
    DEFAULT_MAX_MATCHES,
    DEFAULT_MIN_CHARS,
    STATUS_ANNOUNCEMENT_DELAY,
} from './vl-autocomplete.defaults';
import { AutocompleteItemTemplateFn, CAPTION_FORMAT } from './vl-autocomplete.model';
import { vlAutocompleteFluxStyles } from './vl-autocomplete.flux-css';
import { vlIconStyles } from '../../atom/icon-style/vl-icon-style.css';
import { VlTextComponent } from '../../atom/text';

@customElement('vl-autocomplete')
// eslint-disable-line @typescript-eslint/ban-ts-comment
// @ts-ignore
export class VlAutocomplete extends BaseLitElement {
    static {
        registerWebComponents([VlTextComponent]);
    }

    static get styles() {
        return [
            resetStyle,
            baseStyle,
            autocompleteStyle,
            inputFieldStyle,
            vlAutocompleteFluxStyles,
            vlIconStyles,
            vlStackedStyles,
        ];
    }

    static get properties() {
        return {
            minChars: {
                type: Number,
                attribute: 'min-chars',
                reflect: true,
            },
            items: Array,
            loading: { type: Boolean, reflect: true },
            opened: { type: Boolean, reflect: true },
            firstValidItemIndex: { type: Number, reflect: true },
            maxSuggestions: {
                type: Number,
                attribute: 'max-suggestions',
            },
            groupBy: {
                type: String,
                attribute: 'group-by',
            },
            captionFormat: {
                type: String,
                attribute: 'caption-format',
            },
            placeholder: {
                type: String,
                attribute: 'placeholder',
            },
            initialValue: { type: String, attribute: 'initial-value', reflect: true },
            showClear: { type: Boolean, attribute: 'show-clear', reflect: true },
            label: { type: String, attribute: 'label', reflect: true },
            noMatchesText: { type: String, attribute: 'no-matches-text', reflect: true },
            labelSmall: { type: Boolean, attribute: 'label-small', reflect: true },
            clearTooltip: { type: String, attribute: 'clear-tooltip', reflect: true },
            disableLoading: { type: Boolean, attribute: 'disable-loading', reflect: true },
            itemTemplate: { attribute: false },
            _announcedStatus: { state: true },
        };
    }

    itemTemplate?: AutocompleteItemTemplateFn;

    private initialised: boolean;
    private initialValue: string;
    private showClear: boolean;
    private disableLoading: boolean;
    private label: any; // string ?
    private noMatchesText: string;
    private minChars = 0;
    private items = [];
    private loading = false;
    private opened = false;
    private firstValidItemIndex: number | null;
    private maxSuggestions = 0;
    private groupBy = '';
    private captionFormat = '';
    private placeholder = '';
    private defaultInputId = '';
    private clearTooltip = '';
    private labelSmall = '';

    private _inputEl: HTMLInputElement | null;
    private _eventReferences: any;
    private _matches: any;
    private _groupedMatches: any;
    private _suggestionEl: HTMLElement | null;
    private _highlightedEl: any;
    private _blur = false;
    private _mouseEnter = false;
    private _resetHighlight = false;
    private _hadSuggestions = false;
    private _statusSignature = '';
    private _statusBump = false;
    private _escapeClosedList = false;
    private _announcedStatus = '';
    private _pendingStatus = '';
    private _statusTimer?: ReturnType<typeof setTimeout>;

    get contentElement(): HTMLInputElement | null {
        if (this._inputEl) {
            return this._inputEl;
        }

        if (this.shadowRoot) {
            this._inputEl = this.shadowRoot.getElementById(this.defaultInputId) as unknown as HTMLInputElement;
            return this._inputEl;
        }

        return null;
    }

    set dataMinChars(value: any) {
        this.minChars = value;
    }

    constructor() {
        super();

        this.defaultInputId = 'autocompleteDefaultInput';

        this.initialised = false;

        this._eventReferences = {};

        this._matches = [];
        this._groupedMatches = new Map();
        this.firstValidItemIndex = null;

        this.minChars = DEFAULT_MIN_CHARS;

        this.items = [];

        this.initialValue = '';

        this._inputEl = null;
        this._highlightedEl = null;
        this._suggestionEl = null;

        this.loading = false;
        this.opened = false;
        this.showClear = false;
        this.disableLoading = false;

        this.maxSuggestions = DEFAULT_MAX_MATCHES;
        this.captionFormat = DEFAULT_CAPTION_FORMAT;

        this.noMatchesText = 'Geen resultaat';
        this.clearTooltip = DEFAULT_CLEAR_TOOLTIP;
    }

    firstUpdated() {
        this._suggestionEl = (this as any).shadowRoot.getElementById('suggestions');
        if (this._suggestionEl) this._suggestionEl.style.width = `100%`;

        this._eventReferences.onFocus = this._onFocus.bind(this);
        this._eventReferences.onBlur = this._onBlur.bind(this);

        this._eventReferences.onKeyDown = this._onKeyDown.bind(this);
        this._eventReferences.onKeyUp = this._onKeyUp.bind(this);

        this._addInputListeners();
    }

    connectedCallback() {
        super.connectedCallback();

        // Opnieuw gekoppeld na een verplaatsing in de DOM: disconnectedCallback koppelde de listeners los.
        if (this.hasUpdated) {
            this._addInputListeners();
            this.requestUpdate();
        }
    }

    _addInputListeners() {
        if (!this.contentElement) {
            return;
        }

        this.contentElement.addEventListener('focus', this._eventReferences.onFocus);
        this.contentElement.addEventListener('blur', this._eventReferences.onBlur);
        this.contentElement.addEventListener('keydown', this._eventReferences.onKeyDown);
        this.contentElement.addEventListener('keyup', this._eventReferences.onKeyUp);
    }

    willUpdate() {
        this._announceStatus();
    }

    updated(changed: PropertyValues) {
        const { _suggestionEl } = this;
        if (!this.opened || !_suggestionEl || !_suggestionEl.childElementCount) {
            return;
        }
        if (!this._resetHighlight && !changed.has('opened')) {
            return;
        }

        this._resetHighlight = false;
        for (const item of _suggestionEl.children) {
            this._unmarkElement(item);
        }
        this._highlightedEl = null;
        this.contentElement?.removeAttribute('aria-activedescendant');

        const first = this.firstValidItemIndex != null ? _suggestionEl.children[this.firstValidItemIndex] : null;
        if (first) {
            this._highlightedEl = first;
            first.classList.add('vl-autocomplete__cta--focus');
            first.setAttribute('aria-selected', 'true');
            this.contentElement?.setAttribute('aria-activedescendant', first.id);
        }
    }

    disconnectedCallback() {
        super.disconnectedCallback();
        clearTimeout(this._statusTimer);
        this._pendingStatus = '';

        if (!this.contentElement) {
            return;
        }

        this.contentElement.removeEventListener('keydown', this._eventReferences.onKeyDown);
        this.contentElement.removeEventListener('keyup', this._eventReferences.onKeyUp);
        this.contentElement.removeEventListener('focus', this._eventReferences.onFocus);
        this.contentElement.removeEventListener('blur', this._eventReferences.onBlur);
    }

    _onKeyDown(ev: any) {
        if (ev.key === 'ArrowUp' || ev.key === 'ArrowDown') {
            ev.preventDefault();
            ev.stopPropagation();
        }
        if (ev.key === 'Escape' && this.opened) {
            ev.preventDefault();
            ev.stopPropagation();
            this._escapeClosedList = true;
            this.close();
        }
    }

    _onKeyUp(ev: any) {
        switch (ev.key) {
            case 'ArrowUp':
                ev.preventDefault();
                ev.stopPropagation();
                this._markPreviousElement();
                break;

            case 'ArrowDown':
                ev.preventDefault();
                ev.stopPropagation();

                this._markNextElement();
                break;

            case 'Enter':
                if (this._highlightedEl) {
                    this._highlightedEl.click();
                }
                break;

            case 'Escape':
                if (this._escapeClosedList) {
                    ev.stopPropagation();
                    this._escapeClosedList = false;
                }
                break;
            default:
        }
    }

    formatCaption(item: any) {
        switch (this.captionFormat) {
            case CAPTION_FORMAT.TITLE:
                return html`<span class="flux-autocomplete_title">${item.title}</span>`;
            case CAPTION_FORMAT.SUBTITLE:
                return html`<span class="flux-autocomplete_subtitle">${item.subtitle}</span>`;
            case CAPTION_FORMAT.VALUE:
                return html`<span class="flux-autocomplete_value">${item.value}</span>`;
            default:
        }

        if (item.subtitle != null) {
            if (this.captionFormat === CAPTION_FORMAT.TITLE_SUBTITLE_VERTICAL || this.captionFormat == null) {
                return html`<span class="flux-autocomplete_title flux-autocomplete_title">${item.title}</span
                    ><span class="flux-autocomplete_subtitle vl-autocomplete__cta__sub">${item.subtitle}</span>`;
            }
            if (this.captionFormat === CAPTION_FORMAT.TITLE_SUBTITLE_HORIZONTAL) {
                return html`<span class="flux-autocomplete_title">${item.title}</span>:
                    <span class="flux-autocomplete_subtitle">${item.subtitle}</span>`;
            }
            if (this.captionFormat === CAPTION_FORMAT.SUBTITLE_TITLE_HORIZONTAL) {
                return html`<span class="flux-autocomplete_subtitle">${item.subtitle}</span>:
                    <span class="flux-autocomplete_title">${item.title}</span>`;
            }
        }
        return html`<span class="flux-autocomplete_title vl-autocomplete__cta__title">${item.title}</span>`;
    }

    filterAndSuggest(searchTerm: any, items: any) {
        let suggestions = [];
        suggestions =
            searchTerm &&
            items
                .filter(
                    (item: any) =>
                        item.title
                            .replace(',', '')
                            .replace(/\s/g, '')
                            .toLowerCase()
                            .search(searchTerm.replace(',', '').replace(/\s/g, '').toLowerCase()) !== -1
                )

                .slice(0, this.maxSuggestions); // Limit results
        this.suggest(suggestions);
    }

    _markPreviousElement() {
        this._markElement(this._findSelectableSibling(this._highlightedEl, 'previousElementSibling'));
    }

    _markNextElement() {
        this._markElement(this._findSelectableSibling(this._highlightedEl, 'nextElementSibling'));
    }

    _findSelectableSibling(element: any, direction: 'previousElementSibling' | 'nextElementSibling') {
        let sibling = element ? element[direction] : null;
        while (sibling && sibling.classList.contains('flux-autocomplete-group')) {
            sibling = sibling[direction];
        }
        return sibling;
    }

    _markElement(element: any) {
        if (!element) {
            return;
        }

        if (this._highlightedEl) {
            this._unmarkElement(this._highlightedEl);
        }
        this._highlightedEl = element;
        this._highlightedEl.classList.add('vl-autocomplete__cta--focus');
        this._highlightedEl.setAttribute('aria-selected', 'true');
        this.contentElement?.setAttribute('aria-activedescendant', this._highlightedEl.id);
        this._highlightedEl.scrollIntoView();
    }

    _unmarkElement(element: Element) {
        element.classList.remove('vl-autocomplete__cta--focus');
        if (element.getAttribute('role') === 'option') {
            element.setAttribute('aria-selected', 'false');
        }
    }

    _onFocus() {
        this._blur = false;
    }

    _onBlur() {
        this._blur = true;
        if (!this._mouseEnter) {
            this.close();
        }
    }

    _handleItemMouseEnter() {
        this._mouseEnter = true;
    }

    _handleItemMouseLeave() {
        this._mouseEnter = false;
        if (this._blur) {
            setTimeout(() => this.close(), 500);
        }
    }

    open() {
        if (this._matches.length) {
            this.opened = true;
        }
    }

    close() {
        this.opened = false;
        this._highlightedEl = null;
        this.contentElement?.removeAttribute('aria-activedescendant');
    }

    // eslint-disable-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
    set matches(items: any) {
        this.suggest(items);
    }

    suggest(suggestions: any) {
        const searchTerm = this.contentElement ? this.contentElement.value : null;

        if (searchTerm && searchTerm.length >= this.minChars) {
            this._matches = suggestions || [];

            this._groupedMatches = new Map();
            if (this._matches.length > 0) {
                if (this.groupBy != null && this.groupBy.length > 0) {
                    this._matches.forEach((item: any) => {
                        const groupByValue = item[this.groupBy];
                        let group = this._groupedMatches.get(groupByValue);
                        if (group == null) {
                            group = [];
                            this._groupedMatches.set(groupByValue, group);
                        }
                        group[group.length] = item;
                    });
                    this.firstValidItemIndex = 1;
                } else {
                    this.firstValidItemIndex = 0;
                }
            } else {
                this._matches = [];
                this._matches.push({ value: null, title: this.noMatchesText });
                this.firstValidItemIndex = null;
            }
        } else {
            this._matches = [];
        }

        const signature = this._matches.map((match: any) => match.title).join('\n');
        if (signature !== this._statusSignature) {
            this._statusSignature = signature;
            this._statusBump = !this._statusBump;
        }

        if (this._matches.length) {
            this._hadSuggestions = true;
            this.open();
        } else {
            this.close();
        }

        this.loading = false;
        this._resetHighlight = true;

        this.requestUpdate();
    }

    generateItems() {
        if (this.groupBy && this._groupedMatches.size > 0) {
            const liElements: any = [];
            let groupIndex = 0;
            let optionIndex = 0;

            this._groupedMatches.forEach((items: any, groupName: string) => {
                liElements.push(html` <li
                    id="flux-autocomplete-group-${groupIndex}"
                    class="vl-autocomplete__cta flux-autocomplete-group"
                    role="presentation"
                >
                    ${groupName}
                </li>`);
                items.forEach((item: any) => liElements.push(this.generateItem(item, optionIndex++, groupName)));
                groupIndex += 1;
            });

            return html`${liElements}`;
        }

        return html`${this._matches.map((item: any, index: number) => this.generateItem(item, index))}`;
    }

    generateItem(item: any, index: number, groupName?: string) {
        const id = `flux-autocomplete-item-${index}`;
        return html` <li
            id="${id}"
            @click=${() => this.autocomplete(item)}
            class="vl-autocomplete__cta flux-autocomplete-item"
            role="option"
            aria-selected="false"
            aria-disabled="${ifDefined(item.value == null ? 'true' : undefined)}"
        >
            ${groupName && !this._captionShows(item, this.groupBy)
                ? html`<span class="flux-autocomplete__group-name">${groupName}: </span>`
                : ''}${this.itemTemplate && item.value != null ? this.itemTemplate(item) : this.formatCaption(item)}
        </li>`;
    }

    autocomplete(item: { title: string; value: string }) {
        const { title, value } = item;
        if (value == null) return;

        if (this.contentElement) {
            this.contentElement.value = title;
        }

        this.close();

        this.dispatchEvent(
            new CustomEvent('selected-autocomplete', {
                detail: item,
                composed: true,
                bubbles: true,
            })
        );
    }

    _isCombobox() {
        return this.items?.length > 0 || this._hadSuggestions;
    }

    _statusMessage() {
        if (!this.opened) return '';

        const count = this._matches.length;
        const message =
            this.firstValidItemIndex == null
                ? this.noMatchesText
                : `${count} ${count === 1 ? 'resultaat' : 'resultaten'} beschikbaar`;
        return this._statusBump ? `${message}\u00A0` : message;
    }

    // Een screenreader leest elke wijziging van de live region voor, dus wacht de melding tot de gebruiker even
    // stopt met typen. Het filteren en de zichtbare lijst blijven onvertraagd.
    _announceStatus() {
        const message = this._statusMessage();
        if (message === this._pendingStatus) {
            return;
        }

        this._pendingStatus = message;
        clearTimeout(this._statusTimer);

        if (!message) {
            this._announcedStatus = '';
            return;
        }

        this._statusTimer = setTimeout(() => {
            const text = this._withHighlightedSuggestion(message.trimEnd());
            // Dezelfde tekst als de vorige melding leest een screenreader niet voor: een NBSP achteraan maakt het
            // verschil.
            this._announcedStatus = text === this._announcedStatus ? `${text}\u00A0` : text;
        }, STATUS_ANNOUNCEMENT_DELAY);
    }

    // Enter kiest de gemarkeerde suggestie, ook als de gebruiker nog geen pijltje gebruikte. Een screenreader leest
    // die automatische markering niet voor, dus noemt de melding ze.
    _withHighlightedSuggestion(message: string) {
        if (this.firstValidItemIndex == null || !this._highlightedEl) {
            return message;
        }

        const name = (this._highlightedEl as HTMLElement).innerText.replace(/\s+/g, ' ').trim();
        return name ? `${message}, ${name} geselecteerd` : message;
    }

    _captionShows(item: any, field: string) {
        if (this.itemTemplate && item.value != null) return false;

        switch (this.captionFormat) {
            case CAPTION_FORMAT.TITLE:
                return field === 'title';
            case CAPTION_FORMAT.SUBTITLE:
                return field === 'subtitle';
            case CAPTION_FORMAT.VALUE:
                return field === 'value';
            default:
        }

        const formatsWithSubtitle: string[] = [
            CAPTION_FORMAT.TITLE_SUBTITLE_VERTICAL,
            CAPTION_FORMAT.TITLE_SUBTITLE_HORIZONTAL,
            CAPTION_FORMAT.SUBTITLE_TITLE_HORIZONTAL,
        ];
        const showsSubtitle =
            item.subtitle != null && (this.captionFormat == null || formatsWithSubtitle.includes(this.captionFormat));
        return field === 'title' || (field === 'subtitle' && showsSubtitle);
    }

    _hasSearchTerm() {
        return this.contentElement && this.contentElement.value && this.contentElement.value.length > 0;
    }

    async _notify() {
        this.loading = true;

        try {
            const searchTerm = this.contentElement && this.contentElement.value;
            if (searchTerm && searchTerm.length >= this.minChars) {
                if (this.items && this.items.length) {
                    this.filterAndSuggest(searchTerm, this.items);
                } else {
                    const options = {
                        detail: { searchTerm },
                        bubbles: true,
                        composed: true,
                    };
                    this.dispatchEvent(new CustomEvent('search', options));
                }
            } else {
                this.suggest([]);
            }
        } catch (e) {
            this.loading = false;
            throw e;
        }
    }

    _clear() {
        if (this.contentElement) {
            this.contentElement.value = '';
            this.contentElement.removeAttribute('aria-activedescendant');
            // De wis-knop verdwijnt zodra het veld leeg is, dus zonder deze focus valt die naar body.
            this.contentElement.focus();
        }
        this.suggest([]);
        const options = {
            bubbles: true,
            composed: true,
        };
        this.dispatchEvent(new CustomEvent('clear', options));
    }

    _generateClear() {
        if (this.showClear && (this._hasSearchTerm() || (!this.initialised && this.initialValue))) {
            return html` <div class="flux-autocomplete__clear">
                <button
                    type="button"
                    class="flux-autocomplete__clear-icon vl-icon vl-icon--close"
                    @click="${this._clear}"
                    aria-label="${this.clearTooltip || DEFAULT_CLEAR_TOOLTIP}"
                    title="${this.clearTooltip}"
                ></button>
            </div>`;
        }
        return ``;
    }

    _wrapInLabel(content: any) {
        if (!this.label || this.label.length === 0) return content;
        return html`<label class=${this.labelSmall ? 'small' : ''} for="${this.defaultInputId}">${this.label}</label
            >${content}`;
    }

    render() {
        const isCombobox = this._isCombobox();
        const rendered = this._wrapInLabel(
            html`
                <div class="js-vl-autocomplete">
                    <slot id="dropdown-input">
                        <input
                            type="text"
                            name="vl-autocomplete-1-input-name"
                            id="${this.defaultInputId}"
                            placeholder="${this.placeholder}"
                            ?show-clear="${this.showClear}"
                            class="vl-input-field vl-input-field--block"
                            autocomplete="off"
                            autocapitalize="off"
                            spellcheck="false"
                            aria-label="${this.label || this.placeholder || 'Start met typen om suggesties te krijgen'}"
                            role="${ifDefined(isCombobox ? 'combobox' : undefined)}"
                            aria-autocomplete="${ifDefined(isCombobox ? 'list' : undefined)}"
                            aria-controls="${ifDefined(isCombobox ? 'suggestions' : undefined)}"
                            aria-haspopup="${ifDefined(isCombobox ? 'listbox' : undefined)}"
                            aria-expanded="${ifDefined(isCombobox ? String(this.opened) : undefined)}"
                            .value=${this.initialValue}
                            @input=${this._notify}
                        />
                    </slot>
                    <div class="flux-autocomplete__status" role="status" aria-live="polite" aria-atomic="true">
                        ${this._announcedStatus}
                    </div>
                    <div
                        class="vl-autocomplete__loader ${this._hasSearchTerm()
                            ? 'ui-autocomplete__loader-with-clear'
                            : ''}"
                        aria-hidden="true"
                        ?hidden=${!this.loading || this.disableLoading}
                    ></div>
                    ${this._generateClear()}
                    <div
                        class="vl-autocomplete"
                        ?hidden=${!this.opened}
                        @mouseenter=${this._handleItemMouseEnter}
                        @mouseleave=${this._handleItemMouseLeave}
                        aria-hidden="false"
                    >
                        <div class="vl-autocomplete__list-wrapper flux-autocomplete__list-wrapper">
                            <ul
                                id="suggestions"
                                class="vl-autocomplete__list"
                                role="listbox"
                                aria-label="${this.label || this.placeholder || 'Suggesties'}"
                            >
                                ${this.generateItems()}
                            </ul>
                        </div>
                    </div>
                </div>
            `
        );

        this.initialised = true;

        return rendered;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        'vl-autocomplete': VlAutocomplete;
    }
}
