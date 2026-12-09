import type { ObservationRows } from './sensorthings';

/** Max aantal gecachte meetpunten over alle grafieken op de pagina (~32 MB; 2 jaar minuutdata voor 2 meetpunten). */
const MAX_CACHED_POINTS = 2_000_000;

/** LRU-cache voor opgehaalde observatiereeksen in het geheugen (vervalt bij paginaherlaad). */
export class ObservationCache {
    readonly #entries = new Map<string, ObservationRows>();
    #points = 0;

    constructor(readonly maxPoints = MAX_CACHED_POINTS) {}

    get(key: string): ObservationRows | undefined {
        const rows = this.#entries.get(key);
        if (rows) {
            this.#entries.delete(key);
            this.#entries.set(key, rows);
        }
        return rows;
    }

    set(key: string, rows: ObservationRows): void {
        if (rows.times.length > this.maxPoints) return;
        this.delete(key);
        this.#entries.set(key, rows);
        this.#points += rows.times.length;
        for (const [oldest] of this.#entries) {
            if (this.#points <= this.maxPoints) break;
            this.delete(oldest);
        }
    }

    delete(key: string): void {
        const rows = this.#entries.get(key);
        if (!rows) return;
        this.#entries.delete(key);
        this.#points -= rows.times.length;
    }

    clear(): void {
        this.#entries.clear();
        this.#points = 0;
    }

    get points(): number {
        return this.#points;
    }
}

export const observationCache = new ObservationCache();
