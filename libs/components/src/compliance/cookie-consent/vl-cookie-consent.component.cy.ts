import { registerWebComponents } from '@domg-wc/common';
import { html } from 'lit';
import { VlLinkComponent } from '../../atom/link';
import { matomoShadowDomLinkTracking } from '../analytics/matomo/matomo-shadow-dom-link-tracking.util';
import { matomoTracker } from '../analytics/matomo/matomo-tracker.util';
import { matomoWindow } from '../analytics/matomo/matomo-window.util';
import { VlCookieConsent } from './vl-cookie-consent.component';

registerWebComponents([VlCookieConsent, VlLinkComponent]);

const ANALYTICS_LEVEL_COOKIE = 'vl-cookie-consent-analytics-level';

const mountDefault = () => {
    return cy.mount(
        html`<vl-cookie-consent
            analytics-level="detailed"
            matomo-id="12345"
            matomo-url="fake-matomo-url"
            owner="test"
            link="test-link"
        ></vl-cookie-consent>`
    );
};

const cookieConsent = () => cy.get<VlCookieConsent>('vl-cookie-consent');
const modalDialog = () => cookieConsent().shadow().find('vl-modal').shadow().find('dialog');
const analyticsRadioGroup = () => cookieConsent().shadow().find('vl-radio-group#analytics-level');
const chooseAnalyticsLevel = (level: string) =>
    analyticsRadioGroup().find(`vl-radio[value="${level}"]`).shadow().find('input').click({ force: true });
const saveChoice = () => cookieConsent().shadow().find('vl-modal').find('vl-button[slot="button"]').click();

// de cookies, het niveau van Matomo en de shadow DOM link tracking leven anders door van de ene test naar de andere
beforeEach(() => {
    cy.clearCookies();
    matomoTracker.setLevel('none');
    matomoShadowDomLinkTracking.disable();
});

describe('cypress-component - compliance components - vl-cookie-consent', () => {
    beforeEach(() => {
        mountDefault();
    });

    it('should mount', () => {
        cookieConsent().shadow();
    });

    it('should be accessible', () => {
        cy.injectAxe();
        cy.checkA11y('vl-cookie-consent');
    });
});

describe('cypress-component - compliance components - vl-cookie-consent - content', () => {
    it('should contain the `Cookie-toestemming`', () => {
        mountDefault();

        cookieConsent().shadow().find('vl-modal').shadow().find('h2').contains('Cookie-toestemming');
    });

    it('should contain the given matomo id & matomo url', () => {
        mountDefault();

        cookieConsent().should('have.attr', 'matomo-id', '12345');
        cookieConsent().should('have.attr', 'matomo-url', 'fake-matomo-url');
        cookieConsent().should('have.attr', 'owner', 'test');
        cookieConsent().should('have.attr', 'link', 'test-link');
    });

    it('should focus the dialog itself so the text is read before the first link', () => {
        mountDefault();

        modalDialog().should('have.focus');
    });

    it('should emit event on close', () => {
        mountDefault();

        cy.createStubForEvent('vl-cookie-consent', 'vl-close');
        saveChoice();
        cy.get('@vl-close').should('have.been.called');
    });
});

describe('cypress-component - compliance components - vl-cookie-consent - analytics level', () => {
    it('should not offer a choice for statistics without analytics-level', () => {
        cy.mount(html`<vl-cookie-consent></vl-cookie-consent>`);

        analyticsRadioGroup().should('not.exist');
        cookieConsent().shadow().find('vl-button[slot="button"]').should('have.text', 'Ik begrijp het');
        cookieConsent().should('have.prop', 'analyticsLevel', 'none');
    });

    it('should only offer the levels up to analytics-level', () => {
        cy.mount(html`<vl-cookie-consent analytics-level="minimal"></vl-cookie-consent>`);

        analyticsRadioGroup()
            .find('vl-radio')
            .then(($radios) => $radios.toArray().map((radio) => radio.getAttribute('value')))
            .should('deep.equal', ['none', 'minimal']);
        cookieConsent().shadow().find('vl-button[slot="button"]').should('have.text', 'Bewaar keuze');
    });

    it('should offer all levels with analytics-level detailed', () => {
        cy.mount(html`<vl-cookie-consent analytics-level="detailed"></vl-cookie-consent>`);

        analyticsRadioGroup().find('vl-radio').should('have.length', 3);
        analyticsRadioGroup().should('have.attr', 'label', 'Statistieken');
    });

    it('should check analytics-level when no default level is given', () => {
        cy.mount(html`<vl-cookie-consent analytics-level="detailed"></vl-cookie-consent>`);

        analyticsRadioGroup().find('vl-radio[value="detailed"]').should('have.attr', 'checked');
        cookieConsent().should('have.prop', 'analyticsLevel', 'detailed');
    });

    it('should check analytics-default-level', () => {
        cy.mount(
            html`<vl-cookie-consent analytics-level="detailed" analytics-default-level="minimal"></vl-cookie-consent>`
        );

        analyticsRadioGroup().find('vl-radio[value="minimal"]').should('have.attr', 'checked');
        cookieConsent().should('have.prop', 'analyticsLevel', 'minimal');
    });

    it('should limit analytics-default-level to analytics-level and warn', () => {
        cy.window().then((win) => cy.spy(win.console, 'warn').as('consoleWarn'));

        cy.mount(
            html`<vl-cookie-consent analytics-level="minimal" analytics-default-level="detailed"></vl-cookie-consent>`
        );

        cookieConsent().should('have.prop', 'analyticsLevel', 'minimal');
        cy.get('@consoleWarn').should('have.been.calledWithMatch', 'analytics-default-level');
    });

    it('should warn about an invalid analytics-level', () => {
        cy.window().then((win) => cy.spy(win.console, 'warn').as('consoleWarn'));

        cy.mount(html`<vl-cookie-consent analytics-level="full"></vl-cookie-consent>`);

        analyticsRadioGroup().should('not.exist');
        cy.get('@consoleWarn').should('have.been.calledWithMatch', "ongeldige waarde 'full'");
    });

    it('should store the chosen level and emit vl-analytics-level-change', () => {
        cy.mount(html`<vl-cookie-consent analytics-level="detailed"></vl-cookie-consent>`);
        cy.createStubForEvent('vl-cookie-consent', 'vl-analytics-level-change');

        chooseAnalyticsLevel('none');
        saveChoice();

        cy.getCookie(ANALYTICS_LEVEL_COOKIE).should('have.property', 'value', 'none');
        cookieConsent().should('have.prop', 'analyticsLevel', 'none');
        cy.get('@vl-analytics-level-change')
            .should('have.been.calledOnce')
            .its('firstCall.args.0.detail')
            .should('deep.equal', { level: 'none' });
    });

    it('should store the default level without emitting vl-analytics-level-change when it is kept', () => {
        cy.mount(html`<vl-cookie-consent analytics-level="minimal"></vl-cookie-consent>`);
        cy.createStubForEvent('vl-cookie-consent', 'vl-analytics-level-change');

        saveChoice();

        cy.getCookie(ANALYTICS_LEVEL_COOKIE).should('have.property', 'value', 'minimal');
        cy.get('@vl-analytics-level-change').should('not.have.been.called');
    });

    it('should use the stored level', () => {
        cy.setCookie(ANALYTICS_LEVEL_COOKIE, 'minimal');

        cy.mount(html`<vl-cookie-consent analytics-level="detailed"></vl-cookie-consent>`);

        cookieConsent().should('have.prop', 'analyticsLevel', 'minimal');
        analyticsRadioGroup().find('vl-radio[value="minimal"]').should('have.attr', 'checked');
    });

    it('should limit the stored level to analytics-level', () => {
        cy.setCookie(ANALYTICS_LEVEL_COOKIE, 'detailed');

        cy.mount(html`<vl-cookie-consent analytics-level="minimal"></vl-cookie-consent>`);

        cookieConsent().should('have.prop', 'analyticsLevel', 'minimal');
    });

    it('should restore the default level on reset', () => {
        cy.mount(html`<vl-cookie-consent analytics-level="detailed"></vl-cookie-consent>`);
        chooseAnalyticsLevel('minimal');
        saveChoice();
        cy.createStubForEvent('vl-cookie-consent', 'vl-analytics-level-change');

        cookieConsent().then(($cookieConsent) => $cookieConsent[0].reset());

        cy.getCookie(ANALYTICS_LEVEL_COOKIE).should('be.null');
        cookieConsent().should('have.prop', 'analyticsLevel', 'detailed');
        analyticsRadioGroup().should('have.attr', 'value', 'detailed');
        cy.get('@vl-analytics-level-change')
            .its('firstCall.args.0.detail')
            .should('deep.equal', { level: 'detailed' });
    });

    it('should open when no level is stored, also after an earlier consent', () => {
        cy.setCookie('vl-cookie-consent-cookie-consent', 'true');
        cy.setCookie('vl-cookie-consent-cookie-consent-date', String(Date.now()));

        cy.mount(html`<vl-cookie-consent analytics-level="minimal"></vl-cookie-consent>`);

        modalDialog().should('have.attr', 'open');
    });

    it('should not open after an earlier consent without analytics-level', () => {
        cy.setCookie('vl-cookie-consent-cookie-consent', 'true');
        cy.setCookie('vl-cookie-consent-cookie-consent-date', String(Date.now()));

        cy.mount(html`<vl-cookie-consent></vl-cookie-consent>`);

        modalDialog().should('not.have.attr', 'open');
    });

    it('should warn about the deprecated analytics attribute', () => {
        cy.window().then((win) => cy.spy(win.console, 'warn').as('consoleWarn'));

        cy.mount(html`<vl-cookie-consent analytics></vl-cookie-consent>`);

        cy.get('@consoleWarn').should('have.been.calledWithMatch', 'analytics-level');
    });
});

describe('cypress-component - compliance components - vl-cookie-consent - matomo', () => {
    let commandsBefore = 0;
    const commandsSinceMount = () => (matomoWindow()._paq ?? []).slice(commandsBefore);

    // Matomo start 1 keer per pagina: start het hier, zodat elke test vertrekt van een gestart Matomo op niveau none
    beforeEach(() => {
        matomoTracker.configure({ siteId: 12345, url: 'fake-matomo-url' });
        matomoTracker.setLevel('minimal');
        matomoTracker.setLevel('none');
        commandsBefore = matomoWindow()._paq?.length ?? 0;
    });

    it('should let Matomo track without cookies at the default level minimal', () => {
        cy.mount(html`
            <vl-cookie-consent
                analytics-level="detailed"
                analytics-default-level="minimal"
                matomo-id="12345"
                matomo-url="fake-matomo-url"
            ></vl-cookie-consent>
        `);

        cy.then(() => expect(commandsSinceMount()).to.deep.equal([['setConsentGiven', false]]));
    });

    it('should let Matomo track with cookies and links at level detailed', () => {
        cy.mount(html`
            <vl-cookie-consent
                analytics-level="detailed"
                matomo-id="12345"
                matomo-url="fake-matomo-url"
            ></vl-cookie-consent>
        `);

        cy.then(() => expect(commandsSinceMount()).to.deep.equal([['setConsentGiven'], ['enableLinkTracking']]));
    });

    it('should stop Matomo when the visitor chooses no statistics', () => {
        cy.mount(html`
            <vl-cookie-consent
                analytics-level="detailed"
                matomo-id="12345"
                matomo-url="fake-matomo-url"
            ></vl-cookie-consent>
        `);

        chooseAnalyticsLevel('none');
        saveChoice();

        cy.then(() =>
            expect(commandsSinceMount().slice(-2)).to.deep.equal([['requireConsent'], ['forgetCookieConsentGiven']])
        );
    });

    it('should not load Matomo with matomo-id and matomo-url but without analytics-level', () => {
        cy.window().then((win) => cy.spy(win.console, 'warn').as('consoleWarn'));

        cy.mount(html`<vl-cookie-consent matomo-id="12345" matomo-url="fake-matomo-url"></vl-cookie-consent>`);

        cy.get('@consoleWarn').should('have.been.calledWithMatch', 'analytics-level');
        cy.then(() => expect(commandsSinceMount()).to.deep.equal([]));
    });
});

describe('cypress-component - compliance components - vl-cookie-consent - matomo shadow DOM link tracking', () => {
    const DOCUMENT_URL = 'https://www.example.com/document/123';
    const EXTERNAL_URL = 'https://www.example.com/pagina';

    const paqCommands = (name: string) => (matomoWindow()._paq ?? []).filter(([command]) => command === name);

    const mountWithLinks = (analyticsLevel: string) =>
        cy.mount(html`
            <vl-cookie-consent
                auto-open-disabled
                analytics-level=${analyticsLevel}
                matomo-id="12345"
                matomo-url="fake-matomo-url"
            ></vl-cookie-consent>
            <div id="links" @click=${(event: Event) => event.preventDefault()}>
                <vl-link id="document-link" class="matomo_download" href=${DOCUMENT_URL}>Document</vl-link>
                <vl-link id="external-link" href=${EXTERNAL_URL}>Externe pagina</vl-link>
            </div>
        `);

    const clickLink = (id: string) => cy.get(`#${id}`).shadow().find('a').click({ force: true });

    it('should not track links in the shadow DOM at level minimal', () => {
        const trackLinksBefore = paqCommands('trackLink').length;
        mountWithLinks('minimal');

        clickLink('document-link');

        cy.then(() => expect(paqCommands('trackLink')).to.have.length(trackLinksBefore));
    });

    it('should add one Matomo listener at level detailed', () => {
        mountWithLinks('detailed');
        mountWithLinks('detailed');

        cy.then(() => expect(paqCommands('addListener')).to.have.length(1));
    });

    it('should track a link in the shadow DOM with the Matomo class of the component at level detailed', () => {
        mountWithLinks('detailed');

        clickLink('document-link');

        cy.then(() => expect(paqCommands('trackLink').pop()).to.deep.equal(['trackLink', DOCUMENT_URL, 'download']));
    });

    it('should pass a click on a link in the shadow DOM to the link tracking handlers of Matomo at level detailed', () => {
        const matomoHandler = cy.stub().as('matomoHandler');
        mountWithLinks('detailed');
        // wat Matomo bij het laden doet met het object uit het 'addListener' commando
        cy.then(() => {
            const [, listenerTarget] = paqCommands('addListener')[0];
            (listenerTarget as EventTarget).addEventListener('click', matomoHandler);
        });

        clickLink('external-link');

        cy.get('@matomoHandler').should('have.been.calledOnce');
        cy.get('#external-link')
            .shadow()
            .find('a')
            .then(($link) => expect(matomoHandler.firstCall.args[0].target).to.equal($link[0]));
    });
});
