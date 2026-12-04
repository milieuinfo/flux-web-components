import { AnalyticsLevel } from '../analytics-level';
import { matomoShadowDomLinkTracking } from './matomo-shadow-dom-link-tracking.util';
import { MatomoTracker } from './matomo-tracker.util';
import { matomoWindow } from './matomo-window.util';

describe('jest - components - analytics - matomo tracker', () => {
    const CONFIG = { siteId: 789, url: '//matomo.test.com/' };

    let enableShadowDomLinkTracking: jest.SpyInstance;
    let disableShadowDomLinkTracking: jest.SpyInstance;
    let trackers: MatomoTracker[];

    const createTracker = (level?: AnalyticsLevel): MatomoTracker => {
        const tracker = new MatomoTracker();
        trackers.push(tracker);
        tracker.configure(CONFIG);
        if (level) {
            tracker.setLevel(level);
        }
        return tracker;
    };

    const commands = () => matomoWindow()._paq ?? [];
    const commandNames = () => commands().map(([name]) => name);
    const clearCommands = () => (matomoWindow()._paq = []);
    const matomoScript = () => document.getElementById('vl-matomo-tracker-script') as HTMLScriptElement | null;
    const changeHash = (hash: string) => {
        window.location.hash = hash;
        window.dispatchEvent(new HashChangeEvent('hashchange'));
    };

    beforeEach(() => {
        trackers = [];
        delete matomoWindow()._paq;
        matomoScript()?.remove();
        enableShadowDomLinkTracking = jest.spyOn(matomoShadowDomLinkTracking, 'enable').mockImplementation(() => {});
        disableShadowDomLinkTracking = jest.spyOn(matomoShadowDomLinkTracking, 'disable').mockImplementation(() => {});
    });

    afterEach(() => {
        // de hashchange listener van een tracker uit een vorige test mag niet meer meetellen
        trackers.forEach((tracker) => tracker.setLevel('none'));
        jest.restoreAllMocks();
        window.location.hash = '';
    });

    describe('start', () => {
        it('should not load Matomo without configuration', () => {
            new MatomoTracker().setLevel('detailed');

            expect(matomoWindow()._paq).toBeUndefined();
            expect(matomoScript()).toBeNull();
        });

        it('should not load Matomo at level none', () => {
            createTracker('none');

            expect(matomoWindow()._paq).toBeUndefined();
            expect(matomoScript()).toBeNull();
        });

        it('should track 1 page view without cookies at level minimal', () => {
            createTracker('minimal');

            expect(commands()).toEqual([
                ['requireCookieConsent'],
                ['setTrackerUrl', '//matomo.test.com/piwik.php'],
                ['setSiteId', 789],
                ['trackPageView'],
            ]);
            expect(enableShadowDomLinkTracking).not.toHaveBeenCalled();
        });

        it('should track with cookies and links at level detailed', () => {
            createTracker('detailed');

            expect(commands()).toEqual([
                ['requireCookieConsent'],
                ['setTrackerUrl', '//matomo.test.com/piwik.php'],
                ['setSiteId', 789],
                ['setCookieConsentGiven'],
                ['enableLinkTracking'],
                ['trackPageView'],
            ]);
            expect(enableShadowDomLinkTracking).toHaveBeenCalledTimes(1);
        });

        it('should keep the commands the application pushed before', () => {
            matomoWindow()._paq = [['setExcludedQueryParams', ['token']]];

            createTracker('minimal');

            expect(commands()[0]).toEqual(['setExcludedQueryParams', ['token']]);
            expect(commandNames()).toContain('trackPageView');
        });

        it('should load the Matomo script once', () => {
            createTracker('minimal');
            createTracker('detailed');

            expect(matomoScript()?.src).toContain('//matomo.test.com/piwik.js');
            expect(matomoScript()?.async).toBe(true);
            expect(document.querySelectorAll('#vl-matomo-tracker-script')).toHaveLength(1);
        });

        it('should not push anything when the level does not change', () => {
            const tracker = createTracker('minimal');
            clearCommands();

            tracker.setLevel('minimal');

            expect(commands()).toEqual([]);
        });
    });

    describe('level change', () => {
        it('should give cookie consent and enable link tracking from minimal to detailed', () => {
            const tracker = createTracker('minimal');
            clearCommands();

            tracker.setLevel('detailed');

            expect(commands()).toEqual([['setCookieConsentGiven'], ['enableLinkTracking']]);
            expect(enableShadowDomLinkTracking).toHaveBeenCalledTimes(1);
        });

        it('should forget cookie consent and disable shadow DOM link tracking from detailed to minimal', () => {
            const tracker = createTracker('detailed');
            clearCommands();

            tracker.setLevel('minimal');

            expect(commands()).toEqual([['forgetCookieConsentGiven']]);
            expect(disableShadowDomLinkTracking).toHaveBeenCalled();
        });

        it('should stop tracking and remove the cookies at level none', () => {
            const tracker = createTracker('detailed');
            clearCommands();

            tracker.setLevel('none');

            expect(commands()).toEqual([['requireConsent'], ['forgetCookieConsentGiven']]);
            expect(disableShadowDomLinkTracking).toHaveBeenCalled();
        });

        it('should resume tracking without cookies from none to minimal', () => {
            const tracker = createTracker('minimal');
            tracker.setLevel('none');
            clearCommands();

            tracker.setLevel('minimal');

            expect(commands()).toEqual([['setConsentGiven', false]]);
        });

        it('should resume tracking with cookies and links from none to detailed', () => {
            const tracker = createTracker('minimal');
            tracker.setLevel('none');
            clearCommands();

            tracker.setLevel('detailed');

            expect(commands()).toEqual([['setConsentGiven'], ['enableLinkTracking']]);
            expect(enableShadowDomLinkTracking).toHaveBeenCalledTimes(1);
        });

        it('should start Matomo when the level rises from none before Matomo started', () => {
            const tracker = createTracker('none');

            tracker.setLevel('minimal');

            expect(commandNames()).toEqual(['requireCookieConsent', 'setTrackerUrl', 'setSiteId', 'trackPageView']);
            expect(matomoScript()).not.toBeNull();
        });
    });

    describe('hashchange', () => {
        it('should track a page view on hashchange at level detailed', () => {
            createTracker('detailed');
            const previousUrl = window.location.href;
            clearCommands();

            changeHash('#/aanvraag');

            expect(commands()).toEqual([
                ['setReferrerUrl', previousUrl],
                ['setCustomUrl', window.location.href],
                ['setDocumentTitle', document.title],
                ['trackPageView'],
            ]);
            expect(window.location.href).toContain('#/aanvraag');
        });

        it('should not track a page view on hashchange at level minimal', () => {
            createTracker('minimal');
            clearCommands();

            changeHash('#/aanvraag');

            expect(commands()).toEqual([]);
        });

        it('should use the last URL as referrer after a hashchange at level minimal', () => {
            const tracker = createTracker('minimal');
            changeHash('#/stap-1');
            const urlOfStep1 = window.location.href;
            tracker.setLevel('detailed');
            clearCommands();

            changeHash('#/stap-2');

            expect(commands()[0]).toEqual(['setReferrerUrl', urlOfStep1]);
        });
    });
});
