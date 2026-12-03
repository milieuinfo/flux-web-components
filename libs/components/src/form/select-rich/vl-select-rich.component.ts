import { registerWebComponents, webComponent } from '@domg-wc/common';
import { VlTextComponent } from '@domg-wc/components/atom';
import { vlGroupStyles, vlResetStyles, vlStackedStyles } from '@domg-wc/styles';
import { FormValue } from '@open-wc/form-control';
import Choices, { EventChoice, Options } from 'choices.js';
import { CSSResult, html, nothing, PropertyDeclarations, render, TemplateResult } from 'lit';
import { classMap } from 'lit/directives/class-map.js';
import { vlIconStyles } from '../../atom/icon-style/vl-icon-style.css';
import { FormControl } from '../form-control';
import { vlSelectRichComponentStyles } from './vl-select-rich.component.css';
import { selectRichDefaults } from './vl-select-rich.defaults';
import { ChoiceFull, SelectRichItemTemplateFn, SelectRichOption } from './vl-select-rich.model';
import { getSearchMatcher, searchFields, SelectRichSearchMatcher } from './vl-select-rich.search-matchers';

@webComponent('vl-select-rich')
export class VlSelectRichComponent extends FormControl {
    static {
        registerWebComponents([VlTextComponent]);
    }

    // Properties
    options = selectRichDefaults.options;
    initialOptions = selectRichDefaults.initialOptions;
    itemTemplate?: SelectRichItemTemplateFn;
    protected placeholder = selectRichDefaults.placeholder;
    protected search = selectRichDefaults.search;
    protected searchPlaceholder = selectRichDefaults.searchPlaceholder;
    // Variables
    protected choices: Choices | null = null;
    private optionsByValue = new Map<string, SelectRichOption>();
    // Attributes
    private notDeletable = selectRichDefaults.notDeletable;
    private multiple = selectRichDefaults.multiple;
    private position = selectRichDefaults.position;
    private resultLimit = selectRichDefaults.resultLimit;
    private noResultsText = selectRichDefaults.noResultsText;
    private noChoicesText = selectRichDefaults.noChoicesText;
    private searchStrategy = selectRichDefaults.searchStrategy;
    // Search matcher
    private searchMatcher: SelectRichSearchMatcher | null = null;
    private searchMatcherSetManually = false;
    private nativeSearchMethod: ((value: string) => number | null) | null = null;
    // State
    private value: FormValue = null;
    private dropdownInitialised = false;
    private isDropdownOpen = false;
    private dispatchInput = false;
    private initialised = false;

    constructor() {
        super();
        this.submitFormOnEnter = false;
    }

    static get styles(): CSSResult[] {
        return [vlResetStyles, vlIconStyles, vlGroupStyles, vlStackedStyles, vlSelectRichComponentStyles];
    }

    static get properties(): PropertyDeclarations {
        return {
            initialOptions: { type: Array, attribute: 'initial-options' },
            options: {
                type: Array,
                hasChanged: (value, oldValue) => {
                    if (value instanceof Array && oldValue instanceof Array) {
                        // We vergelijken de arrays
                        return JSON.stringify([...value]) !== JSON.stringify([...oldValue]);
                    } else {
                        return value !== oldValue;
                    }
                },
            },
            placeholder: { type: String },
            itemTemplate: { attribute: false },
            notDeletable: { type: Boolean, attribute: 'not-deletable' },
            multiple: { type: Boolean },
            search: { type: Boolean },
            position: { type: String },
            resultLimit: { type: Number, attribute: 'result-limit' },
            noResultsText: { type: String, attribute: 'no-results-text' },
            noChoicesText: { type: String, attribute: 'no-choices-text' },
            searchPlaceholder: { type: String, attribute: 'search-placeholder' },
            searchStrategy: { type: String, attribute: 'search-strategy' },
            value: {
                type: FormData,
                state: true,
                hasChanged: (value, oldValue) => this.compareValue(oldValue, value),
            },
        };
    }

    static compareValue = (value: unknown, oldValue: unknown) => {
        if (value instanceof FormData && oldValue instanceof FormData) {
            // We vergelijken de letterlijke inhoud van de entries van dit FormData object, omdat default FormData vergelijking niet voldoet
            return JSON.stringify([...value.entries()]) !== JSON.stringify([...oldValue.entries()]);
        } else {
            return value !== oldValue;
        }
    };

    connectedCallback() {
        super.connectedCallback();

        if (this.initialised) {
            this.indexOptions();
            this.choices = new Choices(this.validationTarget!, this.getChoicesConfig());
            this.initialOptions = structuredClone(this.options);
        }

        this.addEventListener('keydown', this.onKeyDownCapture, { capture: true });
    }

    async firstUpdated(changedProperties: Map<string, unknown>) {
        super.firstUpdated(changedProperties);

        this.indexOptions();
        this.choices = new Choices(this.validationTarget!, this.getChoicesConfig());
        this.initialOptions = structuredClone(this.options);
    }

    private callbackOnInit = async (): Promise<void> => {
        this.getChoicesElement()?.addEventListener('click', this.onClickChoices);
        this.internals.labels[0]?.addEventListener('click', this.onClickChoices);
        this.getChoicesElement()?.addEventListener('showDropdown', () => {
            const dropdownElement = this.getChoicesElement()?.querySelector('.vl-select__list--dropdown');
            if (dropdownElement && !this.dropdownInitialised) {
                dropdownElement.setAttribute('role', 'group');
                dropdownElement.setAttribute('id', 'vl-select__list');
                this.dropdownInitialised = true;
            }
            this.isDropdownOpen = true;
        });
        this.getChoicesElement()?.addEventListener('hideDropdown', () => {
            this.isDropdownOpen = false;
        });

        this.setChoicesInputAttributes();
        this.updateDescribedBy();

        await Promise.resolve();

        // Fix voor required validator
        if (!this.value) {
            this.setValue(null);
        }

        // Fix voor Choices.js search event dat niet afgevuurd wordt als de search value verwijderd wordt.
        this.choices?.input?.element?.addEventListener('input', this.onSearchInput);

        // Installeer de search wrapper die dynamisch de juiste matcher gebruikt
        this.installSearchWrapper();

        this.initialised = true;
    };

    updated(changedProperties: Map<string, unknown>) {
        super.updated(changedProperties);

        if (!this.choices) {
            return;
        }

        // De combobox komt uit Choices.js, niet uit de Lit-template, dus aria-describedby kan er niet
        // declaratief op gebonden worden. De native select is verborgen en krijgt nooit focus.
        this.updateDescribedBy();

        if (changedProperties.has('options')) {
            this.indexOptions();
            if (this.choices.initialised) {
                this.choices.clearStore();
                this.choices.setChoices(this.options, 'value', 'label', true);
                this.updateSelectedOptions(this.options);
            }
            // Guard: programmatische options-update mag geen vl-input triggeren
            this.dispatchInput = false;
            if (VlSelectRichComponent.compareValue(this.value, changedProperties.has('value'))) {
                this.value = this.collectFormData();
            }
        }

        if (changedProperties.has('value')) {
            const detail = { value: this.getSelected() };
            this.setValue(this.value);
            this.dispatchEvent(new CustomEvent('vl-change', { bubbles: true, composed: true, detail }));
            if (this.dispatchInput) {
                this.dispatchEvent(new CustomEvent('vl-input', { bubbles: true, composed: true, detail }));
                this.dispatchInput = false;
            }
            if (this.validity.valid) {
                this.dispatchEventIfValid(detail);
            }
        }

        if (changedProperties.has('disabled')) {
            if (this.disabled) {
                this.choices.disable();
            } else {
                this.choices.enable();
            }
            // Choices.js hergebruikt de bestaande item-elementen bij disable()/enable().
            this.getChoicesElement()
                ?.querySelectorAll<HTMLElement>('[data-item]')
                .forEach((item) => this.setOptionRole(item));
        }

        if (changedProperties.has('error')) {
            (this.internals as ElementInternals).setValidity({ customError: this.error }, 'custom-error');
        }

        if (changedProperties.has('resultLimit')) {
            this.choices.config.searchResultLimit = this.resultLimit;
        }

        if (changedProperties.has('searchStrategy')) {
            const isInitialStrategy = changedProperties.get('searchStrategy') === undefined;
            if (!isInitialStrategy || !this.searchMatcherSetManually) {
                // Update de matcher - de wrapper zal automatisch de juiste gebruiken
                this.searchMatcher = getSearchMatcher(this.searchStrategy);
            }
        }
    }

    disconnectedCallback() {
        super.disconnectedCallback();

        this.getChoicesElement()?.removeEventListener('click', this.onClickChoices);
        this.internals.labels[0]?.removeEventListener('click', this.onClickChoices);
        this.choices?.input?.element?.removeEventListener('input', this.onSearchInput);
        this.choices?.destroy();

        this.removeEventListener('keydown', this.onKeyDownCapture, { capture: true });
    }

    render(): TemplateResult {
        const classes = {
            'vl-select': !this.multiple,
            'vl-multiselect': this.multiple,
            'vl-select--disabled': this.disabled,
            'vl-select--error': this.isInvalid || this.error,
            'vl-select--success': this.success,
        };

        return html`
            <select
                id=${this.id || nothing}
                name=${this.name || nothing}
                class=${classMap(classes)}
                aria-label=${this.label || nothing}
                aria-invalid=${this.isInvalid || nothing}
                ?required=${this.required}
                ?disabled=${this.disabled}
                ?error=${this.error}
                ?multiple=${this.multiple}
                @addItem=${this.onChange}
                @removeItem=${this.onChange}
            ></select>
            ${this.renderDescription()}
        `;
    }

    get validationTarget(): HTMLSelectElement | null | undefined {
        return this.shadowRoot?.querySelector('select');
    }

    /**
     * Reset de form control naar de initiële staat.
     */
    resetFormControl() {
        super.resetFormControl();

        this.choices?.clearStore();
        this.choices?.setChoices(this.options, 'value', 'label', true);
        this.updateSelectedOptions(this.initialOptions);
        this.dispatchInput = false;
        this.value = this.collectFormData();
    }

    /**
     * Vervangt de huidige opties van de select.
     * @param options
     */
    setOptions(options: SelectRichOption[]): void {
        if (!options || !options.length) {
            return;
        }
        this.options = structuredClone(options);
    }

    /**
     * Registreert een custom search matcher voor het zoeken in de opties.
     * Gebruik null om terug te keren naar het native Choices.js gedrag.
     * @param matcher - De search matcher functie die gebruikt moet worden, of null voor native gedrag
     * @example
     * ```typescript
     * import { exactAndMatcher } from './vl-select-rich.search-matchers';
     * selectRichComponent.setSearchMatcher(exactAndMatcher);
     * // Of terug naar native gedrag:
     * selectRichComponent.setSearchMatcher(null);
     * ```
     */
    setSearchMatcher(matcher: SelectRichSearchMatcher | null): void {
        this.searchMatcher = matcher;
        this.searchMatcherSetManually = true;
        // De wrapper functie zal automatisch de juiste matcher gebruiken
    }

    /**
     * Update de opties van de select met de opgegeven opties.
     * @param options
     */
    updateSelectedOptions(options: SelectRichOption[]): void {
        const selectedValues = options.filter((option) => option.selected).map((option) => option.value);
        const unselectedValues = options.filter((option) => !option.selected).map((option) => option.value);
        this.removeSelectionByValue(unselectedValues);
        this.selectByValue(selectedValues);
    }

    /**
     * Stelt de geselecteerde optie(s) in op basis van de opgegeven waarde(s).
     * @param value
     */
    setSelectedValues(value: string | string[]): void {
        this.removeAllSelections();
        this.selectByValue(value);
        // Werk de reactive property bij zodat updated() draait en vl-change consistent afgevuurd wordt
        // (selectByValue/removeAllSelections muteren enkel de ElementInternals-laag).
        this.dispatchInput = false;
        this.value = this.collectFormData();
    }

    getSelected(): string | string[] | null {
        return this.multiple ? this.getSelectedValues() : this.getSelectedValues()[0] || null;
    }

    /**
     * Selecteert 1 of meerdere keuzes op basis van de opgegeven waarde(s).
     * @param value
     */
    selectByValue(value: string | string[]): void {
        if (!this.choices) {
            return;
        }
        this.choices.setChoiceByValue(value);
        this.dispatchInput = false;
        this.setValue(this.collectFormData());
    }

    /**
     * Deselecteert 1 of meerdere keuzes op basis van de opgegeven waarde(s).
     * @param value
     */
    removeSelectionByValue(value: string | string[]): void {
        if (!this.choices) {
            return;
        }

        if (Array.isArray(value)) {
            value.forEach((val) => this.choices!.removeActiveItemsByValue(val));
        } else {
            this.choices.removeActiveItemsByValue(value);
        }
        this.dispatchInput = false;
        this.setValue(this.collectFormData());
    }

    /**
     * Verwijdert alle selecties.
     */
    removeAllSelections(): void {
        if (!this.choices) {
            return;
        }

        this.choices.removeActiveItems();
        this.dispatchInput = false;
        this.setValue(this.collectFormData());
    }

    protected onKeydown(event: KeyboardEvent) {
        // de keyboard-events mogen niet buiten deze component bubbelen
        // om te vermijden dat - bij integratie in bvb. de tabs - navigeren met de pijltjes een tab wissel veroorzaakt
        event.stopPropagation();
        super.onKeydown(event);
    }

    private setChoicesInputAttributes(): void {
        const inputElement =
            this.choices?.input?.element ||
            this.shadowRoot?.querySelector<HTMLInputElement>('input.vl-input-field');
        if (inputElement) {
            inputElement.setAttribute('type', 'text');
            inputElement.classList.add('vl-input-field', 'vl-input-field-cloned');
            inputElement.setAttribute('autocomplete', 'off');
            inputElement.setAttribute('autocapitalize', 'off');
            inputElement.setAttribute('spellcheck', 'false');
            inputElement.setAttribute('role', 'textbox');
            inputElement.setAttribute('aria-autocomplete', 'list');
            inputElement.setAttribute('aria-label', 'zoek item');
        }
    }

    private updateDescribedBy(): void {
        const ids = this.describedByIds;

        [this.getChoicesElement(), this.choices?.input?.element].forEach((element) => {
            if (typeof ids === 'string') {
                element?.setAttribute('aria-describedby', ids);
            } else {
                element?.removeAttribute('aria-describedby');
            }
        });
    }

    private getSelectedValues(): string[] {
        const selectedOptions = (this.validationTarget! as HTMLSelectElement).selectedOptions;
        return (
            Array.from(selectedOptions)
                // Filter placeholders en niet-geselecteerde opties eruit
                .filter((option) => option.value && option.hasAttribute('selected'))
                .map((option) => option.value)
        );
    }

    private collectFormData(): FormData | FormValue {
        const name = this.name || this.id;
        const selectedValues = this.getSelectedValues();
        return selectedValues?.length
            ? selectedValues.reduce((formData: FormData, string, currentIndex) => {
                  // eslint-disable-next-line @typescript-eslint/no-unused-expressions
                  currentIndex ? formData.append(name, string) : formData.set(name, string);
                  return formData;
              }, new FormData())
            : null;
    }

    private indexOptions(): void {
        this.optionsByValue = new Map(
            this.options
                .flatMap((option) => (option.choices?.length ? (option.choices as SelectRichOption[]) : [option]))
                .map((option) => [String(option.value), option])
        );
    }

    private renderItemTemplate(itemElement: HTMLElement, contentHost: HTMLElement, data: SelectRichOption): void {
        const original = this.optionsByValue.get(String(data.value));
        itemElement.classList.add('vl-select__item--rich');
        contentHost.replaceChildren();
        render(this.itemTemplate!(original ? { ...original, ...data } : data), contentHost);
    }

    // De verwijderknop is de option zolang ze zichtbaar is. Bij een disabled select en bij de placeholder
    // is ze display: none en valt ze uit de accessibility tree; dan moet het item zelf de option zijn.
    private setOptionRole(item: HTMLElement): void {
        const removeButton = item.querySelector<HTMLElement>('.vl-pill__close');
        if (!removeButton || this.disabled || item.classList.contains('vl-select__placeholder')) {
            item.setAttribute('role', 'option');
            removeButton?.removeAttribute('role');
            return;
        }

        removeButton.setAttribute('role', 'option');
        item.removeAttribute('role');
    }

    private getChoicesElement(): HTMLElement | null {
        return this.shadowRoot?.querySelector('.js-vl-select') as HTMLElement | null;
    }

    private getChoicesConfig(): Partial<Options> {
        return {
            callbackOnInit: this.callbackOnInit,
            shouldSort: false,
            removeItemButton: !this.notDeletable,
            removeItems: !this.notDeletable,
            searchEnabled: this.search,
            placeholder: !!this.placeholder,
            placeholderValue: this.placeholder,
            position: this.position,
            noResultsText: this.noResultsText,
            searchResultLimit: this.resultLimit,
            noChoicesText: this.noChoicesText,
            searchPlaceholderValue: this.searchPlaceholder,
            searchFields,
            shadowRoot: this.shadowRoot,
            classNames: {
                ...Choices.defaults.allOptions.classNames,
                containerOuter: 'js-vl-select',
                containerInner: 'vl-select__inner',
                input: 'vl-input-field',
                inputCloned: 'vl-input-field-cloned',
                list: 'vl-select__list',
                listItems: 'vl-select__list--multiple',
                listSingle: 'vl-select__list--single',
                listDropdown: ['vl-select__list', 'vl-select__list--dropdown'],
                item: 'vl-select__item',
                itemSelectable: 'vl-select__item--selectable',
                itemDisabled: 'vl-select__item--disabled',
                itemChoice: 'vl-select__item--choice',
                placeholder: 'vl-select__placeholder',
                group: 'vl-select__group',
                groupHeading: 'vl-select__heading',
                button: 'vl-select__button',
                description: 'vl-select__option-subtitle',
            },
            callbackOnCreateTemplates: (template, escapeForTemplate) => {
                return {
                    containerOuter: () => {
                        return template(
                            `
                            <div
                                class="js-vl-select vl-icon--nav-down"
                                data-type="${this.multiple ? 'select-multiple' : 'select-one'}"
                                ${this.search ? 'aria-autocomplete="list"' : ''}
                                part="vl-select-rich__combobox"
                                role="combobox"
                                aria-haspopup="true"
                                aria-expanded=${this.isDropdownOpen ? 'true' : 'false'}
                                tabindex="0"
                                aria-controls="vl-select__list"
                                aria-label="${
                                    this.multiple ? 'selecteer één of meerdere opties' : 'selecteer één optie'
                                }"
                            ></div>
                            `
                        ) as HTMLDivElement;
                    },
                    item: (_config: Partial<Options>, data: SelectRichOption) => {
                        const label = escapeForTemplate(false, data.label ?? '');
                        if (this.notDeletable) {
                            const notDeletableElement = template(`
                            <div class="vl-select__item
                                ${data.highlighted ? 'is-highlighted' : 'vl-select__item--selectable'}
                                ${this.multiple ? 'vl-pill' : ''}
                                ${data.placeholder ? 'vl-select__placeholder' : ''}"
                                role="option"
                                data-item
                                data-id="${data.id}"
                                data-value="${data.value}"
                                ${data.disabled ? 'aria-disabled="true"' : ''}
                            >
                                ${label}
                            </div>
                        `) as HTMLDivElement;

                            return notDeletableElement;
                        }

                        const removeButton = data.disabled
                            ? ''
                            : `<button type="button"
                                     class="vl-pill__close ${
                                         !this.multiple ? 'vl-icon vl-icon--close' : ''
                                     }" data-button aria-label="verwijder ${label}">
                                        ${
                                            this.multiple
                                                ? `<span class="vl-pill__close__icon vl-icon vl-icon--close" aria-hidden="true"></span>`
                                                : ''
                                        }
                                    </button>`;

                        const element = template(
                            `<div class="
                                    vl-select__item
                                    ${data.highlighted ? 'is-highlighted' : ''}
                                    ${!data.disabled ? 'vl-select__item--selectable' : ''}
                                    ${this.multiple ? 'vl-pill' : ''}
                                    ${data.placeholder ? 'vl-select__placeholder' : ''}"
                                    data-item
                                    data-id="${data.id}"
                                    data-value="${data.value}"
                                    ${data.disabled ? 'aria-disabled="true"' : 'data-deletable'}
                                >
                                    <span>${label}</span>
                                    ${removeButton}
                                </div>`
                        ) as HTMLDivElement;

                        this.setOptionRole(element);

                        return element;
                    },
                    choice: (
                        config: Partial<Options>,
                        data: ChoiceFull,
                        selectText: string,
                        groupName?: string
                    ) => {
                        const element = Choices.defaults.templates.choice(
                            config as Parameters<typeof Choices.defaults.templates.choice>[0],
                            data,
                            selectText,
                            groupName
                        );

                        if (this.itemTemplate && !data.placeholder) {
                            this.renderItemTemplate(element, element, data);
                        }

                        return element;
                    },
                    itemList: () =>
                        template(
                            `<div class="vl-input-field ${
                                !this.multiple ? '' : 'vl-select__list--multiple'
                            }" role="listbox"></div>`
                        ) as HTMLDivElement,
                    choiceList: () =>
                        template(
                            `<div class="vl-select__list" role="listbox" aria-label="item lijst" tabindex="0"></div>`
                        ) as HTMLDivElement,
                };
            },
        };
    }

    /**
     * Event handler voor addItem/removeItem events van Choices.js — vuurt alleen bij echte
     * gebruikersinteractie (selecteren of verwijderen via UI).
     * @private
     */
    private onChange() {
        this.dispatchInput = true;
        this.value = this.collectFormData();
    }

    private onClickChoices = () => {
        if (!this.disabled) {
            this.choices?.showDropdown();
        }
    };

    private onSearchInput = (event: Event) => {
        const value = (event?.target as HTMLInputElement)?.value;
        this.dispatchEvent(new CustomEvent('vl-select-search', { bubbles: true, composed: true, detail: { value } }));
    };

    private onKeyDownCapture = (e: KeyboardEvent) => {
        // Don't open the dropdown or trigger actions when modifier keys are pressed,
        // to allow for keyboard shortcuts in combination with Ctrl, Alt or Meta (Command or Windows)
        if (e.ctrlKey || e.altKey || e.metaKey) {
            e.stopImmediatePropagation(); // prevents Choices from seeing it
            return;
        }

        this.keepDisabledItemsOnDeleteKey(e);
    };

    private keepDisabledItemsOnDeleteKey(e: KeyboardEvent): void {
        const choices = this.choices;
        if (
            !choices?.config.removeItems ||
            (e.key !== 'Backspace' && e.key !== 'Delete') ||
            !choices.input.isFocussed ||
            (e.composedPath()[0] as HTMLInputElement).value
        ) {
            return;
        }

        const items = choices.getValue() as EventChoice | EventChoice[];
        if (!Array.isArray(items)) {
            return;
        }

        const highlightedItems = items.filter((item) => item.highlighted);
        highlightedItems.filter((item) => item.disabled).forEach((item) => choices.unhighlightItem(item));

        const itemsToRemove = highlightedItems.length ? highlightedItems : items.slice(-1);
        if (itemsToRemove.length && itemsToRemove.every((item) => item.disabled)) {
            e.preventDefault();
            e.stopImmediatePropagation();
        }
    }

    /**
     * Installeert een wrapper functie die dynamisch tussen native en custom search schakelt.
     * Deze wrapper blijft altijd aanwezig en roept de juiste matcher aan op basis van searchMatcher.
     */
    private installSearchWrapper(): void {
        if (!this.choices) {
            return;
        }

        // Sla de originele native search methode op
        this.nativeSearchMethod = (this.choices as any)._searchChoices.bind(this.choices);

        // Installeer een permanente wrapper die dynamisch de juiste matcher gebruikt
        (this.choices as any)._searchChoices = (value: string) => {
            // Als er een custom matcher is, gebruik die
            if (this.searchMatcher) {
                return this.searchMatcher(this.choices!, value, (optionValue) => this.optionsByValue.get(optionValue));
            }
            // Anders gebruik de native Choices.js methode
            return this.nativeSearchMethod!(value);
        };
    }
}

declare global {
    interface HTMLElementTagNameMap {
        'vl-select-rich': VlSelectRichComponent;
    }
}
