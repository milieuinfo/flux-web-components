import { vlFocusOutlineMixin, vlVisuallyHiddenMixin } from '@domg-wc/styles';
import { css, CSSResult } from 'lit';

export const vlTimeRangeFluxStyles: CSSResult = css`
    /* Container: de indeling volgt de breedte van het panel. */
    :host {
        display: block;
        container-type: inline-size;
        font-size: var(--vl-font-size--xsmall);
    }

    :host(:not([slot])) {
        margin-bottom: var(--vl-spacing--normal);
    }

    /* Lengte links, dag rechts; bij te weinig plaats komt de dag eronder, links. */
    .period {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        align-items: center;
        gap: var(--vl-spacing--xsmall) var(--vl-spacing--normal);
    }

    /* Eén gesloten blok: de lengtes als segmenten, zonder ruimte ertussen. */
    .durations {
        display: inline-flex;
        margin: 0;
        padding: 0;
        border: 0;
    }

    /* "Periode" en de volledige periode: de knoppen zeggen het al voor wie kijkt. */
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

    /* Aangrenzende segmenten delen hun rand. */
    .duration + .duration span {
        margin-left: -1px;
    }

    .duration:first-of-type span {
        border-radius: 0.3rem 0 0 0.3rem;
    }

    .duration:last-of-type span {
        border-radius: 0 0.3rem 0.3rem 0;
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

    /* Zo breed als het veld met zijn kalenderknop: de knop staat naast het veld, buiten een opgelegde breedte. */
    .end {
        display: block;
        flex: none;
    }
`;
