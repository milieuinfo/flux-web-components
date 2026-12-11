import { vlMediaScreenSmall } from '@domg-wc/styles';
import { css, CSSResult } from 'lit';

export const vlTextStyles: CSSResult = css`
    /* zonder :not([hidden]) wint display: block van de [hidden]-regel van de browser */
    :host([max-lines]:not([hidden])) {
        display: block;
    }

    .vl-text {
        &.vl-text--success {
            color: var(--vl-color--success-text);
        }

        &.vl-text--warning {
            color: var(--vl-color--warning-text);
        }

        &.vl-text--error {
            color: var(--vl-color--error);
        }

        &.vl-text--bold {
            font-weight: 500;
        }

        &.vl-text--italic {
            font-style: italic;
        }

        &.vl-text--underline {
            text-decoration: underline;
        }

        &.vl-text--annotation {
            color: var(--vl-color--text-subtle);
        }

        &.vl-text--small {
            font-size: 1.4rem;
        }

        &.vl-text--max-lines {
            display: -webkit-box;
            -webkit-box-orient: vertical;
            overflow: hidden;
            /* break-word, niet anywhere: dat maakt de min-content-breedte in een flex item of tabelcel kleiner */
            overflow-wrap: break-word;
        }

        @media screen and (max-width: ${vlMediaScreenSmall}px) {
            &.vl-text--small {
                font-size: 1.3rem;
            }
        }
    }
`;
