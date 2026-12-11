import { css, CSSResult } from 'lit';

export const vlControlBarFluxStyles: CSSResult = css`
    :host {
        display: flex;
        flex-wrap: wrap;
        justify-content: flex-end;
        align-items: center;
        gap: var(--vl-spacing--xsmall);
    }
`;
