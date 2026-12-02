import { BaseHTMLElement, registerWebComponents, webComponentConditional } from '@domg-wc/common';
import { vlGridStyles, vlLegacyStyles } from '@domg-wc/styles';
import { VlButtonComponent } from '../../atom/button';
import { VlModalComponent } from '../../block/modal';
import { VlRadioComponent, VlRadioGroupComponent } from '../../form/radio-group';
import {
    AnalyticsLevel,
    analyticsLevelsUpTo,
    lowestAnalyticsLevel,
    parseAnalyticsLevel,
} from '../analytics/analytics-level';
import { connectMatomo } from './connect-matomo';
import './vl-cookie-consent-opt-in.component';

const ANALYTICS_LEVEL_LABELS: Record<AnalyticsLevel, string> = {
    none: 'Geen statistieken: we meten je bezoek niet.',
    minimal: "Anonieme statistieken: we tellen welke pagina's bezocht worden, zonder cookies.",
    detailed:
        'Uitgebreide statistieken: we meten ook hoe je door de website navigeert en op welke links je klikt, met ' +
        'cookies die je browser herkennen bij een volgend bezoek.',
};

@webComponentConditional('vl-modal', 'vl-cookie-consent')
export class VlCookieConsent extends BaseHTMLElement {
    private initialized = false;
    private _cookieConsentCookieName: string;
    private _optIns: Record<
        string,
        {
            name: string;
            label: string;
            description: string;
            value: boolean;
            mandatory?: boolean;
            callback?: {
                activated?: () => void;
                deactivated?: () => void;
            };
        }
    >;
    private _cookieConsentDateCookieName: string;
    private _cookieConsentResetDate: Date;
    private _analyticsLevelCookieName = 'analytics-level';
    // het hoogste niveau dat de toepassing aanbiedt, en het niveau dat vooraf aangevinkt is
    private _offeredAnalyticsLevel: AnalyticsLevel = 'none';
    private _defaultAnalyticsLevel: AnalyticsLevel = 'none';

    static {
        registerWebComponents([VlButtonComponent, VlModalComponent, VlRadioGroupComponent, VlRadioComponent]);
    }

    constructor() {
        const html = `
          <vl-modal title="Cookie-toestemming" not-cancellable focus-on-modal>
            <div class="vl-grid" slot="content">
              <div class="vl-column vl-column--12">
                <span data-vl-owner>Departement Omgeving</span> maakt op de websites waarvoor zij verantwoordelijk is gebruik van "cookies" en vergelijkbare internettechnieken. Cookies zijn kleine "tekstbestanden" die worden gebruikt om onze websites en apps beter te laten werken en jouw surfervaring te verbeteren. Zij kunnen worden opgeslagen in de context van de webbrowser(s) die je gebruikt bij het bezoeken van onze website(s).
              </div>
              <div class="vl-column vl-column--12">
                Er zijn verschillende soorten cookies, en deze hebben ook een verschillende doelstelling en geldigheidsduur. Een beperkt aantal cookies (essenti&#235;le cookies) zijn absoluut noodzakelijk, deze zijn altijd anoniem. Andere cookies dragen bij aan het gebruikscomfort of meten hoe de website gebruikt wordt, je hebt de keuze om deze al dan niet te aanvaarden.</div>
              <div class="vl-column vl-column--12">
                Op <a id="link" href="https://www.omgevingvlaanderen.be/privacy" target="_blank">https://www.omgevingvlaanderen.be/privacy</a> vind je meer informatie over de manier waarop <span data-vl-owner>Departement Omgeving</span> omgaat met uw privacy:
                <ul>
                  <li>ons privacybeleid, vertaald in de Privacyverklaring</li>
                  <li>algemene informatie over de nieuwe Privacywet</li>
                  <li>de contactgegevens van de functionaris voor gegevensbescherming of DPO</li>
                </ul>
              </div>
              <div class="vl-column vl-column--12">
                De cookie-toestemming die je geeft is van toepassing op meerdere websites, subsites en apps van <span data-vl-owner>Departement Omgeving</span>. Welke dit zijn, vind je via de Privacyverklaring. Je kunt naderhand een eerdere toestemming intrekken of wijzigen.
              </div>
            </div>
          </vl-modal>
        `;
        const styleSheets = [...vlLegacyStyles.map((style) => style.styleSheet!), vlGridStyles.styleSheet!];
        super(html, styleSheets);

        this.allowCustomCSS = false;
        this._optIns = {};
        this._cookieConsentCookieName = 'cookie-consent';
        this._cookieConsentDateCookieName = 'cookie-consent-date';
        this._cookieConsentResetDate = new Date('2019/05/14');

        if (!this._isFunctionalOptInDisabled) {
            this._addFunctionalOptIn();
        }
        this._processOptIns();
        this._element.appendChild(this._getButtonTemplate());
    }

    static get _observedAttributes() {
        return ['owner', 'link', 'matomo-id', 'matomo-url'];
    }

    /**
     * Het niveau van de statistieken dat nu geldt: de bewaarde keuze van de bezoeker, anders het niveau dat vooraf
     * aangevinkt is. Nooit hoger dan `analytics-level`.
     * @return {AnalyticsLevel}
     */
    get analyticsLevel(): AnalyticsLevel {
        const chosenLevel = parseAnalyticsLevel(this._getCookie(this._analyticsLevelCookieName));
        return lowestAnalyticsLevel(chosenLevel ?? this._defaultAnalyticsLevel, this._offeredAnalyticsLevel);
    }

    get _isAutoOpenDisabled() {
        return this.getAttribute(VlCookieConsent.attributePrefix + 'auto-open-disabled') != undefined;
    }

    get _isFunctionalOptInDisabled() {
        return this.getAttribute(VlCookieConsent.attributePrefix + 'auto-opt-in-functional-disabled') != undefined;
    }

    get _cookiePrefix() {
        return 'vl-cookie-consent-';
    }

    get _modalElement() {
        return this._element;
    }

    get _formGridElement() {
        return this._element.querySelector('.vl-grid');
    }

    get _optInElementen() {
        return this.querySelectorAll('vl-cookie-consent-opt-in');
    }

    get _ownerElements() {
        return this._shadow?.querySelectorAll<HTMLElement>('[data-vl-owner]');
    }

    get _linkElement() {
        return this._shadow?.querySelector<HTMLAnchorElement>('#link');
    }

    connectedCallback() {
        super.connectedCallback();

        // de attributen voor statistieken en Matomo lezen we eenmalig, wanneer de component in de pagina staat
        if (!this.initialized) {
            this.initialized = true;
            this._initAnalytics();
            this._connectMatomo();
            if (!this._isAutoOpenDisabled) {
                this._open(false);
            }
        }

        this._modalElement?.on('close', this._dispatchCloseEvent);
    }

    disconnectedCallback() {
        this._modalElement?.off('close', this._dispatchCloseEvent);
    }

    /**
     * Opent de cookie-consent ook al werd deze eerder getoond aan de gebruiker.
     * @return {void}
     */
    open() {
        this._open(true);
    }

    /**
     * Sluit de cookie-consent.
     * @return {void}
     */
    close() {
        this._modalElement.close();
        this._setCookie(this._cookieConsentCookieName, true);
        this._setCookie(this._cookieConsentDateCookieName, new Date().getTime());
        this._submitOptIns();
        this._submitAnalyticsLevel();
    }

    /**
     * Verwijdert al de cookies en herstelt de opt-in waarden en het niveau van de statistieken naar de initiële toestand.
     * @return {void}
     */
    reset() {
        const previousAnalyticsLevel = this.analyticsLevel;
        this._deleteCookie(this._cookieConsentCookieName);
        this._deleteCookie(this._cookieConsentDateCookieName);
        this._deleteCookie(this._analyticsLevelCookieName);
        this._analyticsRadioGroupElement?.setAttribute('value', this._defaultAnalyticsLevel);
        Object.values(this._optIns).forEach((optIn) => {
            this._deleteCookie((optIn as any).name);
            this._resetOptInValue(optIn);
            if ((optIn as any).callback && (optIn as any).callback.deactivated) {
                (optIn as any).callback.deactivated();
            }
        });
        this._dispatchAnalyticsLevelChange(previousAnalyticsLevel);
    }

    /**
     * Voeg een opt-in toe.
     * @param {object} optIn - De opt-in optie met attributen.
     * @param {string} optIn.name - De naam van de opt-in optie.
     * @param {string} optIn.label - Het label van de opt-in optie die getoond zal worden aan de gebruiker.
     * @param {string} optIn.description - De beschrijving van de opt-in optie die getoond zal worden aan de gebruiker.
     * @param {boolean} optIn.value - De standaard opt-in optie waarde die bepaalt of de opt-in standaard geactiveerd wordt.
     * @param {boolean} optIn.mandatory - Indien de opt-in verplicht is, zal de opt-in standaard geactiveerd worden en kan deze niet gewijzigd worden door de gebruiker.
     * @param {function} optIn.callback - De callback functies.
     * @param {function} optIn.callback.activated - Functie die aangeroepen wordt wanneer de gebruiker de cookie-consent bevestigt en de opt-in geactiveerd werd.
     * @param {function} optIn.callback.deactivated - Functie die aangeroepen wordt wanneer de gebruiker de cookie-consent bevestigt en de opt-in gedactiveerd werd.
     * @return {void}
     */
    addOptIn(optIn: any) {
        this._processOptIn(optIn);
    }

    /**
     * Voegt aan een opt-in een callback toe die aangeroepen wordt wanneer de opt-in geactiveerd wordt.
     * @param {string} name - De opt-in optie naam.
     * @param {function} callback - Callback functie.
     */
    addOptInActivatedCallback(name: string, callback: any) {
        if (this._optIns[name]) {
            this._optIns[name].callback!.activated = callback;
        }
    }

    /**
     * Voegt aan een opt-in een callback toe die aangeroepen wordt wanneer de opt-in gedeactiveerd wordt.
     * @param {string} name - De opt-in optie naam.
     * @param {function} callback - Callback functie.
     */
    addOptInDeactivatedCallback(name: string, callback: any) {
        if (this._optIns[name]) {
            this._optIns[name].callback!.deactivated = callback;
        }
    }

    /**
     * Bepaalt of een opt-in actief is of niet op basis van de naam.
     * @param {string} name - De opt-in optie naam.
     * @return {boolean}
     */
    isOptInActive(name: string) {
        return this._optIns[name] ? this._optIns[name].value : false;
    }

    /**
     * Geeft terug of de cookie-consent modal geopend is.
     * @return {boolean}
     */
    isOpen() {
        return this._modalElement?.isOpen();
    }

    get _buttonElement() {
        return this._element.querySelector('vl-button[slot="button"]');
    }

    get _analyticsRadioGroupElement() {
        return this._element.querySelector('#analytics-level');
    }

    _getButtonText() {
        const filteredOptIns = Object.values(this._optIns).filter((optIn: any) => optIn.name !== 'functional');
        const hasChoice = filteredOptIns.length > 0 || this._offeredAnalyticsLevel !== 'none';
        return hasChoice ? 'Bewaar keuze' : 'Ik begrijp het';
    }

    _getButtonTemplate() {
        const template = this._template(`
      <vl-button slot="button">${this._getButtonText()}</vl-button>
    `);
        template.querySelector<VlButtonComponent>('vl-button')?.addEventListener('click', () => {
            this.close();
        });
        return template;
    }

    _getOptInTemplate(optIn: any) {
        let template;
        if (optIn) {
            const checked = optIn.value || optIn.mandatory ? `${VlCookieConsent.attributePrefix}checked` : '';
            const mandatory = optIn.mandatory ? `${VlCookieConsent.attributePrefix}mandatory` : '';
            template = this._template(`
        <div class="vl-column vl-column--12">
          <vl-cookie-consent-opt-in ${VlCookieConsent.attributePrefix}label="${optIn.label}" ${VlCookieConsent.attributePrefix}description="${optIn.description}" ${checked} ${mandatory}></vl-cookie-consent-opt-in>
        </div>
      `);
            template.querySelector('vl-cookie-consent-opt-in')?.addEventListener('input', (event: any) => {
                const checked = event && event.currentTarget ? event.currentTarget.checked : false;
                optIn.value = checked;
            });
        }
        return template;
    }

    _open(forced: boolean) {
        if (
            forced ||
            !this._getCookieConsentCookie() ||
            !this._heeftCookieConsentDateCookie() ||
            !this._isCookieConsentCookieGeldig() ||
            this._isAnalyticsChoiceMissing()
        ) {
            this._modalElement.open();
        }
    }

    _resetOptInValue(optIn: any) {
        const match = [...this._optInElementen].find((optIn) => {
            // TODO onderstaande code moet bekeken worden
            return (optIn.id = optIn.name!);
        });
        if (match) {
            optIn.value = optIn.getAttribute(VlCookieConsent.attributePrefix + 'checked') != undefined;
        }
    }

    _processOptIns() {
        this._optInElementen.forEach((optIn: any) => {
            this._processOptIn({
                name: optIn.id,
                label: optIn.getAttribute(VlCookieConsent.attributePrefix + 'label'),
                description: optIn.getAttribute(VlCookieConsent.attributePrefix + 'description'),
                value: optIn.getAttribute(VlCookieConsent.attributePrefix + 'checked') != undefined,
                mandatory: optIn.getAttribute(VlCookieConsent.attributePrefix + 'mandatory') != undefined,
            });
        });
    }

    _processOptIn({
        name,
        label,
        description,
        value,
        mandatory,
        callback: { activated = null, deactivated = null } = {},
    }: any) {
        if (!this._bevatOptIn(name)) {
            const storedValue = this._getCookie(name);
            const optIn = (this._optIns[name] = {
                name: name,
                label: label,
                description: description,
                value: storedValue !== undefined ? storedValue : value,
                callback: {
                    activated: activated,
                    deactivated: deactivated,
                },
                mandatory: !!mandatory,
            });
            const optInTemplate = this._getOptInTemplate(optIn);
            if (optInTemplate) {
                this._formGridElement.appendChild(optInTemplate);
            }
        }
    }

    _submitOptIns() {
        Object.values(this._optIns).forEach((optIn: any) => {
            if (optIn.callback) {
                if (optIn.value || optIn.mandatory) {
                    if (optIn.callback.activated) {
                        optIn.callback.activated();
                    }
                } else {
                    if (optIn.callback.deactivated) {
                        optIn.callback.deactivated();
                    }
                }
            }
            this._setCookie(optIn.name, optIn.value || optIn.mandatory || false);
        });
    }

    _bevatOptIn(name: string) {
        return !!this._optIns[name];
    }

    _addFunctionalOptIn() {
        this._processOptIn({
            name: 'functional',
            label: 'Noodzakelijke cookies toestaan (verplicht)',
            description:
                'Noodzakelijke cookies helpen een website bruikbaarder te maken, door basisfuncties als paginanavigatie en toegang tot beveiligde gedeelten van de website mogelijk te maken. Zonder deze cookies kan de website niet naar behoren werken.',
            value: true,
            mandatory: true,
        });
    }

    _initAnalytics() {
        if (this.hasAttribute('analytics')) {
            console.warn(
                'Het attribuut `analytics` van `<vl-cookie-consent>` doet niets meer. Gebruik `analytics-level`.'
            );
        }

        const offeredLevel = this._readAnalyticsLevelAttribute('analytics-level') ?? 'none';
        const defaultLevel = this._readAnalyticsLevelAttribute('analytics-default-level') ?? offeredLevel;
        this._offeredAnalyticsLevel = offeredLevel;
        this._defaultAnalyticsLevel = lowestAnalyticsLevel(defaultLevel, offeredLevel);
        if (this._defaultAnalyticsLevel !== defaultLevel) {
            console.warn(
                `Het attribuut \`analytics-default-level\` van \`<vl-cookie-consent>\` is hoger dan \`analytics-level\`: ` +
                    `het niveau '${this._defaultAnalyticsLevel}' wordt vooraf aangevinkt.`
            );
        }

        if (offeredLevel !== 'none') {
            this._formGridElement.appendChild(this._getAnalyticsTemplate());
            this._buttonElement!.textContent = this._getButtonText();
        }
    }

    _readAnalyticsLevelAttribute(name: string): AnalyticsLevel | undefined {
        const value = this.getAttribute(name);
        if (value === null) {
            return undefined;
        }
        const level = parseAnalyticsLevel(value);
        if (!level) {
            console.warn(
                `Het attribuut \`${name}\` van \`<vl-cookie-consent>\` heeft een ongeldige waarde '${value}'. ` +
                    `Gebruik 'none', 'minimal' of 'detailed'.`
            );
        }
        return level;
    }

    _getAnalyticsTemplate() {
        const radios = analyticsLevelsUpTo(this._offeredAnalyticsLevel)
            .map((level) => `<vl-radio value="${level}">${ANALYTICS_LEVEL_LABELS[level]}</vl-radio>`)
            .join('');
        return this._template(`
        <div class="vl-column vl-column--12">
          <p>Om onze websites en apps te verbeteren, meten we met Matomo hoe ze gebruikt worden. Je kiest zelf hoeveel we meten.</p>
          <vl-radio-group id="analytics-level" name="analytics-level" label="Statistieken" block value="${this.analyticsLevel}">
            ${radios}
          </vl-radio-group>
        </div>
      `);
    }

    _connectMatomo() {
        const matomoId = this.getAttribute('matomo-id');
        const matomoUrl = this.getAttribute('matomo-url');
        if (!matomoId || !matomoUrl) {
            return;
        }
        if (this._offeredAnalyticsLevel === 'none') {
            console.warn(
                'Matomo laadt niet: `<vl-cookie-consent>` heeft naast `matomo-id` en `matomo-url` ook ' +
                    "`analytics-level` nodig, met als waarde 'minimal' of 'detailed'."
            );
            return;
        }
        connectMatomo(this, { siteId: parseInt(matomoId), url: matomoUrl });
    }

    _isAnalyticsChoiceMissing() {
        return (
            this._offeredAnalyticsLevel !== 'none' &&
            parseAnalyticsLevel(this._getCookie(this._analyticsLevelCookieName)) === undefined
        );
    }

    _submitAnalyticsLevel() {
        if (this._offeredAnalyticsLevel === 'none') {
            return;
        }
        const previousLevel = this.analyticsLevel;
        const chosenLevel =
            parseAnalyticsLevel(this._analyticsRadioGroupElement?.getAttribute('value')) ?? previousLevel;
        this._setCookie(this._analyticsLevelCookieName, chosenLevel);
        this._dispatchAnalyticsLevelChange(previousLevel);
    }

    _dispatchAnalyticsLevelChange(previousLevel: AnalyticsLevel) {
        const level = this.analyticsLevel;
        if (level !== previousLevel) {
            this.dispatchEvent(
                new CustomEvent('vl-analytics-level-change', { detail: { level }, bubbles: true, composed: true })
            );
        }
    }

    _getCookie(name: string) {
        name = this._cookiePrefix + name + '=';
        const cookies = document.cookie.split(';');
        for (let i = 0; i < cookies.length; i++) {
            let cookie = cookies[i];
            while (cookie.charAt(0) == ' ') {
                cookie = cookie.substring(1);
            }
            if (cookie.indexOf(name) == 0) {
                try {
                    return JSON.parse(cookie.substring(name.length, cookie.length));
                    // eslint-disable-next-line @typescript-eslint/no-unused-vars
                } catch (error) {
                    return cookie.substring(name.length, cookie.length);
                }
            }
        }
    }

    _getCookieConsentCookie() {
        return this._getCookie(this._cookieConsentCookieName);
    }

    _getCookieConsentDateCookie() {
        return this._getCookie(this._cookieConsentDateCookieName);
    }

    _setCookie(name: string, value: any) {
        document.cookie = this._cookiePrefix + name + '=' + value + ';Max-Age=2147483647;path=/;SameSite=Strict;';
    }

    _deleteCookie(name: string) {
        document.cookie = this._cookiePrefix + name + '=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/;';
    }

    _heeftCookieConsentDateCookie() {
        return this._getCookieConsentDateCookie() != undefined;
    }

    _isCookieConsentCookieGeldig() {
        return (
            !isNaN(this._getCookieConsentDateCookie()) &&
            new Date(this._getCookieConsentDateCookie()) > this._cookieConsentResetDate
        );
    }

    _ownerChangedCallback(oldValue: any, newValue: any) {
        this._ownerElements?.forEach((element: any) => (element.innerText = newValue));
    }

    _linkChangedCallback(oldValue: string, newValue: string) {
        this._linkElement!.innerText = newValue;
        this._linkElement!.href = newValue;
    }

    // Deze methode bewust apart gedefiniëerd als een arrow-functie
    // zodat dezelfde referentie meegegeven kan worden bij het verwijderen van de event listener.
    _dispatchCloseEvent = () => {
        this.dispatchEvent(new CustomEvent('vl-close'));
    };
}

declare global {
    interface HTMLElementTagNameMap {
        'vl-cookie-consent': VlCookieConsent;
    }
}
