import { vlFocusOutlineMixin, vlVisuallyHiddenMixin } from '@domg-wc/styles';
import { css, CSSResult } from 'lit';

export const vlAutocompleteFluxStyles: CSSResult = css`
    :is(input[name='vl-autocomplete-1-input-name'][show-clear=''].vl-input-field) {
        padding-right: 3rem;

        &:hover {
            padding-right: 2.9rem;
        }

        &:hover:focus {
            padding-right: 3rem;
        }
    }

    .flux-autocomplete__status,
    .flux-autocomplete__group-name {
        ${vlVisuallyHiddenMixin()};
    }

    label.small {
        font-size: 14px;
    }

    .js-vl-autocomplete {
        .vl-autocomplete__cta.vl-autocomplete__cta--focus {
            ${vlFocusOutlineMixin()};
            outline-offset: -3px;
        }

        .vl-autocomplete__cta__sub {
            color: var(--vl-color--text-subtle);
        }

        li.flux-autocomplete-group {
            font-weight: bold;
            cursor: default;

            &:hover,
            &:focus {
                background: none;
            }
        }

         div.vl-autocomplete__list-wrapper,
         div.autocomplete__list-wrapper {
            max-height: 100vh;
        }
        .ui-autocomplete__loader-with-clear {
            right: 20px;
        }
        .vl-autocomplete {
            /* bij de CSS die transitief binnenkomt van DV staat het ingesteld op z-index: 3 */
            z-index: var(--vl-z-layer--autocomplete) !important;
        }
    }
    
    .flux-autocomplete__clear {
        position: absolute;
        top: 0px;
        right: 0.2rem;
        display: flex;
        align-items: center;
        justify-content: center;
        width: 3rem;
        height: 3.5rem;
        z-index: 2;

        .flux-autocomplete__clear-icon {
            display: flex;
            align-items: center;
            justify-content: center;
            width: 2.4rem;
            height: 2.4rem;
            padding: 0;
            border: 0;
            background: none;
            color: inherit;
            cursor: pointer;
            font-size: 1.8rem;
            line-height: 1;

            &:focus {
                ${vlFocusOutlineMixin()};
                outline-offset: 0;
            }

            &::before {
                margin: 0;
                font-size: 1.8rem;
                line-height: 1;
            }
        }
    }
`;
