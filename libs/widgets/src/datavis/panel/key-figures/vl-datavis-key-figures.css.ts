import { vlVisuallyHiddenMixin } from '@domg-wc/styles';
import { css, CSSResult } from 'lit';

export const vlDatavisKeyFiguresStyles: CSSResult = css`
    :host {
        display: block;
        container-type: inline-size;
        color: var(--vl-color--text-default);
    }

    dl,
    dd {
        margin: 0;
    }

    .visually-hidden {
        ${vlVisuallyHiddenMixin()};
    }

    .key-figures:not(.tiles) {
        display: flex;
        flex-direction: column;
        gap: var(--vl-spacing--xsmall);
        border-block: 1px solid var(--vl-color--border-default);
        padding-block: var(--vl-spacing--small);
        font-size: var(--vl-font-size--small);
    }

    .key-figures:not(.tiles) .number {
        font-weight: 500;
    }

    .key-figures:not(.tiles) dl {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        align-items: baseline;
        gap: var(--vl-spacing--xxsmall) var(--vl-spacing--normal);
    }

    .key-figures:not(.tiles) .figure {
        display: flex;
        flex-wrap: wrap;
        align-items: baseline;
        gap: var(--vl-spacing--xxsmall);
    }

    dt,
    .unit,
    .detail {
        color: var(--vl-color--text-subtle);
    }

    .tiles .group + .group {
        margin-top: var(--vl-spacing--small);
    }

    .tiles .series-name {
        display: block;
        margin-bottom: var(--vl-spacing--xxsmall);
    }

    .tiles dl {
        display: grid;
        grid-auto-columns: minmax(0, 1fr);
        grid-auto-flow: column;
        border: 1px solid var(--vl-color--border-default);
        padding-block: var(--vl-spacing--small);
    }

    .tiles .figure {
        display: flex;
        flex-direction: column;
        align-items: center;
        padding-inline: var(--vl-spacing--small);
        text-align: center;
    }

    .tiles .figure + .figure {
        border-left: 1px solid var(--vl-color--border-default);
    }

    .tiles .value {
        order: -1;
    }

    .tiles .number {
        font-size: var(--vl-font-size--xxlarge);
        font-weight: 500;
        line-height: 1.2;
    }

    /* Smal: de tegels onder elkaar, met een lijn erboven. */
    @container (max-width: 500px) {
        .tiles dl {
            grid-auto-flow: row;
            padding-block: 0;
        }

        .tiles .figure {
            padding-block: var(--vl-spacing--xsmall);
        }

        .tiles .figure + .figure {
            border-left: 0;
            border-top: 1px solid var(--vl-color--border-default);
        }
    }
`;
