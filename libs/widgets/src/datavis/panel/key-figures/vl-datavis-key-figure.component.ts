import { BaseLitElement, webComponent } from '@domg-wc/common';
import { css, CSSResult, nothing, type ReactiveController, type ReactiveElement } from 'lit';
import { property } from 'lit/decorators.js';
import { readReferenceTags } from '../../chart/chart-reference/vl-chart-reference.component';
import type { ChartReference } from '../../layouts/reference-lines';
import { keyFigureDefaults, KEY_FIGURE_TYPES, type KeyFigureType } from './vl-datavis-key-figures.defaults';

/**
 * Configuratietag voor één kerncijfer in `vl-datavis-key-figures`:
 * berekend via `type` of als vast getal via `value` (bijv. een jaargemiddelde)
 *
 * @slot - Een `vl-chart-reference` bij een vast getal om het gemiddelde mee te vergelijken.
 */
@webComponent('vl-datavis-key-figure')
export class VlDatavisKeyFigureComponent extends BaseLitElement {
    static get styles(): CSSResult[] {
        return [
            css`
                :host {
                    display: none;
                }
            `,
        ];
    }

    // --- attributes
    /** Berekent `maximum` (hoogste waarde en moment) of `average` uit de reeksen. */
    @property({ reflect: true, useDefault: true }) type = keyFigureDefaults.type;
    /** Vast referentiegetal in de data-eenheid, gebruikt wanneer `type` niet is gezet. */
    @property({ type: Number, reflect: true, useDefault: true }) value = keyFigureDefaults.value;
    /** Label boven het cijfer (verplicht bij `value`; overschrijft het standaardlabel bij `type`). */
    @property({ reflect: true, useDefault: true }) label = keyFigureDefaults.label;

    render(): typeof nothing {
        return nothing;
    }
}

export type KeyFigureTag =
    | { type: KeyFigureType; label?: string }
    | { value: number; label: string; reference?: ChartReference };

const ATTRIBUTES = ['type', 'value', 'label'];

const DEFAULT_TAGS: KeyFigureTag[] = [{ type: 'maximum' }, { type: 'average' }];

export function readKeyFigureTags(host: Element): KeyFigureTag[] {
    const elements = Array.from(host.querySelectorAll(':scope > vl-datavis-key-figure'));
    if (elements.length === 0) return DEFAULT_TAGS;
    return elements.flatMap((element): KeyFigureTag[] => {
        const label = element.getAttribute('label') || undefined;
        const type = element.getAttribute('type');
        if (type !== null) {
            if ((KEY_FIGURE_TYPES as readonly string[]).includes(type)) return [{ type: type as KeyFigureType, label }];
            console.warn(`<${element.localName}>: onbekend type "${type}". Kies uit: ${KEY_FIGURE_TYPES.join(', ')}.`);
            return [];
        }
        const value = Number(element.getAttribute('value') ?? NaN);
        if (!Number.isFinite(value) || !label) {
            console.warn(`<${element.localName}>: geef een \`type\`, of een \`value\` met een \`label\`.`);
            return [];
        }
        const [reference] = readReferenceTags(element);
        return [{ value, label, reference }];
    });
}

/** Leest `vl-datavis-key-figure`-tags en herleest bij wijzigingen aan de
 *  tags of geneste referenties. */
export class KeyFigureTagsController implements ReactiveController {
    tags: KeyFigureTag[] = DEFAULT_TAGS;

    #host: ReactiveElement;
    #observer = new MutationObserver(() => this.#read());

    constructor(host: ReactiveElement) {
        this.#host = host;
        this.#host.addController(this);
    }

    hostConnected(): void {
        this.#read();
        this.#observer.observe(this.#host, {
            childList: true,
            subtree: true,
            attributes: true,
            attributeFilter: [...ATTRIBUTES, 'extend-axis'],
        });
    }

    hostDisconnected(): void {
        this.#observer.disconnect();
    }

    #read(): void {
        this.tags = readKeyFigureTags(this.#host);
        this.#host.requestUpdate();
    }
}

declare global {
    interface HTMLElementTagNameMap {
        'vl-datavis-key-figure': VlDatavisKeyFigureComponent;
    }
}
