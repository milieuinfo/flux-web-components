import { vlFocusOutlineMixin } from '@domg-wc/styles';
import { css, CSSResult } from 'lit';

export const vlTabsFluxStyles: CSSResult = css`
    :host {
        display: block;
    }

    .vl-tabs {
        border-bottom: 1px solid var(--vl-color--border-default);
        display: flex;
    }

    .vl-tabs--no-border {
        border: 0;
    }

    .vl-tabs nav {
        display: flex;
        flex: 1 1 auto;
        flex-wrap: wrap;
        min-width: 0;
    }

    /* Without an action the nav keeps the full width; with one it ends after the last tab. An action that does not
       fit next to the tabs wraps below them: without the wrap the nav shrinks and a long tab runs under the action */
    .vl-tabs--has-actions {
        flex-wrap: wrap;
    }

    .vl-tabs--has-actions nav {
        flex-grow: 0;
    }

    .vl-tabs__actions {
        align-items: center;
        display: flex;
        flex-shrink: 0;
    }

    /* Horizontal navigation */
    .vl-tabs ul {
        display: flex;
        flex-wrap: wrap;
        list-style: none;
    }

    /* Mobile version */
    .vl-tabs--mobile {
        border: 0;
        display: block;
        position: relative;

        .vl-tabs__mobile-row {
            display: flex;
        }

        .vl-tabs__actions ::slotted(*) {
            margin-inline-start: var(--vl-spacing--xsmall);
        }

        .vl-tabs__mobile-toggle {
            flex: 1;
            min-width: 0;

            &::part(button) {
                justify-content: space-between;
            }
        }

        .vl-tabs__mobile-selected {
            flex: 1;
            min-width: 0;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }

        .vl-tabs__mobile-dropdown {
            display: flex;
            flex-direction: column;
            gap: 0;
            border: 1px solid var(--vl-color--border-default);
            border-radius: var(--vl-border-radius);
            position: absolute;
            top: 4.3rem;
            left: 0;
            right: 0;
            background: var(--vl-color--background-default);
            z-index: 1;
            max-height: calc(100vh - 6rem);
            overflow-y: auto;
        }

        /* Horizontal navigation: the toggle over the full width, the links in a list that opens below it; the links
           style themselves as dropdown options on mobile (vl-tab.flux-css.ts) */
        nav {
            display: block;
            flex: 1;
            min-width: 0;
        }

        .vl-tabs__mobile-option {
            padding: 0.75rem 1rem;
            cursor: pointer;

            &[aria-selected='true'] {
                font-weight: 500;
            }

            &:hover {
                background-color: var(--vl-color--background-subtle);
            }

            &:focus {
                ${vlFocusOutlineMixin()};
                outline-offset: -2px;
            }
        }
    }

    [hidden] {
        display: none !important;
    }
`;
