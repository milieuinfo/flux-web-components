import { vlFocusOutlineMixin } from '@domg-wc/styles';
import { css, CSSResult, unsafeCSS } from 'lit';
import { vlHeading5 } from '../../atom/heading-style/vl-heading-style.css';

const borderWidth = '1px';
const borderLeftWidth = '0.5rem';

const styles: CSSResult = css`
    /* Doormat styles (gebaseerd op DV _doormat.scss) */

    .vl-doormat {
        /* Shadow DOM erft de globale box-sizing reset niet — zet expliciet border-box
           zodat padding en border meegeteld worden in de hoogte (o.a. bij full-height). */
        box-sizing: border-box;
        display: flex;
        position: relative;
        padding: var(--vl-spacing--small) var(--vl-spacing--normal);
        background-color: var(--vl-color--background);
        font-family: var(--vl-font);
        word-break: break-word;
        border: ${unsafeCSS(borderWidth)} solid var(--vl-color--border);
        align-items: flex-start;

        &:before,
        .vl-doormat__graphic-wrapper:before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            background-color: var(--vl-color--accent);
            width: ${unsafeCSS(borderLeftWidth)};
            height: 100%;
        }

        &:hover,
        &:focus-within {
            .vl-doormat__link {
                text-decoration: underline;
            }

            .vl-doormat__graphic {
                transform: scale(1.05);
            }
        }

        .vl-doormat__title {
            ${vlHeading5}
        }

        .vl-doormat__link {
            display: inline;
            text-decoration: none;

            &:focus {
                outline: none;
            }

            /* Het klikvlak beslaat de hele kaart, met de rand erbij. Bewust zonder z-index: een shadow root is geen
               stacking context, dus een z-index zou het klikvlak boven bv. een sticky header van de pagina leggen. */
            &::after {
                content: '';
                position: absolute;
                inset: -${unsafeCSS(borderWidth)};
            }

            /* De focusrand staat op het klikvlak en niet op .vl-doormat:focus-within: WebKit herberekent de stijl
               van de kaart zelf niet altijd wanneer de link de focus krijgt. */
            &:focus::after {
                ${vlFocusOutlineMixin()}
            }
        }

        .vl-doormat__text {
            color: var(--vl-color--text);
            margin-top: var(--vl-spacing--xsmall);
        }

        .vl-doormat__image {
            max-width: 15rem;
            margin-left: var(--vl-spacing--small);
            order: 2;
        }

        &.vl-doormat--alt {
            background-color: var(--vl-color--background-alt);
        }

        &.vl-doormat--graphic {
            flex-direction: column;
        }

        .vl-doormat__graphic-wrapper {
            display: flex;
            position: relative;
            overflow: hidden;
            width: calc(100% + (var(--vl-spacing--normal) + ${unsafeCSS(borderWidth)}) * 2);
            margin-left: calc(
                (var(--vl-spacing--small) + ${unsafeCSS(borderLeftWidth)} + ${unsafeCSS(borderWidth)}) * -1
            );
            margin-top: calc((var(--vl-spacing--small) + ${unsafeCSS(borderWidth)}) * -1);
            margin-bottom: var(--vl-spacing--small);

            &:before {
                background-color: var(--vl-color--doormat-background);
                width: calc(${unsafeCSS(borderLeftWidth)} + ${unsafeCSS(borderWidth)});
                z-index: 2;
                /* De strook ligt boven het klikvlak; een klik erop moet de link bereiken. */
                pointer-events: none;
            }
        }

        .vl-doormat__graphic {
            display: block;
            width: 100%;
            transition: transform 0.2s;
        }

        .vl-doormat__external-icon {
            color: var(--vl-color--icon-subtle);
        }

        &.vl-doormat--full-height {
            height: 100%;
        }

        &.vl-doormat--no-text {
            .vl-doormat__title {
                margin-bottom: 0;
            }

            .vl-doormat__text {
                display: none;
            }
        }
    }
`;
export default styles;
