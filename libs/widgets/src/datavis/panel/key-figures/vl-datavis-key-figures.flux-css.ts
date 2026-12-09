import { vlVisuallyHiddenMixin } from '@domg-wc/styles';
import { css, CSSResult } from 'lit';

export const vlKeyFiguresFluxStyles: CSSResult = css`
    /* Container: de tegels volgen de breedte van het panel. */
    :host {
        display: block;
        container-type: inline-size;
        color: var(--vl-color--text-default);
    }

    dl,
    dd {
        margin: 0;
    }

    .number {
        font-variant-numeric: tabular-nums;
    }

    .visually-hidden {
        ${vlVisuallyHiddenMixin()};
    }

    /* Compact: alles op één regel, die doorloopt op een smal scherm. */
    .key-figures:not(.tiles) {
        display: flex;
        flex-direction: column;
        gap: var(--vl-spacing--xxsmall);
    }

    .key-figures:not(.tiles) dl {
        display: flex;
        flex-wrap: wrap;
        align-items: baseline;
        gap: var(--vl-spacing--xxsmall) var(--vl-spacing--normal);
    }

    .key-figures:not(.tiles) .figure {
        display: flex;
        flex-wrap: wrap;
        align-items: baseline;
        gap: var(--vl-spacing--xxsmall);
    }

    .key-figures:not(.tiles) dt {
        color: var(--vl-color--text-subtle);
    }

    .key-figures:not(.tiles) .detail {
        color: var(--vl-color--text-subtle);
    }

    /* De periode staat al in de time-range erboven. */
    .key-figures:not(.tiles) .period {
        display: none;
    }

    /* Tegels: grote cijfers naast elkaar in één kader, met een lijn ertussen. */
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

    /* Het cijfer bovenaan, het begrip eronder: een schermlezer leest eerst het begrip. */
    .tiles .value {
        order: -1;
    }

    .tiles .number {
        font-size: var(--vl-font-size--xxlarge);
        font-weight: 500;
        line-height: 1.2;
    }

    .tiles dt,
    .tiles .unit,
    .tiles .detail {
        color: var(--vl-color--text-subtle);
    }

    /* Smal: de tegels onder elkaar, met een lijn erboven. */
    @container (max-width: 34rem) {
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
