import { BaseLitElement, webComponent } from '@domg-wc/common';
import { css, CSSResult, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import type { ChartReference } from '../../layouts/reference-lines';
import { chartReferenceDefaults } from './vl-chart-reference.defaults';

/** Een referentielijn binnen de grafiek, bv. een norm of streefwaarde. */
@webComponent('vl-chart-reference')
export class VlChartReferenceComponent extends BaseLitElement {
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
    /** De waarde op de waarde/y-as in de eenheid van de data. */
    @property({ type: Number, reflect: true, useDefault: true }) value = chartReferenceDefaults.value;
    /** Naam of uitleg van de waarde, bv. "Vlaamse streefwaarde". */
    @property({ reflect: true, useDefault: true }) label = chartReferenceDefaults.label;
    /** `true`: De waarde/y-as rekt uit tot de lijn en tekst in beeld zijn.
     * `false`: transformeert de referentielijn naar een string boven de
     * grafiek als notitie*/
    @property({ type: Boolean, attribute: 'extend-axis', reflect: true, useDefault: true }) extendAxis =
        chartReferenceDefaults.extendAxis;

    render(): typeof nothing {
        return nothing;
    }
}

export function readReferenceTags(host: Element): ChartReference[] {
    const references = Array.from(host.querySelectorAll(':scope > vl-chart-reference'), (element) => ({
        value: Number(element.getAttribute('value') ?? NaN),
        label: element.getAttribute('label') ?? '',
        extendsAxis: element.hasAttribute('extend-axis'),
    }));
    const valid = references.filter((reference) => Number.isFinite(reference.value));
    if (valid.length < references.length) {
        console.warn(
            `<${host.localName}>: een vl-chart-reference zonder geldig attribuut 'value' wordt niet getekend.`,
        );
    }
    return valid;
}
