import { css } from 'lit';

export const fieldsetStyles = css`
    /* vlFormLabelComponentStyles zet font-size: 62.5% op :host; deze regel wint omdat fieldsetStyles erna komt. */
    :host {
        font-size: inherit;
    }

    fieldset {
        display: block;
        border: none;
        /* De legend staat inline op een regel van de fieldset: die houdt de 62.5% van voordien,
           het default slot geeft de inhoud de lettergrootte van de host terug. */
        font-size: 62.5%;
        font-family: inherit;
        font-weight: inherit;
        color: inherit;
        line-height: inherit;
        padding: 0;
        margin: 0;
    }

    slot:not([name]) {
        font-size: calc(1em / 0.625);
    }
    
    .vl-fieldset {
        &.vl-fieldset--border {
            & > slot {
                display: block;
                border: 1px solid var(--vl-color--border-default);
                padding: var(--vl-spacing--normal);
                border-radius: var(--vl-border--radius);
            }
        }
    }
`;
