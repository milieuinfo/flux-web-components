import {
    BaseLitElement,
    findDeepestElementThroughShadowRoot,
    legacyBreakpoint,
    legacyCore,
    registerWebComponents,
    unwrap,
    VL,
    webComponent,
} from '@domg-wc/common';
import { VlHeader } from '@domg-wc/components/compliance';
import { VlHeader as VlHeaderNext } from '@domg-wc/components/compliance/next';
import { vlContentBlockStyles, vlGridStyles, vlLegacyStyles, vlSectionStyles } from '@domg-wc/styles';
import { PropertyDeclarations } from 'lit';
import { vlIconStyles } from '../../atom/icon-style/vl-icon-style.css';
import { VlFunctionalHeaderComponent } from '../functional-header';
import { vlSideNavigationStyles } from './vl-side-navigation.css';
import { sideNavigationDefaults } from './vl-side-navigation.defaults';
import './vl-side-navigation.lib.js';

declare const vl: VL;

registerWebComponents([legacyCore, legacyBreakpoint]);

@webComponent('vl-side-navigation')
export class VlSideNavigationComponent extends BaseLitElement {
    static initializedSideNavigationId = '';

    private hashSync = sideNavigationDefaults.hashSync;
    // Verdwijnt dit element zelf uit de pagina, dan vindt closest() het mobiele menu errond niet meer.
    private mobileMenu: Element | null = null;

    constructor() {
        super();
        this.processClasses();
        this.rerender();
    }

    static get properties(): PropertyDeclarations {
        return {
            hashSync: { type: Boolean, attribute: 'hash-sync' },
        };
    }

    protected createRenderRoot(): HTMLElement | DocumentFragment {
        return this;
    }

    protected get scrollOffset(): number {
        const vlHeader =
            (findDeepestElementThroughShadowRoot(document.documentElement, 'vl-header') as VlHeader) ||
            (findDeepestElementThroughShadowRoot(document.documentElement, 'vl-header-next') as VlHeaderNext);
        const vlFunctionalHeaderSticky = findDeepestElementThroughShadowRoot(
            document.documentElement,
            'vl-functional-header[sticky]'
        ) as VlFunctionalHeaderComponent;
        return (vlHeader?.height || 0) + (vlFunctionalHeaderSticky?.height || 0);
    }

    connectedCallback(): void {
        super.connectedCallback();
        this.mobileMenu = this.closest('.js-vl-scrollspy-placeholder');

        // Gezien dit component geen shadow dom heeft, moeten de styles van de children toegevoegd worden
        // aan de adoptedStyleSheets van de omliggende shadow dom, anders zullen de styles niet toegepast worden
        const shadowRoot = this.shadowRoot || this.getRootNode();
        if (shadowRoot instanceof ShadowRoot) {
            shadowRoot.adoptedStyleSheets = [
                ...shadowRoot.adoptedStyleSheets,
                vlSideNavigationStyles.styleSheet as CSSStyleSheet,
                vlGridStyles.styleSheet as CSSStyleSheet,
                vlSectionStyles.styleSheet as CSSStyleSheet,
                vlContentBlockStyles.styleSheet as CSSStyleSheet,
                vlIconStyles.styleSheet as CSSStyleSheet,
                ...(vlLegacyStyles.map((style) => style.styleSheet) as CSSStyleSheet[]),
            ];
        } else {
            document.adoptedStyleSheets = [
                ...document.adoptedStyleSheets,
                vlSideNavigationStyles.styleSheet as CSSStyleSheet,
                vlIconStyles.styleSheet as CSSStyleSheet,
                ...(vlLegacyStyles.map((style) => style.styleSheet) as CSSStyleSheet[]),
            ];
        }

        this.processAttributes();
        this.initialScroll();

        this.closest<VlHeader | VlHeaderNext>('vl-header, vl-header-next')?.addEventListener('ready', () => {
            this.processAttributes();
        });
    }

    disconnectedCallback(): void {
        super.disconnectedCallback();
        // Verdwijnt het open mobiele menu uit de pagina, dan blijft vl-u-no-overflow anders de pagina blokkeren.
        queueMicrotask(() => {
            if (!this.isConnected && this.mobileMenu?.classList.contains('js-vl-scrollspy-mobile--active')) {
                vl.util.removeClass(document.body, vl.ns + 'u-no-overflow');
            }
        });
    }

    private initialScroll() {
        if (!this.hashSync) {
            return;
        }
        const id = location.hash.slice(1);
        if (id) {
            const element = findDeepestElementThroughShadowRoot(this.getRootNode(), `#${id}`);
            if (element) {
                const rect = element.getBoundingClientRect();
                const scrollTop = window.scrollY + rect.top - this.scrollOffset;
                window.scrollTo({ top: scrollTop, behavior: 'smooth' });
            }
        }
    }

    private rerender() {
        const sideNavigationId = this.getAttribute('side-navigation-id');

        /*
            Hack voor UIG-2897
            Proza messages werden niet afgebeeld tot er een resize van de window gebeurde.
            Door de undress() - dress() niet in een timeout te wrappen is dit probleem opgelost.
            Dit zorgt echter voor andere problemen als de side navigation overgaat van desktop naar mobile view.
            Omdat dit component bij elke resize volledig afgebroken en opnieuw opgebouwd wordt, is het onmogelijk om state bij te houden als er geresized wordt.
            Als oplossing moet de afnemer een uniek side-navigation-id attribuut meegeven, dit id stoppen we in een static variabele.
            Als de static variabele nog niet is ingevuld of is ingevuld met het id van een andere side-navigation,
            kunnen we er van uitgaan dat dit de eerste keer is dat deze side-navigation rendert en de correcte code uitvoeren.
        */
        if (sideNavigationId && VlSideNavigationComponent.initializedSideNavigationId !== sideNavigationId) {
            VlSideNavigationComponent.initializedSideNavigationId = sideNavigationId;
            this.undress();
            this.dress();
        } else {
            setTimeout(() => {
                this.undress();
                this.dress();
            }, 200);
        }
    }

    private dress(): void {
        vl.sideNavigation.dress(this);
        this.style.position = '';
    }

    /*
     * DV's component doesn't foresee user changing breakpoint at runtime
     * without "undress" styles for mobile will be applied to desktop template & vice versa
     */
    private undress() {
        // remove .vl-u-no-overflow
        vl.util.removeClass(document.body, vl.ns + 'u-no-overflow');
        // delete .js-vl-scrollspy__toggle
        const scrollSpyToggleElements = document.querySelectorAll('.js-vl-scrollspy__toggle');
        if (scrollSpyToggleElements.length) {
            vl.util.each(Array.from(scrollSpyToggleElements), (element: Element) => element.remove());
        }
        // delete .js-vl-scrollspy__close
        const scrollSpyCloseElements = document.querySelectorAll('.js-vl-scrollspy__close');
        if (scrollSpyCloseElements.length) {
            vl.util.each(Array.from(scrollSpyCloseElements), (element: Element) => element.remove());
        }
        // unwrap .js-vl-scrollspy-placeholder - remove parent specific for mobile template, keeping child elements
        const scrollSpyPlaceholderElement = document.querySelector('.js-vl-scrollspy-placeholder');
        if (scrollSpyPlaceholderElement) unwrap(scrollSpyPlaceholderElement);
    }

    private processAttributes() {
        this.setAttribute('side-navigation', '');
        this.setAttribute('side-navigation-scrollable', '');
        this.setAttribute('scrollspy', '');
        this.setAttribute('scrollspy-mobile', 'Navigatie');
        this.setAttribute('sticky', '');
        this.setAttribute('sticky-offset-top', `${this.scrollOffset}`);
    }

    private processClasses() {
        this.classList.add('vl-side-navigation');
        this.classList.add('js-vl-side-navigation');
        this.classList.add('js-vl-sticky');
        this.classList.add('js-vl-scrollspy');
    }
}

declare global {
    interface HTMLElementTagNameMap {
        'vl-side-navigation': VlSideNavigationComponent;
    }
}
