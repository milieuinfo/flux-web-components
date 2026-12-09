import { css, CSSResult } from 'lit';

export const dataTableStyles: CSSResult = css`
    /* Getallen rechts: zo staan eenheden, tientallen en decimalen onder elkaar. Met .vl-table ervoor, anders
       wint de tabelstijl van Flux (die zet elke cel links). */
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
