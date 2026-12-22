import { vlFocusOutlineMixin, vlVisuallyHiddenMixin } from '@domg-wc/styles';
import { css, CSSResult } from 'lit';

export const vlDatavisTimeRangeStyles: CSSResult = css`
    :host {
        display: block;
        container-type: inline-size;
        font-size: var(--vl-font-size--xsmall);
    }

    :host(:not([slot])) {
        margin-bottom: var(--vl-spacing--normal);
    }

    .period {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        align-items: center;
        gap: var(--vl-spacing--xsmall) var(--vl-spacing--normal);
    }

    .durations {
        display: inline-flex;
        margin: 0;
        padding: 0;
        border: 0;
    }

    legend,
    .current {
        ${vlVisuallyHiddenMixin()};
    }

    .duration input {
        ${vlVisuallyHiddenMixin()};
    }

    .duration span {
        display: inline-flex;
        justify-content: center;
        align-items: center;
        min-height: 3.5rem;
        padding: 0 var(--vl-spacing--xsmall);
        border: 1px solid var(--vl-color--border-default);
        background-color: var(--vl-color--background-default);
        color: var(--vl-color--text-default);
        white-space: nowrap;
        cursor: pointer;
    }

    .duration + .duration span {
        margin-left: -1px;
    }

    .duration:first-of-type span {
        border-radius: var(--vl-border--radius) 0 0 var(--vl-border--radius);
    }

    .duration:last-of-type span {
        border-radius: 0 var(--vl-border--radius) var(--vl-border--radius) 0;
    }

    .duration span:hover {
        position: relative;
        border-color: var(--vl-color--border-action);
    }

    .duration input:checked + span {
        position: relative;
        border-color: var(--vl-color--border-action);
        background-color: var(--vl-color--background-action);
        color: var(--vl-color--text-on-action);
    }

    /* In forced colors valt de achtergrond weg: de gekozen periode krijgt de systeemkleuren voor een selectie.
       https://developer.mozilla.org/en-US/docs/Web/CSS/@media/forced-colors */
    @media (forced-colors: active) {
        .duration input:checked + span {
            border-color: Highlight;
            background-color: Highlight;
            color: HighlightText;
            forced-color-adjust: none; /* enkel systeemkleuren: de browser moet ze niet opnieuw vervangen */
        }
    }

    .duration input:focus-visible + span {
        position: relative;
        z-index: 1;
        ${vlFocusOutlineMixin()};
    }

    .days {
        display: flex;
        align-items: center;
        gap: var(--vl-spacing--xxsmall);
    }

    .end {
        display: block;
        flex: none;
    }
`;
