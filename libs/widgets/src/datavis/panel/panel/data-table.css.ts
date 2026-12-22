import { css, CSSResult } from 'lit';

export const dataTableStyles: CSSResult = css`
    .vl-table .numeric {
        text-align: right;
        font-variant-numeric: tabular-nums;
    }

    .pager {
        display: block;
        margin-top: var(--vl-spacing--small);
    }

    .gap-note {
        display: block;
        margin: var(--vl-spacing--xsmall) 0;
    }
`;
