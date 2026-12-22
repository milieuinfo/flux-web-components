import { css, CSSResult } from 'lit';

export const vlDatavisPanelStyles: CSSResult = css`
    :host {
        display: block;
    }

    figure {
        margin: 0;
        display: flex;
        flex-direction: column;
        gap: var(--vl-spacing--small);
    }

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

    .explanations {
        display: flex;
        flex-direction: column;
    }

    :host(:fullscreen) {
        overflow: auto;
        padding: var(--vl-spacing--medium);
        background-color: var(--vl-color--background-default);
        --vl-chart-height: 70vh;
    }

    .data-title {
        grid-column: 1;
        grid-row: 1;
    }

    .source-subtitle {
        grid-column: 1 / -1;
        grid-row: 2;
        margin-top: var(--vl-spacing--xxsmall);
        color: var(--vl-color--text-subtle);
    }

    .notes {
        display: flex;
        flex-direction: column;
        gap: var(--vl-spacing--xxsmall);
    }

    .notes[hidden] {
        display: none;
    }

    ::slotted([slot='footnote']),
    .last-updated {
        color: var(--vl-color--text-subtle);
    }
`;
