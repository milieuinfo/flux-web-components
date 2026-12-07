import { registerWebComponents } from '@domg-wc/common';
import { html, TemplateResult } from 'lit';
import { ApplicationLink, VlHeader } from './index';

registerWebComponents([VlHeader]);

const identifier = '59188ff6-662b-45b9-b23a-964ad48c2bfb';

// root-niveau hooks: mocha draait deze voor/na elke test van elke suite in dit bestand, net zoals ze
// eerder als hooks van de omhullende describe deden
beforeEach(() => {
    cy.intercept('GET', /widgets.*vlaanderen\.be.*entry/, stubWidgetScriptMinimal()).as('widgetScript');
});

afterEach(() => {
    // awaitScript slaat het laden over als er al een script met dit id staat, dus zonder opkuis krijgt de volgende
    // test geen widget meer. Via document i.p.v. cy.get: het script hoeft er niet te zijn als een test vroeg faalt.
    document.querySelector('script#vl-header-widget')?.remove();
    // De component ruimt zijn container zelf op bij disconnect; deze regel vangt de gevallen op waarin dat niet
    // gebeurde, zodat een volgende test nooit twee #header__container-elementen ziet.
    document.querySelector('#header__container')?.remove();
    // Weg met de client en de opgevangen setProfile-calls van deze test: anders is de wachtvoorwaarde in
    // mountHeader meteen voldaan met de widget van de vorige test en lezen we diens configuratie uit.
    delete (window as unknown as Record<string, unknown>).globalHeaderClient;
    delete (window as unknown as Record<string, unknown>).__setProfileCalls;
});

/**
 * Alle tests van dit bestand delen eenzelfde window. Een test die eindigt terwijl zijn widget-script nog onderweg
 * is, laat dat script in de volgende test uitvoeren: dat vuurt daar een tweede 'widget.global_header.mounted' af
 * en overschrijft window.globalHeaderClient (inclusief de opgevangen setProfile-calls). Vandaar dat elke mount
 * hier wacht tot het script van deze test effectief uitgevoerd is - wachten op de response alleen volstaat niet.
 */
const mountHeader = (template: TemplateResult) => {
    cy.mount(template);
    cy.wait('@widgetScript');

    return cy.window().its('globalHeaderClient').should('exist');
};

describe('cypress-component - compliance components - vl-header-next - default', () => {
    beforeEach(() => {
        mountHeader(html`
            <body>
                <vl-header-next development identifier="${identifier}"></vl-header-next>
            </body>
        `);
    });

    it('should mount', () => {
        cy.get('vl-header-next');
        cy.get('#header__container');
    });

    it('should be accessible', () => {
        cy.injectAxe();

        cy.get('vl-header-next');
        cy.checkA11y('vl-header-next');
        cy.checkA11y('#header__container');
    });

    it('should render with fixed height', () => {
        cy.get('#header__container').should('have.css', 'min-height', '43px');
    });

    it('should wrap the global header in a <header> element so screenreaders pick it up as banner landmark', () => {
        cy.get('#header__container').should('have.prop', 'tagName', 'HEADER');
        cy.get('header[id="header__container"]').should('have.length', 1);
    });
});

describe('cypress-component - compliance components - vl-header-next - ready event', () => {
    it('should dispatch ready event when ready', () => {
        const onReady = cy.stub().as('ready');

        mountHeader(html`
            <body>
                <vl-header-next development identifier="${identifier}" @ready=${onReady}></vl-header-next>
            </body>
        `);

        cy.get('@ready').should('have.been.calledOnce');
    });
});

describe('cypress-component - compliance components - vl-header-next - applicationLinks', () => {
    const mockApplicationLinks: ApplicationLink[] = [
        {
            label: 'Link 1',
            href: '#link1',
        },
        {
            label: 'Link 2',
            href: '#link2',
        },
    ];

    it('should render the application links', () => {
        cy.viewport(1280, 800);

        cy.intercept('GET', /widgets.*vlaanderen\.be.*entry/, stubWidgetScriptWithApplicationLinks()).as(
            'widgetScript',
        );

        mountHeader(html`
            <body>
                <vl-header-next
                    development
                    identifier="${identifier}"
                    .applicationLinks=${mockApplicationLinks}
                ></vl-header-next>
            </body>
        `);

        cy.get('#header__container > div').shadow().find('button.access-menu-toggle__button').click();
        cy.get('#header__container > div')
            .shadow()
            .find(`a[href="${mockApplicationLinks[0].href}"]`)
            .contains(mockApplicationLinks[0].label);
        cy.get('#header__container > div')
            .shadow()
            .find(`a[href="${mockApplicationLinks[1].href}"]`)
            .contains(mockApplicationLinks[1].label);
    });
});

describe('cypress-component - compliance components - vl-header-next - remount while loading', () => {
    it('should mount the widget and set the application links once when the component is removed and added again while the script is loading', () => {
        const applicationLinks: ApplicationLink[] = [{ label: 'Link 1', href: '#link1' }];

        cy.intercept('GET', /widgets.*vlaanderen\.be.*entry/, { ...stubWidgetScriptCountingCalls(), delay: 1000 }).as(
            'slowWidgetScript',
        );
        cy.mount(html`
            <body>
                <vl-header-next
                    development
                    identifier="${identifier}"
                    .applicationLinks=${applicationLinks}
                ></vl-header-next>
            </body>
        `);
        remountHeader();

        cy.wait('@slowWidgetScript');
        // mount() en setApplicationMenuLinks() van alle lopende loadWidget-aanroepen volgen op hetzelfde laden van het
        // script, dus zodra er links gezet zijn, is elke aanroep klaar
        cy.window().its('globalHeaderClient.applicationMenuLinksCount').should('be.greaterThan', 0);

        cy.window().its('globalHeaderClient.mountCount').should('equal', 1);
        cy.window().its('globalHeaderClient.applicationMenuLinksCount').should('equal', 1);
    });
});

describe('cypress-component - compliance components - vl-header-next - skeleton', () => {
    it('should render the skeleton container', () => {
        mountHeader(html`
            <body>
                <vl-header-next development identifier="${identifier}" skeleton></vl-header-next>
            </body>
        `);

        cy.get('#header__skeleton').should('have.css', 'height', '43px');
    });
});

describe('cypress-component - compliance components - vl-header-next - PAPI profile token + idpData', () => {
    beforeEach(() => {
        cy.intercept('GET', /widgets.*vlaanderen\.be.*entry/, stubWidgetScriptCapturingSetProfile()).as('widgetScript');
        cy.intercept('GET', '/sso/ingelogde_gebruiker', { statusCode: 200, body: '' }).as('authActive');
        cy.intercept('GET', '/sso/papi_token', { statusCode: 401, body: '' }).as('defaultTokenUnset');
    });

    const lastSetProfileCall = (): Cypress.Chainable<Record<string, unknown>> =>
        cy
            .window()
            .its('__setProfileCalls', { timeout: 15000 })
            .should('have.length.greaterThan', 0)
            .then((calls: Record<string, unknown>[]) => calls[calls.length - 1]);

    it('should pass idpProfileToken via JS property when set', () => {
        mountHeader(html`
            <body>
                <vl-header-next
                    development
                    identifier="${identifier}"
                    .idpProfileToken=${'token-via-property'}
                ></vl-header-next>
            </body>
        `);
        cy.wait('@authActive');

        lastSetProfileCall().should((config) => {
            expect(config).to.include({ active: true, idpProfileToken: 'token-via-property' });
        });
    });

    it('should fetch and pass idpProfileToken via profile-token-url', () => {
        cy.intercept('GET', '/api/papi-token', {
            statusCode: 200,
            headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
            body: 'token-from-url',
        }).as('tokenFetch');

        mountHeader(html`
            <body>
                <vl-header-next
                    development
                    identifier="${identifier}"
                    profile-token-url="/api/papi-token"
                ></vl-header-next>
            </body>
        `);
        cy.wait('@authActive');
        cy.wait('@tokenFetch');

        lastSetProfileCall().should((config) => {
            expect(config).to.include({ active: true, idpProfileToken: 'token-from-url' });
        });
    });

    it('should let JS property win over profile-token-url', () => {
        cy.intercept('GET', '/api/papi-token', {
            statusCode: 200,
            headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
            body: 'token-from-url',
        }).as('tokenFetch');

        mountHeader(html`
            <body>
                <vl-header-next
                    development
                    identifier="${identifier}"
                    profile-token-url="/api/papi-token"
                    .idpProfileToken=${'token-via-property'}
                ></vl-header-next>
            </body>
        `);
        cy.wait('@authActive');

        lastSetProfileCall().should((config) => {
            expect(config).to.include({ idpProfileToken: 'token-via-property' });
        });
    });

    it('should not include idpProfileToken when user is not authenticated', () => {
        cy.intercept('GET', '/sso/ingelogde_gebruiker', { statusCode: 401, body: '' }).as('authInactive');

        mountHeader(html`
            <body>
                <vl-header-next
                    development
                    identifier="${identifier}"
                    .idpProfileToken=${'token-via-property'}
                ></vl-header-next>
            </body>
        `);
        cy.wait('@authInactive');

        lastSetProfileCall().should((config) => {
            expect(config).to.have.property('active', false);
            expect(config).to.not.have.property('idpProfileToken');
        });
    });

    it('should pass idpData via JS property when set', () => {
        const mockIdpData = {
            user: { firstName: 'John', name: 'Doe' },
        };

        mountHeader(html`
            <body>
                <vl-header-next development identifier="${identifier}" .idpData=${mockIdpData}></vl-header-next>
            </body>
        `);
        cy.wait('@authActive');

        lastSetProfileCall().should((config) => {
            expect(config).to.have.nested.property('idpData.user.firstName', 'John');
        });
    });

    it('should fetch and pass idpData via idp-data-url', () => {
        cy.intercept('GET', '/api/idp-data', {
            statusCode: 200,
            body: { user: { firstName: 'Jane', name: 'Smith' } },
        }).as('idpDataFetch');

        mountHeader(html`
            <body>
                <vl-header-next development identifier="${identifier}" idp-data-url="/api/idp-data"></vl-header-next>
            </body>
        `);
        cy.wait('@authActive');
        cy.wait('@idpDataFetch');

        lastSetProfileCall().should((config) => {
            expect(config).to.have.nested.property('idpData.user.firstName', 'Jane');
        });
    });

    it('should not include idpData when a papi token is present', () => {
        const mockIdpData = {
            user: { firstName: 'John', name: 'Doe' },
        };

        mountHeader(html`
            <body>
                <vl-header-next
                    development
                    identifier="${identifier}"
                    .idpProfileToken=${'token-via-property'}
                    .idpData=${mockIdpData}
                ></vl-header-next>
            </body>
        `);
        cy.wait('@authActive');

        lastSetProfileCall().should((config) => {
            expect(config).to.include({ active: true, idpProfileToken: 'token-via-property' });
            expect(config).to.not.have.property('idpData');
        });
    });

    it('should not fetch or include idpData when the user is not authenticated', () => {
        cy.intercept('GET', '/sso/ingelogde_gebruiker', { statusCode: 401, body: '' }).as('authInactive');
        cy.intercept('GET', '/api/idp-data', {
            statusCode: 200,
            body: { user: { firstName: 'Jane', name: 'Smith' } },
        }).as('idpDataFetch');

        mountHeader(html`
            <body>
                <vl-header-next development identifier="${identifier}" idp-data-url="/api/idp-data"></vl-header-next>
            </body>
        `);
        cy.wait('@authInactive');

        lastSetProfileCall().should((config) => {
            expect(config).to.have.property('active', false);
            expect(config).to.not.have.property('idpData');
        });
        cy.get('@idpDataFetch.all').should('have.length', 0);
    });

    it('should configure the session only once on initial load', () => {
        cy.intercept('GET', '/api/papi-token', {
            statusCode: 200,
            headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
            body: 'token-from-url',
        }).as('tokenFetch');

        mountHeader(html`
            <body>
                <vl-header-next
                    development
                    identifier="${identifier}"
                    profile-token-url="/api/papi-token"
                ></vl-header-next>
            </body>
        `);
        cy.wait('@authActive');
        cy.wait('@tokenFetch');

        lastSetProfileCall().should((config) => {
            expect(config).to.include({ active: true, idpProfileToken: 'token-from-url' });
        });
        cy.get('@authActive.all').should('have.length', 1);
        cy.get('@tokenFetch.all').should('have.length', 1);
    });

    it('should discard a stale overlapping configureSession call and keep the newest value', () => {
        cy.intercept('GET', '/api/slow-token', {
            statusCode: 200,
            headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
            body: 'stale-token',
            delay: 500,
        }).as('slowToken');

        mountHeader(html`
            <body>
                <vl-header-next
                    development
                    identifier="${identifier}"
                    profile-token-url="/api/slow-token"
                ></vl-header-next>
            </body>
        `);
        cy.wait('@authActive');

        cy.get('vl-header-next').then(($el) => {
            ($el[0] as VlHeader).idpProfileToken = 'fresh-token';
        });

        cy.wait('@slowToken');

        lastSetProfileCall().should((config) => {
            expect(config).to.include({ idpProfileToken: 'fresh-token' });
        });
    });

    describe('skip-to-content-id', () => {
        it('should not create a skip-link when skip-to-content-id is not set', () => {
            cy.mount(html`
                <body>
                    <vl-header-next development identifier="${identifier}"></vl-header-next>
                </body>
            `);

            cy.get('#header__container').find('a.vl-skip-link').should('not.exist');
        });

        it('should warn the user when skip-to-content-id is not set', () => {
            cy.spy(console, 'warn').as('warn');

            cy.mount(html`
                <body>
                    <vl-header-next development identifier="${identifier}"></vl-header-next>
                </body>
            `);

            cy.get('@warn').should(
                'have.been.calledWith',
                'vl-header-next -',
                'Denk eraan om een skip-to-content-id mee te geven zodat er een skip-link kan gerenderd worden.',
                'Gebruik hiervoor de ID van de eerste heading van de content.',
                '(WCAG 2.4.1: https://www.w3.org/WAI/WCAG21/Understanding/bypass-blocks.html)'
            );
        });

        it('should create the skip-link as the first focusable element in the header', () => {
            cy.mount(html`
                <body>
                    <vl-header-next
                        development
                        identifier="${identifier}"
                        skip-to-content-id="main-content"
                    ></vl-header-next>
                </body>
            `);

            cy.get('#header__container')
                .children()
                .first()
                .should('match', 'a[href="#main-content"].vl-skip-link')
                .and('contain.text', 'Ga meteen naar de inhoud');
        });

        it('should show the skip-link on focus', () => {
            cy.mount(html`
                <body>
                    <vl-header-next
                        development
                        identifier="${identifier}"
                        skip-to-content-id="main-content"
                    ></vl-header-next>
                </body>
            `);

            cy.get('#header__container')
                .find('a.vl-skip-link')
                .then(([skipLink]) => {
                    expect(skipLink.getBoundingClientRect().width).to.equal(1);
                    expect(skipLink.getBoundingClientRect().height).to.equal(1);
                    skipLink.focus();
                    expect(skipLink.getBoundingClientRect().width).to.be.greaterThan(1);
                    expect(skipLink.getBoundingClientRect().height).to.be.greaterThan(1);
                });
        });

        it('should move focus to the target element when the skip-link is activated', () => {
            cy.mount(html`
                <body>
                    <vl-header-next
                        development
                        identifier="${identifier}"
                        skip-to-content-id="main-content"
                    ></vl-header-next>
                    <main id="main-content">Inhoud</main>
                </body>
            `);

            cy.get('#header__container').find('a.vl-skip-link').click({ force: true });

            cy.get('#main-content').should('have.attr', 'tabindex', '-1').and('have.focus');
        });
    });
});

/** Verwijdert het component en zet het daarna terug op dezelfde plaats, zoals een host die zijn template her-rendert. */
const remountHeader = () =>
    cy.get('vl-header-next').then(($header) => {
        const header = $header[0];
        const parent = header.parentElement as HTMLElement;

        header.remove();
        parent.append(header);
    });

/** Telt de aanroepen van mount() en setApplicationMenuLinks() op de client. */
const stubWidgetScriptCountingCalls = () => ({
    statusCode: 200,
    headers: { 'Content-Type': 'application/javascript' },
    body: `
        window.globalHeaderClient = {
            mountCount: 0,
            applicationMenuLinksCount: 0,
            mount: function () {
                window.globalHeaderClient.mountCount += 1;
                return Promise.resolve();
            },
            accessMenu: {
                setProfile: () => {},
                setApplicationMenuLinks: function () {
                    window.globalHeaderClient.applicationMenuLinksCount += 1;
                    return Promise.resolve();
                },
            },
        };
        window.dispatchEvent(new Event('widget.global_header.mounted'));
    `,
});

const stubWidgetScriptMinimal = () => ({
    statusCode: 200,
    headers: { 'Content-Type': 'application/javascript' },
    body: `
        window.globalHeaderClient = {
            mount: () => Promise.resolve(),
            accessMenu: {
                setProfile: () => {},
                setApplicationMenuLinks: () => Promise.resolve(),
            },
        };
        window.dispatchEvent(new Event('widget.global_header.mounted'));
    `,
});

const stubWidgetScriptCapturingSetProfile = () => ({
    statusCode: 200,
    headers: { 'Content-Type': 'application/javascript' },
    body: `
        window.__setProfileCalls = [];
        window.globalHeaderClient = {
            mount: () => Promise.resolve(),
            accessMenu: {
                setProfile: (config) => { window.__setProfileCalls.push(config); return Promise.resolve(true); },
                setApplicationMenuLinks: () => Promise.resolve(),
            },
        };
        window.dispatchEvent(new Event('widget.global_header.mounted'));
    `,
});

const stubWidgetScriptWithApplicationLinks = () => ({
    statusCode: 200,
    headers: { 'Content-Type': 'application/javascript' },
    body: `
        window.globalHeaderClient = (() => {
            let appLinks = [];
            let shadowRoot = null;

            return {
                mount: function(headerElement) {
                    shadowRoot = headerElement.attachShadow({ mode: 'open' });
                    const btn = document.createElement('button');
                    btn.className = 'access-menu-toggle__button';
                    btn.onclick = function() {
                        appLinks.forEach(function(link) {
                            const a = document.createElement('a');
                            a.href = link.href;
                            a.textContent = link.label;
                            shadowRoot.appendChild(a);
                        });
                    };
                    shadowRoot.appendChild(btn);
                    return Promise.resolve();
                },
                accessMenu: {
                    setProfile: () => {},
                    setApplicationMenuLinks: function(links) {
                        appLinks = links;
                        return Promise.resolve();
                    },
                },
            };
        })();
        window.dispatchEvent(new Event('widget.global_header.mounted'));
    `,
});
