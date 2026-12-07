import {
    awaitScript,
    BaseLitElement,
    legacyBreakpoint,
    legacyCore,
    registerWebComponents,
    webComponent,
} from '@domg-wc/common';
import { GlobalFooterClient } from '@govflanders/vl-widget-global-footer-types';

declare global {
    interface Window {
        globalFooterClient: GlobalFooterClient;
    }
}

registerWebComponents([legacyCore, legacyBreakpoint]);

@webComponent('vl-footer-next')
export class VlFooter extends BaseLitElement {
    private development = false;
    private identifier = '';
    private loadGeneration = 0;
    private static pendingUnmount?: Promise<unknown>;

    static get properties() {
        return {
            development: {
                type: Boolean,
                attribute: 'development',
                reflect: true,
            },
            identifier: {
                type: String,
                attribute: 'identifier',
                reflect: true,
            },
        };
    }

    constructor() {
        super();
        this.allowCustomCSS = false;
    }

    get footerContainer() {
        return document.querySelector('#footer__container');
    }

    private injectFooterContainer() {
        const vlBody = document.querySelector('body');

        if (this.footerContainer) return;

        const footerContainer = document.createElement('footer');
        footerContainer.id = 'footer__container';
        // via CSSOM i.p.v. een style-attribuut: dat laatste blokkeert een strikte CSP (style-src-attr)
        footerContainer.style.minHeight = 'var(--vl-footer--bar-reserved-height, 48px)';

        const footer = document.createElement('div');
        footer.id = 'footer';

        footerContainer.append(footer);
        (vlBody || document.body).append(footerContainer);
    }

    // class field met pijlfunctie, geen methode !
    // -> window.addEventListener krijgt hier enkel een functiereferentie mee
    // -> als gewone methode is 'this' bij het afvuren het window, en dan komt het ready-event op window
    //    terecht in plaats van op de component - afnemers die op het element luisteren zien het dan nooit
    private onReady = () => {
        this.dispatchEvent(new CustomEvent('ready'));
    };

    private async loadWidget() {
        // een remove + re-add tijdens het laden geeft een tweede connectedCallback: enkel de laatste mag mounten,
        // anders mount deze instance de widget twee keer
        const generation = ++this.loadGeneration;
        const isStale = () => generation !== this.loadGeneration || !this.isConnected;

        try {
            window.addEventListener('widget.global_footer.mounted', this.onReady);

            await awaitScript(
                'vl-footer-widget',
                `https://widgets.${this.development ? 'tni-' : ''}vlaanderen.be/api/v2/widget/${this.identifier}/entry`
            );
            // een unmount uit disconnectedCallback die nog loopt, ook die van een ander vl-footer-next-element, zou de
            // widget van deze mount opruimen
            await VlFooter.pendingUnmount;

            if (isStale()) return;

            if (!window.globalFooterClient) {
                console.error('De global footer client werd niet geladen.');
                return;
            }

            // een ander vl-footer-next-element kan de gedeelde container intussen verwijderd hebben
            this.injectFooterContainer();
            const footerElement = this.footerContainer?.querySelector<HTMLDivElement>('#footer');

            // zonder doelelement rendert de widget onderaan body, met een eigen role="contentinfo": dat geeft een
            // tweede contentinfo-landmark, dus liever geen footer dan een dubbel landmark
            if (!footerElement) {
                console.error('Het doelelement van de global footer werd niet gevonden.');
                return;
            }

            await window.globalFooterClient.mount(footerElement);
        } catch (error) {
            console.error('De global footer werd niet geladen.', error);
        }
    }

    connectedCallback() {
        super.connectedCallback();

        this.injectFooterContainer();
        this.loadWidget();
    }

    createRenderRoot() {
        return this;
    }

    disconnectedCallback() {
        super.disconnectedCallback();

        window.removeEventListener('widget.global_footer.mounted', this.onReady);
        // de widget opruimen voor zijn doelelement verdwijnt, anders houdt hij een verwijzing naar een losgekoppelde
        // node en kan een volgende mount de footer onderaan body zetten; unmount?.() omdat een stub van de client in
        // de tests van een afnemer enkel mount kan hebben
        VlFooter.pendingUnmount = window.globalFooterClient
            ?.unmount?.()
            ?.catch((error) => console.error('De global footer werd niet opgeruimd.', error));
        this.footerContainer?.remove();
    }
}

declare global {
    interface HTMLElementTagNameMap {
        'vl-footer-next': VlFooter;
    }
}
