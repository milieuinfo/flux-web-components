import { AnalyticsLevel } from '../analytics/analytics-level';
import { MatomoConfig, matomoTracker } from '../analytics/matomo/matomo-tracker.util';

type AnalyticsConsent = HTMLElement & { readonly analyticsLevel: AnalyticsLevel };

/**
 * Koppelt Matomo aan de keuze voor statistieken in `vl-cookie-consent`: Matomo volgt het niveau dat de bezoeker koos,
 * ook als die zijn keuze later wijzigt. Dit is de enige plek waar de toestemming en Matomo elkaar kennen.
 */
export const connectMatomo = (consent: AnalyticsConsent, config: MatomoConfig): void => {
    matomoTracker.configure(config);
    matomoTracker.setLevel(consent.analyticsLevel);
    consent.addEventListener('vl-analytics-level-change', (event) =>
        matomoTracker.setLevel((event as CustomEvent<{ level: AnalyticsLevel }>).detail.level)
    );
};
