import { ArgTypes } from '@storybook/web-components-vite';
import { CATEGORIES, CONTROLS, TYPES } from '@resources/utils-storybook';
import { action } from 'storybook/actions';

export const cookieConsentArgs = {
    analytics: false,
    analyticsLevel: '',
    analyticsDefaultLevel: '',
    autoOpenDisabled: false,
    autoOptInFunctionalDisabled: false,
    owner: '',
    link: '',
    matomoId: '',
    matomoUrl: '',
    onClose: action('vl-close'),
    onAnalyticsLevelChange: action('vl-analytics-level-change'),
};

export const cookieConsentArgTypes: ArgTypes<typeof cookieConsentArgs> = {
    analytics: {
        name: 'analytics',
        description: 'Deprecated: dit attribuut doet niets meer. Gebruik `analytics-level`.',
        table: {
            type: { summary: TYPES.BOOLEAN },
            category: CATEGORIES.ATTRIBUTES,
            defaultValue: { summary: String(cookieConsentArgs.analytics) },
        },
    },
    analyticsLevel: {
        name: 'analytics-level',
        description:
            'Het hoogste niveau van statistieken dat de toepassing aanbiedt: `minimal` (anonieme statistieken, zonder ' +
            'cookies) of `detailed` (uitgebreide statistieken, met cookies). De bezoeker kiest in de modal een niveau tot ' +
            'en met dit niveau. Zonder dit attribuut is er geen keuze en laadt Matomo niet. Wordt gelezen wanneer de ' +
            'component aan de pagina toegevoegd wordt.',
        options: ['', 'minimal', 'detailed'],
        control: { type: CONTROLS.SELECT },
        table: {
            type: { summary: TYPES.STRING },
            category: CATEGORIES.ATTRIBUTES,
            defaultValue: { summary: cookieConsentArgs.analyticsLevel },
        },
    },
    analyticsDefaultLevel: {
        name: 'analytics-default-level',
        description:
            'Het niveau van statistieken dat vooraf aangevinkt is en geldt zolang de bezoeker geen keuze bewaarde: ' +
            '`none`, `minimal` of `detailed`. Standaard gelijk aan `analytics-level`, en nooit hoger. Wordt gelezen ' +
            'wanneer de component aan de pagina toegevoegd wordt.',
        options: ['', 'none', 'minimal', 'detailed'],
        control: { type: CONTROLS.SELECT },
        table: {
            type: { summary: TYPES.STRING },
            category: CATEGORIES.ATTRIBUTES,
            defaultValue: { summary: cookieConsentArgs.analyticsDefaultLevel },
        },
    },
    autoOpenDisabled: {
        name: 'auto-open-disabled',
        description:
            'Attribuut wordt gebruikt om te voorkomen dat de cookie consent modal onmiddellijk geautomatiseerd geopend wordt.',
        table: {
            type: { summary: TYPES.BOOLEAN },
            category: CATEGORIES.ATTRIBUTES,
            defaultValue: { summary: String(cookieConsentArgs.autoOpenDisabled) },
        },
    },
    autoOptInFunctionalDisabled: {
        name: 'auto-opt-in-functional-disabled',
        description: 'Attribuut wordt gebruikt om de niet wijzigbare functionele opt-in optie te deactiveren.',
        table: {
            type: { summary: TYPES.BOOLEAN },
            category: CATEGORIES.ATTRIBUTES,
            defaultValue: { summary: String(cookieConsentArgs.autoOptInFunctionalDisabled) },
        },
    },
    owner: {
        name: 'owner',
        description:
            "['Departement Omgeving'] - Attribuut wordt gebruikt om in de content tekst de eigenaar te specifiëren.",
        table: {
            type: { summary: TYPES.STRING },
            category: CATEGORIES.ATTRIBUTES,
            defaultValue: { summary: cookieConsentArgs.owner },
        },
    },
    link: {
        name: 'link',
        description:
            "['https://www.omgevingvlaanderen.be/privacy'] - Attribuut wordt gebruikt om in de content tekst de privacy link te specifiëren.",
        table: {
            type: { summary: TYPES.STRING },
            category: CATEGORIES.ATTRIBUTES,
            defaultValue: { summary: cookieConsentArgs.link },
        },
    },
    matomoId: {
        name: 'matomo-id',
        description:
            'Het site-id in de Matomo-omgeving. Matomo laadt enkel samen met `matomo-url` en `analytics-level`, en ' +
            'volgt het niveau van statistieken dat de bezoeker kiest.',
        table: {
            type: { summary: TYPES.NUMBER },
            category: CATEGORIES.ATTRIBUTES,
            defaultValue: { summary: cookieConsentArgs.matomoId },
        },
    },
    matomoUrl: {
        name: 'matomo-url',
        description:
            'De URL van de Matomo-omgeving, met een `/` op het einde. Matomo laadt enkel samen met `matomo-id` en ' +
            '`analytics-level`.',
        table: {
            type: { summary: TYPES.STRING },
            category: CATEGORIES.ATTRIBUTES,
            defaultValue: { summary: cookieConsentArgs.matomoUrl },
        },
    },
    onClose: {
        name: 'vl-close',
        description: 'Afgevuurd nadat het cookie-consent modal gesloten wordt.',
        table: {
            category: CATEGORIES.EVENTS,
        },
    },
    onAnalyticsLevelChange: {
        name: 'vl-analytics-level-change',
        description:
            'Afgevuurd wanneer het niveau van statistieken wijzigt, na "Bewaar keuze" of `reset()`. Het nieuwe niveau ' +
            'staat in `event.detail.level`.',
        table: {
            category: CATEGORIES.EVENTS,
        },
    },
};
