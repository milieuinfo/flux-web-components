import { Meta } from '@storybook/web-components-vite';
import { html, nothing } from 'lit';
import { keyed } from 'lit/directives/keyed.js';
import { story } from '@resources/utils-storybook';
import '../vl-cookie-consent.component';
import { cookieConsentArgs, cookieConsentArgTypes } from './vl-cookie-consent.stories-arg';
import cookieConsentDoc from './vl-cookie-consent.stories-doc.mdx';

export default {
    id: 'components-compliance-cookie-consent',
    title: 'Components - Compliance/cookie-consent',
    tags: ['autodocs'],
    args: cookieConsentArgs,
    argTypes: cookieConsentArgTypes,
    parameters: {
        layout: 'fullscreen',
        docs: {
            page: cookieConsentDoc,
        },
    },
} as Meta<typeof cookieConsentArgs>;

const Template = story(
    cookieConsentArgs,
    ({
        analyticsLevel,
        analyticsDefaultLevel,
        autoOptInFunctionalDisabled,
        owner,
        link,
        matomoId,
        matomoUrl,
        onClose,
        onAnalyticsLevelChange,
    }) => {
        const cookieConsent = () => document.querySelector<any>('#cookie-consent');
        // story() zet args met de standaardwaarde op nothing
        const offersAnalytics = analyticsLevel !== nothing && !!analyticsLevel;

        // de component leest de attributen voor statistieken en Matomo eenmalig: bij een wijziging een nieuw exemplaar
        return html`
            <div>
                ${keyed(
                    [analyticsLevel, analyticsDefaultLevel, matomoId, matomoUrl].map(String).join('|'),
                    html`
                        <vl-cookie-consent
                            id="cookie-consent"
                            analytics-level=${analyticsLevel}
                            analytics-default-level=${analyticsDefaultLevel}
                            matomo-id=${matomoId}
                            matomo-url=${matomoUrl}
                            auto-open-disabled=""
                            ?auto-opt-in-functional-disabled=${autoOptInFunctionalDisabled}
                            owner=${owner}
                            link=${link}
                            @vl-close=${onClose}
                            @vl-analytics-level-change=${onAnalyticsLevelChange}
                        ></vl-cookie-consent>
                    `
                )}
                <div
                    style="display: flex; flex-wrap: wrap; gap: var(--vl-spacing--xsmall); padding: var(--vl-spacing--normal);"
                >
                    <vl-button id="button-open-cookie-consent" @click=${() => cookieConsent()?.open()}>
                        Open cookie-consent
                    </vl-button>
                    ${offersAnalytics
                        ? html`
                              <vl-button
                                  id="button-reset-cookie-consent"
                                  secondary
                                  @click=${() => cookieConsent()?.reset()}
                              >
                                  Reset cookie-consent
                              </vl-button>
                          `
                        : nothing}
                </div>
            </div>
        `;
    }
);

export const CookieConsentDefault = Template.bind({});
CookieConsentDefault.storyName = 'vl-cookie-consent - default';

export const CookieConsentAnalytics = Template.bind({});
CookieConsentAnalytics.storyName = 'vl-cookie-consent - analytics';
CookieConsentAnalytics.args = {
    analyticsLevel: 'detailed',
};
