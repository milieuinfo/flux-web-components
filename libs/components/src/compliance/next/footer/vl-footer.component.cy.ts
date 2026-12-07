import { registerWebComponents } from '@domg-wc/common';
import { html } from 'lit';
import { VlFooter } from './vl-footer.component';

registerWebComponents([VlFooter]);

type MountDefaultProps = {
    development: boolean;
    identifier: string;
    onReady: (evt: CustomEvent) => void;
};

const mountDefault = (props: MountDefaultProps) => {
    cy.mount(html`
        <body>
            <vl-footer-next
                ?development=${props.development}
                identifier=${props.identifier}
                @ready=${(evt: CustomEvent) => props.onReady(evt)}
            ></vl-footer-next>
        </body>
    `);

    // elke test moet wachten tot het widget-script uitgevoerd is
    cy.wait('@widgetScript');

    return cy.window().its('globalFooterClient').should('exist');
};

const props: MountDefaultProps = {
    development: false,
    identifier: '0337f8dc-3266-4e7a-8f4a-95fd65189e5b',
    onReady: () => console.log('ready'),
};

// root-niveau hooks: mocha draait deze voor/na elke test van elke suite in dit bestand, net zoals ze
// eerder als hooks van de omhullende describe deden
beforeEach(() => {
    // zonder deze intercept haalt elke test het echte widget-script op bij widgets.(tni-)vlaanderen.be: traag,
    // buiten onze controle en dus regelmatig falend
    cy.intercept('GET', /widgets.*vlaanderen\.be.*entry/, stubWidgetScript()).as('widgetScript');
});

afterEach(() => {
    // awaitScript slaat het laden over als er al een script met dit id staat, dus zonder opkuis krijgt de volgende
    // test geen widget meer. Via document i.p.v. cy.get: het script hoeft er niet te zijn als een test vroeg faalt.
    document.querySelector('script#vl-footer-widget')?.remove();
    // De component ruimt zijn container zelf op bij disconnect; deze regel vangt de gevallen op waarin dat niet
    // gebeurde, zodat een volgende test nooit twee #footer__container-elementen ziet.
    document.querySelector('#footer__container')?.remove();
    // Weg met de client van deze test, anders is de wachtvoorwaarde in mountDefault meteen voldaan.
    delete (window as unknown as Record<string, unknown>).globalFooterClient;
    // Een regressie mount zonder doelelement: de widget hangt dan onderaan body en overleeft de opkuis van de
    // container, waardoor de volgende test een landmark te veel ziet.
    document.querySelector('body > .vlw__footer')?.remove();
});

describe('cypress-component - compliance components - vl-footer-next - default', () => {
    beforeEach(() => {
        mountDefault(props);
    });

    it('should mount', () => {
        cy.get('vl-footer-next');
    });

    it('should be accessible', () => {
        cy.get('vl-footer-next');

        cy.injectAxe();
        cy.checkA11y('vl-footer-next');
    });
});

describe('cypress-component - compliance components - vl-footer-next - properties default', () => {
    it('should have default values properties', () => {
        mountDefault(props);

        cy.get('vl-footer-next').should('not.have.attr', 'development', props.development);
        cy.get('vl-footer-next').should('have.attr', 'identifier', props.identifier);
    });
});

describe('cypress-component - compliance components - vl-footer-next - properties reflect', () => {
    it('should reflect the <development> attribute', () => {
        mountDefault({ ...props, development: true });

        cy.get('vl-footer-next').should('have.attr', 'development', '');
    });

    it('should reflect the <identifier> attribute', () => {
        mountDefault({ ...props, identifier: 'TEST_IDENTIFIER' });

        cy.get('vl-footer-next').should('have.attr', 'identifier', 'TEST_IDENTIFIER');
    });
});

describe('cypress-component - compliance components - vl-footer-next - events', () => {
    it('should emit ready event', () => {
        // mountDefault hangt de listener via @ready op het element zelf;
        // de component vuurt 'ready' af zodra de widget gemount is
        mountDefault({ ...props, development: true, onReady: cy.stub().as('ready') });

        cy.get('@ready').should('have.been.calledOnce');
    });
});

describe('cypress-component - compliance components - vl-footer-next - sticky footer spacer', () => {
    const RESERVED_HEIGHT_VAR = '--vl-footer--bar-reserved-height';

    afterEach(() => {
        document.documentElement.style.removeProperty(RESERVED_HEIGHT_VAR);
    });

    it('should reserve space for the fixed footer bar on the container', () => {
        mountDefault({ ...props, development: true, identifier: 'TEST_IDENTIFIER' });

        cy.get('#footer__container').should('have.css', 'min-height', '48px');
    });

    it('should let consumers override the reserved height via CSS variable', () => {
        document.documentElement.style.setProperty(RESERVED_HEIGHT_VAR, '60px');
        mountDefault({ ...props, development: true, identifier: 'TEST_IDENTIFIER' });

        cy.get('#footer__container').should('have.css', 'min-height', '60px');
    });

    it('should let consumers disable the reservation via CSS variable', () => {
        document.documentElement.style.setProperty(RESERVED_HEIGHT_VAR, '0px');
        mountDefault({ ...props, development: true, identifier: 'TEST_IDENTIFIER' });

        cy.get('#footer__container').should('have.css', 'min-height', '0px');
    });
});

describe('cypress-component - compliance components - vl-footer-next - contentinfo landmark', () => {
    const WIDGET_IN_CONTAINER = '#footer__container #footer > .vlw__footer';

    it('should mount the widget in the footer container', () => {
        mountDefault(props);

        cy.get(WIDGET_IN_CONTAINER).should('have.length', 1);
        shouldHaveSingleFooterLandmark();
    });

    it('should keep one footer landmark when the component is removed and added again after loading', () => {
        mountDefault(props);
        cy.get(WIDGET_IN_CONTAINER).should('exist');

        remountFooter();

        cy.get(WIDGET_IN_CONTAINER).should('have.length', 1);
        shouldHaveSingleFooterLandmark();
    });

    it('should keep the widget mounted when the unmount of a removal after loading finishes after adding it again', () => {
        mountDefault(props);
        cy.get(WIDGET_IN_CONTAINER).should('exist');

        remountFooter();
        cy.window().its('globalFooterClient.unmountedCount').should('eq', 1);

        cy.get(WIDGET_IN_CONTAINER).should('have.length', 1);
        shouldHaveSingleFooterLandmark();
    });

    it('should keep the widget mounted when the unmount of a removal after loading finishes after adding a new component', () => {
        mountDefault(props);
        cy.get(WIDGET_IN_CONTAINER).should('exist');

        replaceFooter();
        cy.window().its('globalFooterClient.unmountedCount').should('eq', 1);

        cy.get(WIDGET_IN_CONTAINER).should('have.length', 1);
        shouldHaveSingleFooterLandmark();
    });

    it('should not mount the widget when the component is removed while the script is loading', () => {
        interceptSlowWidgetScript();
        cy.mount(footerTemplate());
        cy.get('vl-footer-next').then(($footer) => $footer[0].remove());

        cy.wait('@slowWidgetScript');
        cy.window().its('globalFooterClient').should('exist');

        cy.get('.vlw__footer').should('not.exist');
        cy.get('#footer__container').should('not.exist');
        cy.get('[role="contentinfo"]').should('not.exist');
    });

    it('should keep one footer landmark when the component is removed and added again while the script is loading', () => {
        interceptSlowWidgetScript();
        cy.mount(footerTemplate());
        remountFooter();

        cy.wait('@slowWidgetScript');

        cy.get(WIDGET_IN_CONTAINER).should('have.length', 1);
        shouldHaveSingleFooterLandmark();
    });

    it('should mount the widget when a new component is added before the old one is removed', () => {
        mountDefault(props);
        cy.get(WIDGET_IN_CONTAINER).should('exist');

        cy.get('vl-footer-next').then(($footer) => {
            const newFooter = document.createElement('vl-footer-next');

            newFooter.setAttribute('identifier', props.identifier);
            $footer[0].after(newFooter);
            $footer[0].remove();
        });
        cy.window().its('globalFooterClient.unmountedCount').should('eq', 1);

        cy.get(WIDGET_IN_CONTAINER).should('have.length', 1);
        shouldHaveSingleFooterLandmark();
    });

    it('should remove the footer container when the client has no unmount', () => {
        const widgetScriptWithoutUnmount = {
            ...stubWidgetScript(),
            body: 'window.globalFooterClient = { mount: () => Promise.resolve(true) };',
        };

        cy.intercept('GET', /widgets.*vlaanderen\.be.*entry/, widgetScriptWithoutUnmount).as('scriptWithoutUnmount');
        cy.mount(footerTemplate());
        cy.wait('@scriptWithoutUnmount');
        cy.window().its('globalFooterClient').should('exist');

        cy.get('vl-footer-next').then(($footer) => $footer[0].remove());

        cy.get('#footer__container').should('not.exist');
    });
});

const footerTemplate = () => html`
    <body>
        <vl-footer-next identifier=${props.identifier}></vl-footer-next>
    </body>
`;

/**
 * Vertraagt het widget-script zodat een test het component kan verwijderen terwijl het laden nog bezig is. Cypress
 * matcht de laatst geregistreerde route eerst, dus dit overschrijft de intercept van de root-beforeEach.
 */
const interceptSlowWidgetScript = () => {
    const slowWidgetScript = { ...stubWidgetScript(), delay: 1000 };

    return cy.intercept('GET', /widgets.*vlaanderen\.be.*entry/, slowWidgetScript).as('slowWidgetScript');
};

/** Verwijdert het component en zet het daarna terug op dezelfde plaats, zoals een host die zijn template her-rendert. */
const remountFooter = () =>
    cy.get('vl-footer-next').then(($footer) => {
        const footer = $footer[0];
        const parent = footer.parentElement as HTMLElement;

        footer.remove();
        parent.append(footer);
    });

/** Vervangt het component door een nieuw element op dezelfde plaats, zoals een router-outlet of *ngIf. */
const replaceFooter = () =>
    cy.get('vl-footer-next').then(($footer) => {
        const footer = $footer[0];
        const parent = footer.parentElement as HTMLElement;
        const newFooter = document.createElement('vl-footer-next');

        newFooter.setAttribute('identifier', props.identifier);
        footer.remove();
        parent.append(newFooter);
    });

const shouldHaveSingleFooterLandmark = () => {
    cy.get('#footer__container').should('have.length', 1);
    cy.get('body > footer').should('have.length', 1);
    cy.get('[role="contentinfo"]').should('not.exist');

    cy.injectAxe();
    cy.checkA11y('#footer__container');
};

/**
 * Vervangt het widget-script: het echte script zet window.globalFooterClient klaar en meldt via een window-event dat de
 * widget gemount is.
 *
 * mount() volgt de gedocumenteerde widget-API: met een doelelement rendert de widget daarin zonder eigen landmark,
 * zonder doelelement onderaan body met een eigen role="contentinfo". Zo valt aan de DOM af te lezen waarmee er gemount
 * is, en faalt een regressie die opnieuw zonder doelelement mount op de landmark-checks.
 *
 * unmount() is async zoals de echte client: hij ruimt de dan gemounte widget pas op bij het resolven en telt daarna in
 * unmountedCount, zodat een test kan wachten tot de unmount afgerond is.
 *
 * Alles staat in een IIFE met var-declaraties: elke test voert dit script opnieuw uit in hetzelfde window, en een
 * let/const op het hoogste niveau geeft dan een 'already declared'-fout.
 */
const stubWidgetScript = () => ({
    statusCode: 200,
    headers: { 'Content-Type': 'application/javascript' },
    body: `
        (function () {
            var widgetRoot = null;

            window.globalFooterClient = {
                mount: function (element) {
                    widgetRoot = document.createElement(element ? 'div' : 'footer');
                    widgetRoot.className = 'vlw__footer';
                    widgetRoot.innerHTML = '<a href="https://www.vlaanderen.be">Vlaanderen</a>';

                    if (element) {
                        element.append(widgetRoot);
                    } else {
                        widgetRoot.setAttribute('role', 'contentinfo');
                        document.body.append(widgetRoot);
                    }

                    return Promise.resolve(true);
                },
                unmount: function () {
                    var client = this;

                    return new Promise(function (resolve) {
                        setTimeout(function () {
                            if (widgetRoot) {
                                widgetRoot.remove();
                                widgetRoot = null;
                            }

                            client.unmountedCount += 1;
                            resolve(true);
                        }, 100);
                    });
                },
                unmountedCount: 0,
            };

            window.dispatchEvent(new Event('widget.global_footer.mounted'));
        })();
    `,
});
