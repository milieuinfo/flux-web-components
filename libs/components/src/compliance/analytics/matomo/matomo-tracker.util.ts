import { AnalyticsLevel } from '../analytics-level';
import { matomoShadowDomLinkTracking } from './matomo-shadow-dom-link-tracking.util';
import { matomoWindow } from './matomo-window.util';

export type MatomoConfig = {
    /** Het site-id in de Matomo-omgeving */
    siteId: number;
    /** De URL van de Matomo-omgeving, met een `/` op het einde (bv. 'https://stats.example.com/') */
    url: string;
};

const MATOMO_SCRIPT_ID = 'vl-matomo-tracker-script';

/**
 * Laadt Matomo en stemt de metingen af op een niveau:
 * - `none`: Matomo laadt niet. Gestart Matomo verstuurt niets meer en verwijdert zijn cookies.
 * - `minimal`: 1 pageview per geladen pagina, zonder cookies.
 * - `detailed`: cookies, link tracking (ook in de shadow DOM) en een pageview bij elk `hashchange` event.
 *
 * De tracker weet niet waar het niveau vandaan komt: de toestemming van de bezoeker staat er los van.
 */
export class MatomoTracker {
    private config: MatomoConfig | undefined;
    private level: AnalyticsLevel = 'none';
    private started = false;
    private currentUrl = window.location.href;

    configure(config: MatomoConfig): void {
        this.config = config;
    }

    setLevel(level: AnalyticsLevel): void {
        if (!this.config || level === this.level) {
            return;
        }
        const previousLevel = this.level;
        this.level = level;

        if (!this.started) {
            if (level !== 'none') {
                this.start(this.config, level);
            }
            return;
        }

        if (level === 'none') {
            this.stop();
        } else if (previousLevel === 'none') {
            this.resume(level);
        } else if (level === 'detailed') {
            this.push('setCookieConsentGiven');
            this.enableDetailedTracking();
        } else {
            this.disableDetailedTracking();
        }
    }

    private start({ siteId, url }: MatomoConfig, level: AnalyticsLevel): void {
        this.started = true;
        this.currentUrl = window.location.href;

        // zonder cookies tot setCookieConsentGiven
        this.push('requireCookieConsent');
        this.push('setTrackerUrl', url + 'piwik.php');
        this.push('setSiteId', siteId);
        if (level === 'detailed') {
            this.push('setCookieConsentGiven');
            this.enableDetailedTracking();
        }
        this.push('trackPageView');

        this.loadMatomoScript(url);
        window.addEventListener('hashchange', this.handleHashChange);
    }

    private stop(): void {
        // Matomo verstuurt niets meer tot setConsentGiven, en verwijdert zijn cookies
        this.push('requireConsent');
        this.push('forgetCookieConsentGiven');
        matomoShadowDomLinkTracking.disable();
    }

    private resume(level: AnalyticsLevel): void {
        if (level === 'detailed') {
            this.push('setConsentGiven');
            this.enableDetailedTracking();
        } else {
            // false: toestemming om te meten, maar zonder cookies
            this.push('setConsentGiven', false);
        }
    }

    private enableDetailedTracking(): void {
        this.push('enableLinkTracking');
        matomoShadowDomLinkTracking.enable();
    }

    // Matomo kent geen tegenhanger van enableLinkTracking: zijn eigen link tracking blijft zonder cookies actief tot
    // de pagina herladen wordt.
    private disableDetailedTracking(): void {
        this.push('forgetCookieConsentGiven');
        matomoShadowDomLinkTracking.disable();
    }

    private readonly handleHashChange = (): void => {
        const referrerUrl = this.currentUrl;
        this.currentUrl = window.location.href;
        if (this.level !== 'detailed') {
            return;
        }
        this.push('setReferrerUrl', referrerUrl);
        this.push('setCustomUrl', this.currentUrl);
        this.push('setDocumentTitle', document.title);
        this.push('trackPageView');
    };

    private push(...command: unknown[]): void {
        const win = matomoWindow();
        win._paq = win._paq || [];
        win._paq.push(command);
    }

    private loadMatomoScript(url: string): void {
        if (document.getElementById(MATOMO_SCRIPT_ID)) {
            return;
        }

        const script = document.createElement('script');
        script.id = MATOMO_SCRIPT_ID;
        script.async = true;
        script.src = url + 'piwik.js';

        const firstScript = document.getElementsByTagName('script')[0];
        if (firstScript?.parentNode) {
            firstScript.parentNode.insertBefore(script, firstScript);
        } else {
            document.head.appendChild(script);
        }
    }
}

export const matomoTracker = new MatomoTracker();
