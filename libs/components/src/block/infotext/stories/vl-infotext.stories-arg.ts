import { CATEGORIES, defaultArgs, defaultArgTypes, TYPES } from '@resources/utils-storybook';
import { ArgTypes } from '@storybook/web-components-vite';
import { infotextDefaults } from '../vl-infotext.defaults';

export type InfotextArgs = typeof defaultArgs & typeof infotextDefaults & { valueSlot: string; textSlot: string };

export const infotextArgs: InfotextArgs = {
    ...defaultArgs,
    ...infotextDefaults,
    linkLabel: '',
    valueSlot: '',
    textSlot: '',
};

export const infotextArgTypes: ArgTypes<InfotextArgs> = {
    ...defaultArgTypes,
    badge: {
        name: 'badge',
        description: 'Beeldt de infotext af in een badge.',
        table: {
            type: { summary: TYPES.BOOLEAN },
            category: CATEGORIES.ATTRIBUTES,
            defaultValue: { summary: String(infotextArgs.badge) },
        },
    },
    href: {
        name: 'href',
        description: 'De url waar de infotext naar verwijst.',
        table: {
            type: { summary: TYPES.STRING },
            category: CATEGORIES.ATTRIBUTES,
            defaultValue: { summary: infotextArgs.href },
        },
    },
    linkLabel: {
        name: 'link-label',
        description:
            'Aria-label voor de link. Gebruik dit enkel als de zichtbare waarde en tekst niet volstaan.<br/>Het label vervangt de volledige voorgelezen linktekst: neem de zichtbare waarde én tekst op, bij voorkeur vooraan, bv. "3200 Bezoekers per dag in Vlaanderen".<br/>Bij een external link valt de automatische melding "(opent in een nieuw venster)" dan weg: neem die zelf op in het label.',
        table: {
            type: { summary: TYPES.STRING },
            category: CATEGORIES.ATTRIBUTES,
            defaultValue: { summary: infotextArgs.linkLabel },
        },
    },
    external: {
        name: 'external',
        description:
            'Opent de link in een nieuw tabblad.<br/>Te gebruiken in combinatie met het href attribuut.<br/>Schermlezers horen automatisch "(opent in een nieuw venster)" na de linktekst, tenzij het link-label attribuut gezet is.',
        table: {
            type: { summary: TYPES.BOOLEAN },
            category: CATEGORIES.ATTRIBUTES,
            defaultValue: { summary: String(infotextArgs.external) },
        },
    },
    valueSlot: {
        name: 'value',
        description:
            'De waarde van de infotext.<br/>De font-size wordt automatisch aangepast naargelang de lengte van de value.<br/>Indien er een nummer meegegeven wordt zal de value automatisch geformatteerd worden.',
        table: {
            type: { summary: TYPES.HTML },
            category: CATEGORIES.SLOTS,
            defaultValue: { summary: infotextArgs.valueSlot },
        },
    },
    textSlot: {
        name: 'text',
        description: 'De tekst van de infotext.',
        table: {
            type: { summary: TYPES.HTML },
            category: CATEGORIES.SLOTS,
            defaultValue: { summary: infotextArgs.textSlot },
        },
    },
};
