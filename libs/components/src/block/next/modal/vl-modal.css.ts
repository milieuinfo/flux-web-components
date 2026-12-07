import { vlMediaScreenSmall } from '@domg-wc/styles';
import { css, CSSResult } from 'lit';

export const vlModalStyles: CSSResult = css`
    :host([allow-overflow]) dialog,
    :host([allow-overflow]) dialog .vl-modal-dialog__wrapper {
        overflow: visible;
    }

    :host .vl-modal-dialog[open]:focus,
    :host .vl-modal-dialog.vl-modal-dialog--opened:focus {
        outline: 3px solid color-mix(in srgb, var(--vl-color--border-action-subtle) 70%, transparent);
        outline-offset: -3px;
    }

    :host .vl-modal-dialog--full-screen .vl-modal-dialog__wrapper,
    :host .vl-modal-dialog--left .vl-modal-dialog__wrapper,
    :host .vl-modal-dialog--right .vl-modal-dialog__wrapper {
        height: 100%;
    }

    .vl-modal-dialog__wrapper {
        overscroll-behavior: contain;
    }

    .vl-modal-dialog__title {
        overflow-wrap: anywhere;
    }

    .vl-modal-dialog__close {
        cursor: pointer;
    }

    /* Verwijder transform-gebaseerde centering van de center modal.
       De <dialog> met showModal() wordt automatisch gecentreerd door de browser
       via de UA stylesheet (margin: auto op de ::backdrop pseudo-element).

       govflanders-style gebruikt: top: 50%; left: 50%; margin: 0; transform: translate(-50%, -50%).
       Dit veroorzaakt problemen voor position: fixed en CSS Anchor Positioning in child elementen,
       omdat transform een nieuw containing block creëert.

       De fix: alle vier properties overschrijven naar de browser defaults voor <dialog>. */
    .vl-modal-dialog:not(.vl-modal-dialog--full-screen):not(.vl-modal-dialog--left):not(.vl-modal-dialog--right) {
        transform: none;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        margin: auto;
        max-height: 85vh;
    }

    /* govflanders-style zet medium en large ná de mobiele regel (width: 100vw), waardoor ze op een smal scherm 800px
       of 1000px breed blijven en buiten beeld lopen. Op mobiel vullen ze de viewport, zoals de andere varianten. */
    @media screen and (max-width: ${vlMediaScreenSmall}px) {
        .vl-modal-dialog--medium,
        .vl-modal-dialog--large {
            width: 100vw;
        }

        /* govflanders-style zet links en rechts hier onderaan vast, zo hoog als de inhoud: lange inhoud loopt dan boven
           het scherm uit. Over de volle hoogte, zoals op desktop, scrolt de wrapper. */
        .vl-modal-dialog--left,
        .vl-modal-dialog--right {
            top: 0;
            bottom: auto;
            height: 100vh;
            height: 100dvh;
        }

        /* Het paneel vult het scherm, dus naast het paneel is geen plaats voor inhoud die overloopt: scrollen houdt
           met allow-overflow de knoppen onderaan bereikbaar. */
        :host([allow-overflow]) .vl-modal-dialog--left .vl-modal-dialog__wrapper,
        :host([allow-overflow]) .vl-modal-dialog--right .vl-modal-dialog__wrapper {
            overflow: auto;
        }

        /* Het paneel bedekt de backdrop, dus zonder Escape sluit enkel de sluitknop het nog. */
        .vl-modal-dialog--left .vl-modal-dialog__close,
        .vl-modal-dialog--right .vl-modal-dialog__close {
            display: block;
        }

        /* Ruimte voor de sluitknop, die iets meer dan 4rem onder de bovenrand eindigt. */
        .vl-modal-dialog--left:has(.vl-modal-dialog__close) .vl-modal-dialog__wrapper,
        .vl-modal-dialog--right:has(.vl-modal-dialog__close) .vl-modal-dialog__wrapper {
            padding-top: 4.5rem;
        }
    }

    .vl-modal-dialog--full-screen {
        left: 0;
        right: 0;
        top: 0px;
        transform: initial;
        max-height: initial;
        max-width: initial;
        height: 100vh;
        width: 100vw;
    }
`;
