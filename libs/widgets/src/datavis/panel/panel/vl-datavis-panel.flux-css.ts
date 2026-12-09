import { css, CSSResult } from 'lit';

export const vlPanelFluxStyles: CSSResult = css`
    :host {
        display: block;
    }

    figure {
        margin: 0;
        display: flex;
        flex-direction: column;
        /* Eén ritme tussen kop, controls en grafiek: dicht genoeg om als één blok te lezen. */
        gap: var(--vl-spacing--small);
    }

    /* Kop links, controls rechts bovenaan, zoals de werkbalk van een grafiek. Een raster van twee rijen: de kop en de
       controls delen de eerste rij, de ondertitel krijgt de tweede over de volle breedte. Op een smal scherm loopt de
       kop door over meer regels; zo kost de werkbalk nooit een eigen rij. De figcaption neemt het raster over
       (subgrid): de DOM-volgorde blijft kop, ondertitel, controls, ook voor de schermlezer. */
    .header {
        display: grid;
        grid-template-columns: minmax(0, 1fr) auto;
        grid-template-rows: auto auto;
        column-gap: var(--vl-spacing--normal);
    }

    figcaption {
        display: grid;
        grid-column: 1 / -1;
        grid-row: 1 / -1;
        grid-template-columns: subgrid;
        grid-template-rows: subgrid;
    }

    /* Veel eigen controls lopen door over meer regels, rechts uitgelijnd. */
    .controls {
        grid-column: 2;
        grid-row: 1;
        align-self: start;
        display: flex;
        flex-wrap: wrap;
        justify-content: flex-end;
        align-items: center;
        gap: var(--vl-spacing--xsmall);
    }

    /* De uitklapblokken onder elkaar, zonder ruimte ertussen: elk blok heeft een lijn erboven (explanationStyles). */
    .explanations {
        display: flex;
        flex-direction: column;
    }

    /* Schermvullend: het hele panel met zijn uitleg, en de grafiek krijgt de hoogte van het scherm. De hoogte gaat
       als custom property naar de grafiek: die erft door de slot heen tot in de shadow DOM van de grafiek. */
    :host(:fullscreen) {
        overflow: auto;
        padding: var(--vl-spacing--medium);
        background-color: var(--vl-color--background-default);
        --vl-chart-height: 70vh;
    }

    slot[name='title'] {
        display: block;
        grid-column: 1;
        grid-row: 1;
    }

    /* Over de volle breedte, ook onder de controls. */
    slot[name='subtitle'] {
        display: block;
        grid-column: 1 / -1;
        grid-row: 2;
    }

    /* Op de ondertitel zelf: zonder ondertitel geen witruimte. Grijs, ook als er geen vl-text annotation staat. */
    ::slotted([slot='subtitle']),
    .source-subtitle {
        margin-top: var(--vl-spacing--xxsmall);
        color: var(--vl-color--text-subtle);
    }

    /* Laatst bijgewerkt en de voetnoot lezen als één blok met de bron erboven. */
    .notes {
        display: flex;
        flex-direction: column;
        gap: var(--vl-spacing--xxsmall);
    }

    .notes[hidden] {
        display: none;
    }

    /* Grijs zoals de bron erboven, ook zonder vl-text annotation. */
    ::slotted([slot='footnote']),
    .last-updated {
        color: var(--vl-color--text-subtle);
    }
`;
