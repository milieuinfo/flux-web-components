import { CATEGORIES, defaultArgs, defaultArgTypes, TYPES } from '@resources/utils-storybook';
import { ArgTypes } from '@storybook/web-components-vite';
import { action } from 'storybook/actions';

export const modalArgs = {
    ...defaultArgs,
    id: '',
    titleLabel: 'Modal',
    label: '',
    open: false,
    closable: false,
    notCancellable: false,
    notAutoClosable: false,
    allowOverflow: false,
    contentSlot: '',
    buttonSlot: '',
    size: 'default',
    position: 'center',
    focusOnModal: false,
    onVlOpen: action('vl-open'),
    onVlClose: action('vl-close'),
};

export const modalArgTypes: ArgTypes<typeof modalArgs> = {
    ...defaultArgTypes,
    id: {
        name: 'id',
        description:
            'De id van de modal. Een element met `modal-open` (of `data-modal-open`) met dezelfde waarde opent de modal bij een klik.',
        table: {
            type: { summary: TYPES.STRING },
            category: CATEGORIES.ATTRIBUTES,
            defaultValue: { summary: modalArgs.id },
        },
    },
    titleLabel: {
        name: 'title-label',
        description:
            'Attribuut gebruikt om een `<h2>` titel toe te voegen. Indien leeg, wordt er geen titel element aangemaakt.',
        table: {
            type: { summary: 'String' },
            defaultValue: { summary: '' },
            category: 'Attributes',
        },
    },
    label: {
        name: 'label',
        description:
            'Attribuut gebruikt om een aria-label toe te voegen aan de modal. Dit is verplicht indien er geen title-label' +
            ' attribuut is opgegeven.',
        table: {
            type: { summary: 'String' },
            defaultValue: { summary: '' },
            category: 'Attributes',
        },
    },
    open: {
        name: 'open',
        description:
            'Reactief attribuut dat de open-staat van de modal stuurt: toevoegen opent de modal, verwijderen sluit' +
            ' hem. Het attribuut blijft in sync met de werkelijke staat (na sluiten via knop, escape of backdrop' +
            ' is het weg). Ook als property te zetten en te lezen: `modal.open = true` opent de modal.',
        table: {
            type: { summary: 'Boolean' },
            defaultValue: { summary: 'false' },
            category: 'Attributes',
        },
    },
    closable: {
        name: 'closable',
        description:
            'Attribuut om de modal sluitbaar te maken via het "Sluit"-icoon in de rechterbovenhoek, de "Escape"-toets' +
            ' of een klik op de backdrop.',
        table: {
            type: { summary: 'Boolean' },
            defaultValue: { summary: 'false' },
            category: 'Attributes',
        },
    },
    notCancellable: {
        name: 'not-cancellable',
        description: 'Attribuut gebruikt om de modal niet annuleerbaar te maken.',
        table: {
            type: { summary: 'Boolean' },
            defaultValue: { summary: 'false' },
            category: 'Attributes',
        },
    },
    notAutoClosable: {
        name: 'not-auto-closable',
        description:
            'Attribuut om het afsluiten van de modal uit te schakelen bij het klikken op de actie in het button-slot.',
        table: {
            type: { summary: 'Boolean' },
            defaultValue: { summary: 'false' },
            category: 'Attributes',
        },
    },
    allowOverflow: {
        name: 'allow-overflow',
        description: 'Attribuut om de afgesneden inhoud van de modal zichtbaar te maken.',
        table: {
            type: { summary: 'Boolean' },
            defaultValue: { summary: 'false' },
            category: 'Attributes',
        },
    },
    contentSlot: {
        name: 'content',
        description: 'Dit slot bevat de HTML inhoud van de modal.',
        table: {
            type: { summary: TYPES.HTML },
            category: CATEGORIES.SLOTS,
        },
    },
    buttonSlot: {
        name: 'button',
        description: 'Gebruik dit slot om de primaire actie mee te geven.',
        table: {
            type: { summary: TYPES.HTML },
            category: CATEGORIES.SLOTS,
        },
    },
    size: {
        name: 'size',
        description: 'Attribuut om de grootte van de modal te bepalen.',
        options: ['default', 'medium', 'large', 'full-screen'],
        control: { type: 'select' },
        table: {
            type: { summary: 'String' },
            defaultValue: { summary: modalArgs.size },
            category: CATEGORIES.ATTRIBUTES,
        },
    },
    position: {
        name: 'position',
        description: 'Attribuut om de positie van de modal op het scherm te bepalen.',
        options: ['center', 'left', 'right'],
        control: { type: 'select' },
        table: {
            type: { summary: 'String' },
            defaultValue: { summary: modalArgs.position },
            category: CATEGORIES.ATTRIBUTES,
        },
    },
    focusOnModal: {
        name: 'focus-on-modal',
        description: 'Attribuut om de focus op de modal zelf te zetten bij het openen.',
        table: {
            type: { summary: 'Boolean' },
            defaultValue: { summary: String(modalArgs.focusOnModal) },
            category: CATEGORIES.ATTRIBUTES,
        },
    },
    onVlOpen: {
        name: 'vl-open',
        description:
            'Event dat afgevuurd wordt wanneer de modal opent, ongeacht of dat via het `open`-attribuut,' +
            ' de `open`-property, de `show()`-methode of een trigger gebeurt.',
        table: {
            category: CATEGORIES.EVENTS,
        },
    },
    onVlClose: {
        name: 'vl-close',
        description:
            'Event dat afgevuurd wordt wanneer de modal sluit, ongeacht of dat via het `open`-attribuut,' +
            ' de `open`-property, de `close()`-methode, een knop in de modal, escape, de backdrop of het' +
            ' verwijderen van de open modal uit de pagina gebeurt.',
        table: {
            category: CATEGORIES.EVENTS,
        },
    },
};
