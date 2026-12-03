import {
    CATEGORIES,
    CONTROLS,
    defaultArgs,
    defaultArgTypes,
    getSelectControlOptions,
    TYPES,
} from '@resources/utils-storybook';
// de import is bewust op deze manier om voor de web-types.generator 'binnen' de monorepo geen side-effect te geven
import { ICON_PLACEMENT } from '@resources/utils-storybook';
import { ArgTypes } from '@storybook/web-components-vite';
import { linkDefaults } from '../vl-link.defaults';
import { action } from 'storybook/actions';

type LinkArgs = typeof defaultArgs &
    typeof linkDefaults & { ariaCurrent: string; ariaHaspopup: string; defaultSlot: string; onVlClick: () => void };

export const linkArgs: LinkArgs = {
    ...defaultArgs,
    ...linkDefaults,
    ariaCurrent: '',
    ariaHaspopup: '',
    defaultSlot: '',
    onVlClick: action('vl-click'),
};

export const linkArgTypes: ArgTypes<LinkArgs> = {
    ...defaultArgTypes,
    href: {
        name: 'href',
        description: 'De url waar de link naar verwijst.<br/>Werkt niet in combinatie met `button-as-link`-attribuut.',
        table: {
            type: { summary: TYPES.STRING },
            category: CATEGORIES.ATTRIBUTES,
            defaultValue: { summary: linkArgs.href },
        },
    },
    label: {
        name: 'label',
        description:
            'Vult het aria-label attribuut van de link in en vervangt zo de volledige voorgelezen linktekst. Gebruik het enkel als de zichtbare tekst niet volstaat of als er geen zichtbare tekst is, bv. bij een link met enkel een icoon.<br/>Het label moet de zichtbare tekst bevatten, bij voorkeur vooraan (WCAG 2.5.3 Label in Name), bv. "Lees meer over toegankelijkheid" bij de zichtbare tekst "Lees meer".<br/>Bij een externe link wordt de automatische melding "(opent in een nieuw venster)" dan niet toegevoegd; neem die vermelding zelf op in het label.',
        table: {
            type: { summary: TYPES.STRING },
            category: CATEGORIES.ATTRIBUTES,
            defaultValue: { summary: linkArgs.label },
        },
    },
    bold: {
        name: 'bold',
        description: 'Beeldt de tekst van de link vet af.',
        table: {
            type: { summary: TYPES.BOOLEAN },
            category: CATEGORIES.ATTRIBUTES,
            defaultValue: { summary: String(linkArgs.bold) },
        },
    },
    small: {
        name: 'small',
        description: 'Beeldt de tekst van de link klein af.',
        table: {
            type: { summary: TYPES.BOOLEAN },
            category: CATEGORIES.ATTRIBUTES,
            defaultValue: { summary: String(linkArgs.small) },
        },
    },
    large: {
        name: 'large',
        description: 'Beeldt de tekst van de link groot af.',
        table: {
            type: { summary: TYPES.BOOLEAN },
            category: CATEGORIES.ATTRIBUTES,
            defaultValue: { summary: String(linkArgs.large) },
        },
    },
    error: {
        name: 'error',
        description: 'Beeldt de link af in een error state.',
        table: {
            type: { summary: TYPES.BOOLEAN },
            category: CATEGORIES.ATTRIBUTES,
            defaultValue: { summary: String(linkArgs.error) },
        },
    },
    download: {
        name: 'download',
        description:
            'Duidt aan dat de link een download is in plaats van een navigatie.<br>Optioneel kan een bestandsnaam als waarde meegegeven worden, zonder waarde kiest de browser de bestandsnaam.<br>Werkt enkel voor same-origin URLs (browser-beperking).<br>Werkt niet in combinatie met `button-as-link`-attribuut.',
        table: {
            type: { summary: TYPES.STRING },
            category: CATEGORIES.ATTRIBUTES,
            defaultValue: { summary: String(linkArgs.download) },
        },
    },
    external: {
        name: 'external',
        description:
            'Opent de link in een nieuw tabblad.<br/>Voegt voor schermlezers automatisch de visueel verborgen tekst "(opent in een nieuw venster)" toe, tenzij het `label`-attribuut gezet is.<br/>Werkt niet in combinatie met `button-as-link`-attribuut.',
        table: {
            type: { summary: TYPES.BOOLEAN },
            category: CATEGORIES.ATTRIBUTES,
            defaultValue: { summary: String(linkArgs.external) },
        },
    },
    icon: {
        name: 'icon',
        description: 'Beeldt een icoon af in de link.<br/>Standaard wordt dit icoon voor de tekst afgebeeld.',
        table: {
            type: { summary: TYPES.STRING },
            category: CATEGORIES.ATTRIBUTES,
            defaultValue: { summary: linkArgs.icon },
        },
    },
    iconPlacement: {
        name: 'icon-placement',
        description:
            'De positie van het icoon ten opzichte van de tekst.<br>Voegt margin toe tussen het icoon en de tekst.',
        control: { type: CONTROLS.SELECT },
        options: ['', ...Object.values(ICON_PLACEMENT)],
        table: {
            type: { summary: getSelectControlOptions(Object.values(ICON_PLACEMENT)) },
            category: CATEGORIES.ATTRIBUTES,
            defaultArgs: { summary: linkArgs.iconPlacement },
        },
    },
    buttonAsLink: {
        name: 'button-as-link',
        description: 'Maakt van de link een button maar behoudt de link-stijl.',
        table: {
            type: { summary: TYPES.BOOLEAN },
            category: CATEGORIES.ATTRIBUTES,
            defaultValue: { summary: String(linkArgs.buttonAsLink) },
        },
    },
    type: {
        name: 'type',
        description: 'Het type van de button.<br/>Werkt enkel in combinatie met het `button-as-link`-attribuut.',
        control: { type: CONTROLS.SELECT },
        options: ['button', 'submit', 'reset'],
        table: {
            type: { summary: `${TYPES.STRING}: 'button' | 'submit' | 'reset'` },
            category: CATEGORIES.ATTRIBUTES,
            defaultValue: { summary: linkArgs.type },
        },
    },
    ariaCurrent: {
        name: 'aria-current',
        description:
            'Wordt doorgegeven aan de onderliggende link (of button bij `button-as-link`) en duidt de huidige link binnen een reeks aan, bv. de huidige pagina.',
        control: { type: CONTROLS.SELECT },
        options: ['', 'page', 'step', 'location', 'date', 'time', 'true', 'false'],
        table: {
            type: { summary: getSelectControlOptions(['page', 'step', 'location', 'date', 'time', 'true', 'false']) },
            category: CATEGORIES.ATTRIBUTES,
            defaultValue: { summary: linkArgs.ariaCurrent },
        },
    },
    ariaHaspopup: {
        name: 'aria-haspopup',
        description:
            'Wordt doorgegeven aan de onderliggende link (of button bij `button-as-link`) en duidt aan dat de link een popup opent, bv. een menu of dialog.<br>Dit attribuut is niet reactief.',
        control: { type: CONTROLS.SELECT },
        options: ['', 'false', 'true', 'menu', 'listbox', 'tree', 'grid', 'dialog'],
        table: {
            type: { summary: getSelectControlOptions(['false', 'true', 'menu', 'listbox', 'tree', 'grid', 'dialog']) },
            category: CATEGORIES.ATTRIBUTES,
            defaultValue: { summary: linkArgs.ariaHaspopup },
        },
    },
    defaultSlot: {
        name: '[default]',
        description: 'De content van de link.',
        table: {
            type: { summary: TYPES.HTML },
            category: CATEGORIES.SLOTS,
            defaultValue: { summary: linkArgs.defaultSlot },
        },
    },
    onVlClick: {
        name: 'vl-click',
        description:
            'Event dat afgevuurd wordt bij het klikken op de link. Met `button-as-link` ook bij een klik op `vl-link` zelf, bijvoorbeeld `click()` vanuit code.',
        table: {
            category: CATEGORIES.EVENTS,
        },
    },
};
