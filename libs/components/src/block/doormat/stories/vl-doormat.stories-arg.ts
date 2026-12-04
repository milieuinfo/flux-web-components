import { CATEGORIES, CONTROLS, defaultArgs, defaultArgTypes, TYPES } from '@resources/utils-storybook';
import { ArgTypes } from '@storybook/web-components-vite';
import { doormatDefaults } from '../vl-doormat.defaults';

export type DoormatArgs = typeof defaultArgs & typeof doormatDefaults & { titleSlot: string; textSlot: string };

export const doormatArgs: DoormatArgs = {
    ...defaultArgs,
    ...doormatDefaults,
    linkLabel: '',
    titleSlot: '',
    textSlot: '',
};

export const doormatArgTypes: ArgTypes<DoormatArgs> = {
    ...defaultArgTypes,
    href: {
        name: 'href',
        description: 'De url waar de link naar verwijst.',
        table: {
            type: { summary: TYPES.STRING },
            category: CATEGORIES.ATTRIBUTES,
            defaultValue: { summary: doormatArgs.href },
        },
    },
    linkLabel: {
        name: 'link-label',
        description:
            'Aria-label voor de link. Standaard heeft de link de titel als naam. ' +
            'Let op: `aria-label` vervangt de volledige linktekst, ' +
            'bv. "Bouwen, wonen en energie - opent in nieuw venster" bij external links.',
        table: {
            type: { summary: TYPES.STRING },
            category: CATEGORIES.ATTRIBUTES,
            defaultValue: { summary: doormatArgs.linkLabel },
        },
    },
    external: {
        name: 'external',
        description:
            'Opent de link in een nieuw tabblad.<br/>Voegt voor schermlezers automatisch de visueel verborgen tekst ' +
            '"(opent in een nieuw venster)" toe, tenzij het `link-label`-attribuut gezet is.',
        table: {
            type: { summary: TYPES.BOOLEAN },
            category: CATEGORIES.ATTRIBUTES,
            defaultValue: { summary: String(doormatArgs.external) },
        },
    },
    alt: {
        name: 'alt',
        description: 'Beeldt de doormat af in een alternatieve stijl.',
        table: {
            type: { summary: TYPES.BOOLEAN },
            category: CATEGORIES.ATTRIBUTES,
            defaultValue: { summary: String(doormatArgs.alt) },
        },
    },
    imageSrc: {
        name: 'image-src',
        description: 'De url van de afbeelding.',
        table: {
            type: { summary: TYPES.STRING },
            category: CATEGORIES.ATTRIBUTES,
            defaultValue: { summary: String(doormatArgs.imageSrc) },
        },
    },
    imageAlt: {
        name: 'image-alt',
        description: 'De alt tekst van de afbeelding.',
        table: {
            type: { summary: TYPES.STRING },
            category: CATEGORIES.ATTRIBUTES,
            defaultValue: { summary: doormatArgs.imageAlt },
        },
    },
    imageWidth: {
        name: 'image-width',
        description:
            'Past de breedte van de afbeelding aan.<br/>De maximum toegelaten breedte is 150px.<br/>Niet van toepassing als `graphic` op `true` staat.',
        control: { type: CONTROLS.NUMBER },
        table: {
            type: { summary: TYPES.NUMBER },
            category: CATEGORIES.ATTRIBUTES,
            defaultValue: { summary: String(doormatArgs.imageWidth) },
        },
    },
    imageHeight: {
        name: 'image-height',
        description: 'Past de hoogte van de afbeelding aan.<br/>Niet van toepassing als `graphic` op `true` staat.',
        control: { type: CONTROLS.NUMBER },
        table: {
            type: { summary: TYPES.NUMBER },
            category: CATEGORIES.ATTRIBUTES,
            defaultValue: { summary: String(doormatArgs.imageHeight) },
        },
    },
    fullHeight: {
        name: 'full-height',
        description: 'Strekt de doormat verticaal uit om de volledige hoogte van de container te vullen.',
        table: {
            type: { summary: TYPES.BOOLEAN },
            category: CATEGORIES.ATTRIBUTES,
            defaultValue: { summary: String(doormatArgs.fullHeight) },
        },
    },
    graphic: {
        name: 'graphic',
        description:
            'Beeldt de afbeelding af als een graphic.<br/>Zorg ervoor dat de afbeelding die je meegeeft de correcte afmetingen heeft.',
        table: {
            type: { summary: TYPES.BOOLEAN },
            category: CATEGORIES.ATTRIBUTES,
            defaultValue: { summary: String(doormatArgs.graphic) },
        },
    },
    titleSlot: {
        name: 'title',
        description: 'De titel van de doormat.',
        table: {
            type: { summary: TYPES.HTML },
            category: CATEGORIES.SLOTS,
            defaultValue: { summary: doormatArgs.titleSlot },
        },
    },
    textSlot: {
        name: 'text',
        description: 'De tekst van de doormat. Zet er geen links of knoppen in: de hele doormat is klikbaar.',
        table: {
            type: { summary: TYPES.HTML },
            category: CATEGORIES.SLOTS,
            defaultValue: { summary: doormatArgs.textSlot },
        },
    },
};
