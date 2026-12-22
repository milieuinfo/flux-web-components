import { debounce, webComponent } from '@domg-wc/common';
import { VlSelectRichComponent, type SelectRichOption } from '@domg-wc/components/form';
import type { PropertyDeclarations } from 'lit';
import {
    createSensorThingsCatalogue,
    type MeasuringPoint,
    type MeasuringPointCatalogue,
} from '../../source/measuring-points';
import {
    MIN_SEARCH_LENGTH,
    SEARCH_HINTS,
    selectMeasuringPointDefaults,
} from './vl-datavis-select-measuring-point.defaults';

export const MEASURING_POINT_CHANGE_EVENT = 'vl-datavis-measuring-point-change';

export type VlMeasuringPointChangeEventDetail = MeasuringPoint;

// Voorkomt lokale Choices.js-filtering op de vorige lijst tijdens
// asynchroon zoeken.
const LEAVE_SEARCH_TO_SOURCE = () => null;

/** Een regel in de lijst die uitleg geeft en niet te kiezen is. */
function hint(label: string): SelectRichOption {
    return { value: '', label, disabled: true };
}

/**
 * Keuzelijst voor meetpunten op naam (standaard via SensorThings 1.0/1.1, of via `catalogue`).
 *
 * @fires vl-datavis-measuring-point-change - Wanneer een meetpunt is gekozen (`detail: MeasuringPoint`).
 */
@webComponent('vl-datavis-select-measuring-point')
export class VlDatavisSelectMeasuringPointComponent extends VlSelectRichComponent {
    // --- attributes
    /** De service root van een SensorThings-server, bv. `https://iot.hamburg.de/v1.1`. */
    src = selectMeasuringPointDefaults.src;
    /** Hoeveel meetpunten de lijst hoogstens toont; is er meer, dan vraagt ze om verder te typen. */
    maxResults = selectMeasuringPointDefaults.maxResults;
    /** Een eigen bron van meetpunten, in plaats van `src`. */
    catalogue?: MeasuringPointCatalogue;

    // --- state
    #pointsBySrc = new Map<string, MeasuringPoint>();
    #search?: AbortController;
    #chosen = '';

    static get properties(): PropertyDeclarations {
        return {
            ...super.properties,
            src: { type: String },
            maxResults: { type: Number, attribute: 'max-results' },
            catalogue: { attribute: false },
        };
    }

    constructor() {
        super();
        this.placeholder = selectMeasuringPointDefaults.placeholder;
        this.search = true;
        this.searchPlaceholder = selectMeasuringPointDefaults.searchPlaceholder;
        // De lijst is leeg tot de bron antwoordt: zeg wat er nodig is in plaats van "geen opties". In `vl-select-rich`
        // 2.23.0 is dit veld private in TypeScript, maar een gewone Lit-property (`no-choices-text`).
        (this as unknown as { noChoicesText: string }).noChoicesText = SEARCH_HINTS.tooShort;
        this.setSearchMatcher(LEAVE_SEARCH_TO_SOURCE);
    }

    connectedCallback(): void {
        super.connectedCallback();
        this.addEventListener('vl-select-search', this.#debouncedSearch);
        this.addEventListener('vl-change', this.#onChange as EventListener);
    }

    disconnectedCallback(): void {
        super.disconnectedCallback();
        this.removeEventListener('vl-select-search', this.#debouncedSearch);
        this.removeEventListener('vl-change', this.#onChange as EventListener);
        this.#search?.abort();
    }

    updated(changedProperties: Map<string, unknown>): void {
        super.updated(changedProperties);
        if (changedProperties.has('searchStrategy')) this.setSearchMatcher(LEAVE_SEARCH_TO_SOURCE);
    }

    #debouncedSearch = debounce((events: CustomEvent<{ value?: string }>[]) => {
        void this.#searchPoints(events[0]?.detail?.value ?? '');
    }, 300);

    /** Breek lopende zoekopdrachten af zodat oudere antwoorden geen nieuwere overschrijven. */
    async #searchPoints(term: string): Promise<void> {
        this.#search?.abort();
        if (term.trim().length < MIN_SEARCH_LENGTH) {
            this.#showChoices([hint(SEARCH_HINTS.tooShort)]);
            return;
        }
        const catalogue = this.catalogue ?? (this.src ? createSensorThingsCatalogue(this.src) : undefined);
        if (!catalogue) return;
        const search = new AbortController();
        this.#search = search;
        this.#showChoices([hint(SEARCH_HINTS.searching)]);
        try {
            const { points, hasMore } = await catalogue.search(term, { limit: this.maxResults, signal: search.signal });
            if (search.signal.aborted) return;
            this.#pointsBySrc = new Map(points.map((point) => [point.src, point]));
            const choices: SelectRichOption[] = points.map((point) => ({ value: point.src, label: point.name }));
            if (choices.length === 0) choices.push(hint(this.getAttribute('no-results-text') ?? SEARCH_HINTS.none));
            if (hasMore) choices.push(hint(SEARCH_HINTS.more(this.maxResults)));
            this.#showChoices(choices);
        } catch (error) {
            if (search.signal.aborted) return;
            console.error(SEARCH_HINTS.failed, error);
            this.#showChoices([hint(SEARCH_HINTS.failed)]);
        }
    }

    /** Een antwoord dat aankomt nadat de lijst al weg is, toont niets meer. */
    #showChoices(choices: SelectRichOption[]): void {
        if (!this.isConnected || !this.choices?.initialised) return;
        this.choices.setChoices(choices, 'value', 'label', true);
    }

    #onChange = ({ detail }: CustomEvent<{ value: string | string[] | null }>) => {
        const src = typeof detail?.value === 'string' ? detail.value : '';
        const point = this.#pointsBySrc.get(src);
        if (!point) {
            this.#chosen = '';
            return;
        }
        if (src === this.#chosen) return;
        this.#chosen = src;
        this.dispatchEvent(
            new CustomEvent<VlMeasuringPointChangeEventDetail>(MEASURING_POINT_CHANGE_EVENT, {
                bubbles: true,
                composed: true,
                detail: point,
            }),
        );
    };
}

declare global {
    interface HTMLElementTagNameMap {
        'vl-datavis-select-measuring-point': VlDatavisSelectMeasuringPointComponent;
    }
}
