import { registerWebComponents } from '@domg-wc/common';
import { html } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import { VlButtonComponent } from '../../atom/button';
import { VlPopoverComponent } from '../popover';
import { VlInfoTile } from './index';
import { INFO_TILE_SIZE, INFO_TILE_TYPE } from './vl-info-tile.model';

registerWebComponents([VlInfoTile, VlPopoverComponent, VlButtonComponent]);

const mountDefault = ({
    autoOpen,
    clickable,
    clickableLabel,
    toggleable,
    center,
    contentSlot,
    subtitleSlot,
    titleSlot,
    footerSlot,
    menuSlot,
    badgeSlot,
    size = 'medium',
    icon = '',
    iconAsBadge,
    type = 'default',
    fullHeight = false,
    headingLevel,
}: {
    autoOpen?: boolean;
    clickable?: boolean;
    clickableLabel?: string;
    toggleable?: boolean;
    center?: boolean;
    contentSlot?: string;
    subtitleSlot?: string;
    titleSlot?: string;
    footerSlot?: string;
    menuSlot?: string;
    badgeSlot?: string;
    size?: INFO_TILE_SIZE;
    icon?: string;
    iconAsBadge?: boolean;
    type?: INFO_TILE_TYPE;
    fullHeight?: boolean;
    headingLevel?: string;
}) =>
    cy.mount(html`
        <vl-info-tile
            ?auto-open=${autoOpen}
            ?center=${center}
            ?icon-as-badge=${iconAsBadge}
            ?toggleable=${toggleable}
            ?clickable=${clickable}
            clickable-label=${ifDefined(clickableLabel)}
            ?full-height="${fullHeight}"
            icon="${icon}"
            size="${size}"
            type="${type}"
            heading-level="${ifDefined(headingLevel)}"
        >
            ${unsafeHTML(badgeSlot)} ${unsafeHTML(titleSlot)} ${unsafeHTML(menuSlot)} ${unsafeHTML(subtitleSlot)}
            ${unsafeHTML(contentSlot)} ${unsafeHTML(footerSlot)}
        </vl-info-tile>
    `);

const titleSlot = `<span slot="title">Broos Deprez</span>`;
const subtitleSlot = `<span slot="subtitle">Uw zoon (19.05.2005)</span>`;
const contentSlot = `<div slot="content">De studietoelage voor Broos Deprez werd toegekend.</div>`;
const menuSlot = `<span slot="menu">
    <vl-button ghost icon="nav-show-more-vertical" id="btn-acties" label="Acties"></vl-button>
    <vl-popover for="btn-acties" placement="bottom-end">
        <vl-popover-action-list>
            <vl-popover-action icon="search">Zoeken</vl-popover-action>
            <vl-popover-action icon="edit">Aanpassen</vl-popover-action>
            <vl-popover-action icon="bin">Verwijderen</vl-popover-action>
        </vl-popover-action-list>
    </vl-popover>
</span>`;
const icon = 'file-tasks-check';
const footerSlot = `<div slot="footer">
        <vl-button icon="file-download">Download</vl-button>
    </div>`;
const badgeSlot = `<div slot="badge" style="
            width: 45px;
            height: 45px;
            background: var(--vl-color--background-alt);
            border: 1px solid var(--vl-color--border-default);
            border-radius: 50%;
            display: flex;
            flex-wrap: wrap;
            place-content: center center;
            font-weight: 500;
        ">BD</div>`;
const clickableLabel = 'opent info-tile';

// de componenttest-omgeving laadt geen globale styles, dus de root font-size is hier niet 10px
const haveMarginLeftOfRem = (rem: number) => ($element: JQuery<HTMLElement>) => {
    const rootFontSize = parseFloat(getComputedStyle(document.documentElement).fontSize);
    expect(parseFloat($element.css('margin-left'))).to.be.closeTo(rem * rootFontSize, 0.1);
};

const horizontalCenterOf = (element: Element) => {
    const { left, right } = element.getBoundingClientRect();
    return (left + right) / 2;
};

// De knop van het menu zit in de shadow DOM van vl-button; de popover zet daar aria-expanded en aria-controls.
const menuTriggerButton = () => cy.get('#btn-acties').shadow().find('button');
const menuActionButton = (index: number) => cy.get('vl-popover-action').eq(index).shadow().find('button');

// cy.press(ENTER) vuurt in Electron geen click op een knop; een toetsaanslag via het Chrome DevTools Protocol wel.
// Zoals in de specs van vl-breadcrumb en vl-popover.
const realPress = (key: 'Enter' | ' ') => {
    const code = key === 'Enter' ? 'Enter' : 'Space';
    const keyCode = key === 'Enter' ? 13 : 32;
    (['keyDown', 'keyUp'] as const).forEach((type) => {
        cy.then(() =>
            Cypress.automation('remote:debugger:protocol', {
                command: 'Input.dispatchKeyEvent',
                params: { type, key, code, windowsVirtualKeyCode: keyCode, text: key === 'Enter' ? '\r' : ' ' },
            }),
        );
    });
};

const openMenuWithKeyboard = () => {
    menuTriggerButton().focus();
    menuTriggerButton().should('have.focus');
    realPress('Enter');
    cy.get('vl-popover').should('have.attr', 'open');
};

describe('cypress-component - block components - vl-info-tile - default', () => {
    beforeEach(() => {
        mountDefault({
            titleSlot,
            subtitleSlot,
            contentSlot,
        });
    });

    it('should mount', () => {
        cy.get('vl-info-tile');
    });

    it('should be accessible', () => {
        cy.injectAxe();

        cy.checkA11y('vl-info-tile');
    });

    it('should contain a title', () => {
        cy.get('vl-info-tile').shadow().find('slot[name="title"]');
        cy.get('vl-info-tile').find('span[slot="title"]').contains('Broos Deprez');
    });

    it('should contain a subtitle', () => {
        cy.get('vl-info-tile').shadow().find('slot[name="subtitle"]');
        cy.get('vl-info-tile').find('span[slot="subtitle"]').contains('Uw zoon (19.05.2005)');
    });

    it('should contain content', () => {
        cy.get('vl-info-tile').shadow().find('slot[name="content"]');
        cy.get('vl-info-tile')
            .find('div[slot="content"]')
            .contains('De studietoelage voor Broos Deprez werd toegekend.');
    });
});

describe('cypress-component - block components - vl-info-tile - small', () => {
    beforeEach(() => {
        mountDefault({
            size: 'small',
            titleSlot,
            subtitleSlot,
            contentSlot,
        });
    });

    it('should mount', () => {
        cy.get('vl-info-tile');
    });

    it('should be accessible', () => {
        cy.injectAxe();

        cy.checkA11y('vl-info-tile');
    });

    it('should have class vl-info-tile--s', () => {
        cy.get('vl-info-tile').shadow().find('.vl-info-tile').should('have.class', 'vl-info-tile--s');
    });
});

describe('cypress-component - block components - vl-info-tile - medium', () => {
    beforeEach(() => {
        mountDefault({
            size: 'medium',
            titleSlot,
            subtitleSlot,
            contentSlot,
        });
    });

    it('should mount', () => {
        cy.get('vl-info-tile');
    });

    it('should be accessible', () => {
        cy.injectAxe();

        cy.checkA11y('vl-info-tile');
    });

    it('should have class vl-info-tile--m', () => {
        cy.get('vl-info-tile').shadow().find('.vl-info-tile').should('have.class', 'vl-info-tile--m');
    });
});

describe('cypress-component - block components - vl-info-tile - large', () => {
    beforeEach(() => {
        mountDefault({
            size: 'large',
            titleSlot,
            subtitleSlot,
            contentSlot,
        });
    });

    it('should mount', () => {
        cy.get('vl-info-tile');
    });

    it('should be accessible', () => {
        cy.injectAxe();

        cy.checkA11y('vl-info-tile');
    });

    it('should have class vl-info-tile--l', () => {
        cy.get('vl-info-tile').shadow().find('.vl-info-tile').should('have.class', 'vl-info-tile--l');
    });
});

describe('cypress-component - block components - vl-info-tile - alt', () => {
    beforeEach(() => {
        mountDefault({
            titleSlot,
            subtitleSlot,
            contentSlot,
            type: 'alt',
        });
    });

    it('should mount', () => {
        cy.get('vl-info-tile');
    });

    it('should be accessible', () => {
        cy.injectAxe();

        cy.checkA11y('vl-info-tile');
    });

    it('should have class vl-info-tile--alt', () => {
        cy.get('vl-info-tile').shadow().find('.vl-info-tile').should('have.class', 'vl-info-tile--alt');
    });
});

describe('cypress-component - block components - vl-info-tile - alt with secondary buttons', () => {
    it('should give a secondary button, also an error button, a white background', () => {
        mountDefault({
            titleSlot,
            contentSlot: `<div slot="content">
                <vl-button secondary>Annuleren</vl-button>
                <vl-button secondary error>Verwijderen</vl-button>
            </div>`,
            type: 'alt',
        });

        cy.get('vl-info-tile vl-button')
            .should('have.length', 2)
            .each(($button) =>
                cy.wrap($button).shadow().find('button').should('have.css', 'background-color', 'rgb(255, 255, 255)'),
            );
    });
});

describe('cypress-component - block components - vl-info-tile - warning', () => {
    beforeEach(() => {
        mountDefault({
            titleSlot,
            subtitleSlot,
            contentSlot,
            type: 'warning',
        });
    });

    it('should mount', () => {
        cy.get('vl-info-tile');
    });

    it('should be accessible', () => {
        cy.injectAxe();

        cy.checkA11y('vl-info-tile');
    });

    it('should have class vl-info-tile--warning', () => {
        cy.get('vl-info-tile').shadow().find('.vl-info-tile').should('have.class', 'vl-info-tile--warning');
    });
});

describe('cypress-component - block components - vl-info-tile - error', () => {
    beforeEach(() => {
        mountDefault({
            titleSlot,
            subtitleSlot,
            contentSlot,
            type: 'error',
        });
    });

    it('should mount', () => {
        cy.get('vl-info-tile');
    });

    it('should be accessible', () => {
        cy.injectAxe();

        cy.checkA11y('vl-info-tile');
    });

    it('should have class vl-info-tile--error', () => {
        cy.get('vl-info-tile').shadow().find('.vl-info-tile').should('have.class', 'vl-info-tile--error');
    });
});

describe('cypress-component - block components - vl-info-tile - success', () => {
    beforeEach(() => {
        mountDefault({
            titleSlot,
            subtitleSlot,
            contentSlot,
            type: 'success',
        });
    });

    it('should mount', () => {
        cy.get('vl-info-tile');
    });

    it('should be accessible', () => {
        cy.injectAxe();

        cy.checkA11y('vl-info-tile');
    });

    it('should have class vl-info-tile--success', () => {
        cy.get('vl-info-tile').shadow().find('.vl-info-tile').should('have.class', 'vl-info-tile--success');
    });
});

describe('cypress-component - block components - vl-info-tile - full height', () => {
    beforeEach(() => {
        mountDefault({
            titleSlot,
            subtitleSlot,
            contentSlot,
            fullHeight: true,
        });
    });

    it('should mount', () => {
        cy.get('vl-info-tile');
    });

    it('should be accessible', () => {
        cy.injectAxe();

        cy.checkA11y('vl-info-tile');
    });

    it('should have class vl-info-tile--full-height', () => {
        cy.get('vl-info-tile').shadow().find('.vl-info-tile').should('have.class', 'vl-info-tile--full-height');
    });
});

describe('cypress-component - block components - vl-info-tile - toggleable', () => {
    beforeEach(() => {
        mountDefault({
            toggleable: true,
            titleSlot,
            subtitleSlot,
            contentSlot,
        });
    });

    it('should mount', () => {
        cy.get('vl-info-tile');
    });

    it('should be accessible', () => {
        cy.injectAxe();

        cy.checkA11y('vl-info-tile');
    });

    it('should contain a title', () => {
        cy.get('vl-info-tile').shadow().find('slot[name="title"]');
        cy.get('vl-info-tile').find('span[slot="title"]').contains('Broos Deprez');
    });

    it('should contain a subtitle', () => {
        cy.get('vl-info-tile').shadow().find('slot[name="subtitle"]');
        cy.get('vl-info-tile').find('span[slot="subtitle"]').contains('Uw zoon (19.05.2005)');
    });

    it('should contain content', () => {
        cy.get('vl-info-tile').shadow().find('slot[name="content"]');
        cy.get('vl-info-tile')
            .find('div[slot="content"]')
            .contains('De studietoelage voor Broos Deprez werd toegekend.');
    });

    it('should be able to open and close', () => {
        cy.get('vl-info-tile').shadow().find('.vl-info-tile').should('not.have.class', 'js-vl-accordion--open');
        cy.get('vl-info-tile').shadow().find('button.vl-toggle').should('have.attr', 'aria-expanded', 'false');
        cy.checkA11y('vl-info-tile');
        cy.get('vl-info-tile').shadow().find('button.vl-toggle').click();
        cy.get('vl-info-tile').shadow().find('.vl-info-tile').should('have.class', 'js-vl-accordion--open');
        cy.get('vl-info-tile').shadow().find('button.vl-toggle').should('have.attr', 'aria-expanded', 'true');
        cy.checkA11y('vl-info-tile');
        cy.get('vl-info-tile').shadow().find('button.vl-toggle').click();
        cy.get('vl-info-tile').shadow().find('.vl-info-tile').should('not.have.class', 'js-vl-accordion--open');
        cy.get('vl-info-tile').shadow().find('button.vl-toggle').should('have.attr', 'aria-expanded', 'false');
        cy.checkA11y('vl-info-tile');
    });

    it('should indent the subtitle to line up with the title text after the toggle icon', () => {
        cy.viewport(1200, 800);
        cy.get('vl-info-tile').shadow().find('#subtitle').should(haveMarginLeftOfRem(2.2));
    });

    it('should indent the subtitle less on small screens, where the toggle icon is smaller', () => {
        cy.viewport(500, 800);
        cy.get('vl-info-tile').shadow().find('#subtitle').should(haveMarginLeftOfRem(2));
    });

    it('should indent the content when open', () => {
        cy.get('vl-info-tile').shadow().find('button.vl-toggle').click();
        cy.get('vl-info-tile').shadow().find('.vl-info-tile').should('have.class', 'js-vl-accordion--open');
        cy.get('vl-info-tile').shadow().find('.vl-info-tile__content').should(haveMarginLeftOfRem(2));
    });
});

describe('cypress-component - block components - vl-info-tile - center', () => {
    beforeEach(() => {
        mountDefault({
            center: true,
            titleSlot,
            subtitleSlot,
            contentSlot,
        });
    });

    it('should mount', () => {
        cy.get('vl-info-tile');
    });

    it('should be accessible', () => {
        cy.injectAxe();

        cy.checkA11y('vl-info-tile');
    });

    it('should center', () => {
        cy.get('vl-info-tile').shadow().find('.vl-info-tile').should('have.class', 'vl-info-tile--center');
    });
});

describe('cypress-component - block components - vl-info-tile - center and toggleable', () => {
    beforeEach(() => {
        mountDefault({
            autoOpen: true,
            toggleable: true,
            center: true,
            titleSlot,
            subtitleSlot,
            contentSlot,
        });
    });

    it('should be accessible', () => {
        cy.injectAxe();

        cy.checkA11y('vl-info-tile');
    });

    it('should indent the subtitle to line up with the title text after the toggle icon', () => {
        cy.viewport(1200, 800);
        cy.get('vl-info-tile').shadow().find('#subtitle').should(haveMarginLeftOfRem(2.2));
    });

    it('should center the content when open, without a left margin', () => {
        cy.get('vl-info-tile').shadow().find('.vl-info-tile').should('have.class', 'js-vl-accordion--open');
        cy.get('vl-info-tile')
            .shadow()
            .find('.vl-info-tile__content')
            .should(($content) => {
                const $tile = $content.closest('.vl-info-tile');
                expect($content.css('margin-left')).to.equal('0px');
                expect(horizontalCenterOf($content[0])).to.be.closeTo(horizontalCenterOf($tile[0]), 0.5);
            });
    });
});

describe('cypress-component - block components - vl-info-tile - auto open', () => {
    beforeEach(() => {
        mountDefault({
            autoOpen: true,
            toggleable: true,
            titleSlot,
            subtitleSlot,
            contentSlot,
        });
    });

    it('should mount', () => {
        cy.get('vl-info-tile');
    });

    it('should be accessible', () => {
        cy.injectAxe();

        cy.checkA11y('vl-info-tile');
    });

    it('should open the info-tile automatically', () => {
        cy.get('vl-info-tile').shadow().find('.vl-info-tile').should('have.class', 'js-vl-accordion--open');
        cy.get('vl-info-tile').shadow().find('button.vl-toggle').should('have.attr', 'aria-expanded', 'true');
    });
});

describe('cypress-component - block components - vl-info-tile - menu', () => {
    beforeEach(() => {
        mountDefault({
            titleSlot,
            subtitleSlot,
            contentSlot,
            menuSlot,
        });
    });

    it('should have a closed popover menu', () => {
        cy.get('#btn-acties');
        cy.get('vl-popover').should('have.attr', 'for', 'btn-acties').should('not.have.attr', 'open');
    });

    it('should toggle the popover menu when clicking the popover action button', () => {
        cy.get('vl-popover').should('not.have.attr', 'open');
        cy.get('#btn-acties').click();
        cy.get('vl-popover').should('have.attr', 'open');
        cy.get('#btn-acties').click();
        cy.get('vl-popover').should('not.have.attr', 'open');
    });

    it('should expose the menu as a disclosure and not as a menu', () => {
        menuTriggerButton().should('have.attr', 'aria-expanded', 'false').and('not.have.attr', 'aria-haspopup');

        openMenuWithKeyboard();

        menuTriggerButton().should('have.attr', 'aria-expanded', 'true');
        cy.get('vl-popover-action-list').should('not.have.attr', 'role', 'menu');
        menuActionButton(0).should('not.have.attr', 'role');
        menuActionButton(1).should('not.have.attr', 'role');
        menuActionButton(2).should('not.have.attr', 'role');
    });

    it('should have an accessible menu when it is open', () => {
        cy.injectAxe();
        openMenuWithKeyboard();

        // Enkel de popover: aria-controls op de knop in de shadow DOM van vl-button verwijst naar een id buiten die
        // shadow root, wat axe als ongeldig meldt (aria-valid-attr-value). Zo ook in de spec van vl-breadcrumb.
        cy.checkA11y('vl-popover');
    });

    it('should return focus to the menu button when closing the menu with Escape from an action', () => {
        openMenuWithKeyboard();
        cy.press(Cypress.Keyboard.Keys.TAB);
        menuActionButton(0).should('have.focus');

        cy.press(Cypress.Keyboard.Keys.ESC);

        cy.get('vl-popover').should('not.have.attr', 'open');
        menuTriggerButton().should('have.focus').and('have.attr', 'aria-expanded', 'false');
    });
});

describe('cypress-component - block components - vl-info-tile - menu and toggleable', () => {
    beforeEach(() => {
        mountDefault({
            toggleable: true,
            titleSlot,
            subtitleSlot,
            contentSlot,
            menuSlot,
        });
    });

    it('should toggle only the popover menu when clicking the popover action button and not the tile itself', () => {
        cy.get('vl-popover').should('not.have.attr', 'open');
        cy.get('vl-info-tile').shadow().find('.vl-info-tile').should('not.have.class', 'js-vl-accordion--open');
        cy.get('#btn-acties').click();
        cy.get('vl-popover').should('have.attr', 'open');
        cy.get('vl-info-tile').shadow().find('.vl-info-tile').should('not.have.class', 'js-vl-accordion--open');
        cy.get('#btn-acties').click();
        cy.get('vl-popover').should('not.have.attr', 'open');
        cy.get('vl-info-tile').shadow().find('.vl-info-tile').should('not.have.class', 'js-vl-accordion--open');
    });

    it('should not toggle the popover menu when toggling the tile itself', () => {
        cy.get('vl-popover').should('not.have.attr', 'open');
        cy.get('vl-info-tile').shadow().find('.vl-info-tile').should('not.have.class', 'js-vl-accordion--open');
        cy.get('vl-info-tile').shadow().find('button.vl-toggle').click();
        cy.get('vl-popover').should('not.have.attr', 'open');
        cy.get('vl-info-tile').shadow().find('.vl-info-tile').should('have.class', 'js-vl-accordion--open');
        cy.get('vl-info-tile').shadow().find('button.vl-toggle').click();
        cy.get('vl-popover').should('not.have.attr', 'open');
        cy.get('vl-info-tile').shadow().find('.vl-info-tile').should('not.have.class', 'js-vl-accordion--open');
    });

    it('should be able to open both the tile and the popover menu', () => {
        cy.get('vl-popover').should('not.have.attr', 'open');
        cy.get('vl-info-tile').shadow().find('.vl-info-tile').should('not.have.class', 'js-vl-accordion--open');
        cy.get('vl-info-tile').shadow().find('button.vl-toggle').click();
        cy.get('vl-info-tile').shadow().find('.vl-info-tile').should('have.class', 'js-vl-accordion--open');
        cy.get('#btn-acties').click();
        cy.get('vl-popover').should('have.attr', 'open');
        cy.get('vl-info-tile').shadow().find('button.vl-toggle').click();
        cy.get('vl-info-tile').shadow().find('.vl-info-tile').should('not.have.class', 'js-vl-accordion--open');
        // popover sluit vanzelf bij een externe klik
        cy.get('vl-popover').should('not.have.attr', 'open');
    });
});

describe('cypress-component - block components - vl-info-tile - icon', () => {
    beforeEach(() => {
        mountDefault({
            titleSlot,
            subtitleSlot,
            contentSlot,
            icon,
        });
    });

    it('should have an icon', () => {
        cy.get('vl-info-tile').shadow().find(`#icon .vl-vi-${icon}`).should('exist');
    });

    it('should hide the icon from assistive technologies because it is decorative', () => {
        cy.get('vl-info-tile').shadow().find(`#icon .vl-vi-${icon}`).should('have.attr', 'aria-hidden', 'true');
    });
});

describe('cypress-component - block components - vl-info-tile - icon as badge', () => {
    beforeEach(() => {
        mountDefault({
            titleSlot,
            subtitleSlot,
            contentSlot,
            icon,
            iconAsBadge: true,
        });
    });

    it('should have an icon', () => {
        cy.get('vl-info-tile').shadow().find(`#icon`).should('have.class', 'vl-info-tile__icon--badge');
    });
});

describe('cypress-component - block components - vl-info-tile - icon as badge custom css variables', () => {
    beforeEach(() => {
        cy.mount(html`
            <style>
                vl-info-tile {
                    --vl-info-tile-icon-background-color: rgb(255, 0, 0);
                    --vl-info-tile-icon-border-color: rgb(0, 255, 0);
                    --vl-info-tile-icon-color: rgb(0, 0, 255);
                }
            </style>
            <vl-info-tile icon=${icon} icon-as-badge>
                ${unsafeHTML(titleSlot)}
            </vl-info-tile>
        `);
    });

    it('should apply custom icon background color', () => {
        cy.get('vl-info-tile')
            .shadow()
            .find('#icon')
            .should('have.css', 'background-color', 'rgb(255, 0, 0)');
    });

    it('should apply custom icon border color', () => {
        cy.get('vl-info-tile')
            .shadow()
            .find('#icon')
            .should('have.css', 'border-color', 'rgb(0, 255, 0)');
    });

    it('should apply custom icon color', () => {
        cy.get('vl-info-tile')
            .shadow()
            .find('#icon')
            .should('have.css', 'color', 'rgb(0, 0, 255)');
    });
});

describe('cypress-component - block components - vl-info-tile - badge', () => {
    beforeEach(() => {
        mountDefault({
            titleSlot,
            subtitleSlot,
            contentSlot,
            badgeSlot,
        });
    });

    it('should have a badge', () => {
        cy.get('vl-info-tile').shadow().find('slot[name="badge"]').should('exist');
        cy.get('vl-info-tile').find('div[slot="badge"]').contains('BD');
    });
});

describe('cypress-component - block components - vl-info-tile - footer', () => {
    beforeEach(() => {
        mountDefault({
            titleSlot,
            subtitleSlot,
            contentSlot,
            footerSlot,
        });
    });

    it('should have a footer', () => {
        cy.get('vl-info-tile').shadow().find('slot[name="footer"]').should('exist');
        cy.get('vl-info-tile').find('div[slot="footer"]').contains('Download');
    });

    it('should not render the footer as a footer element, which would be a contentinfo landmark', () => {
        cy.get('vl-info-tile').shadow().find('footer').should('not.exist');
        cy.get('vl-info-tile').shadow().find('.vl-info-tile__footer').should('have.prop', 'tagName', 'DIV');
    });
});

describe('cypress-component - block components - vl-info-tile - without footer', () => {
    it('should not render the footer wrapper when the footer slot is empty', () => {
        mountDefault({
            titleSlot,
            contentSlot,
        });
        cy.get('vl-info-tile').shadow().find('.vl-info-tile__footer').should('not.exist');
    });
});

describe('cypress-component - block components - vl-info-tile - menu and clickable', () => {
    beforeEach(() => {
        mountDefault({
            clickable: true,
            clickableLabel,
            titleSlot,
            subtitleSlot,
            contentSlot,
            menuSlot,
        });
    });

    it('should be accessible', () => {
        cy.injectAxe();

        cy.checkA11y('vl-info-tile');
    });

    it('should be clickable & dispatch `vl-click-info-tile` event', () => {
        cy.injectAxe();
        cy.createStubForEvent('vl-info-tile', 'vl-click-info-tile');

        cy.get('vl-info-tile').shadow().find('button.info-tile-clickable').click('bottomLeft');
        cy.get('@vl-click-info-tile').should('have.been.calledOnce');
        cy.checkA11y('vl-info-tile');
    });

    it('should not dispatch `vl-click-info-tile` event on menu slot click but open popover-menu', () => {
        cy.injectAxe();
        cy.createStubForEvent('vl-info-tile', 'vl-click-info-tile');

        cy.get('vl-popover').should('not.have.attr', 'open');
        cy.get('#btn-acties').click();
        cy.get('vl-popover').should('have.attr', 'open');
        cy.get('#btn-acties').click();
        cy.get('vl-popover').should('not.have.attr', 'open');

        cy.get('@vl-click-info-tile').should('not.have.been.called');
        cy.checkA11y('vl-info-tile');

        cy.get('vl-info-tile').shadow().find('button.info-tile-clickable').click('bottomLeft');
        cy.get('@vl-click-info-tile').should('have.been.calledOnce');
        cy.checkA11y('vl-info-tile');
    });

    it('should return focus to the menu button and not to the clickable tile when closing the menu with Escape', () => {
        cy.createStubForEvent('vl-info-tile', 'vl-click-info-tile');
        openMenuWithKeyboard();
        cy.press(Cypress.Keyboard.Keys.TAB);
        menuActionButton(0).should('have.focus');

        cy.press(Cypress.Keyboard.Keys.ESC);

        cy.get('vl-popover').should('not.have.attr', 'open');
        menuTriggerButton().should('have.focus');
        cy.get('vl-info-tile').shadow().find('button.info-tile-clickable').should('not.have.focus');
        cy.get('@vl-click-info-tile').should('not.have.been.called');
    });

    it('should set clickable label', () => {
        cy.get('vl-info-tile')
            .shadow()
            .find('button.info-tile-clickable')
            .should('have.attr', 'aria-label', clickableLabel);
    });
});

describe('cypress-component - block components - vl-info-tile - heading-level', () => {
    it('should render the title in a h2 when headingLevel is set to 2', () => {
        mountDefault({
            titleSlot,
            contentSlot,
            headingLevel: '2',
        });
        cy.get('vl-info-tile').shadow().find('h2.vl-info-tile__header__title').should('exist');
        cy.get('vl-info-tile').find('span[slot="title"]').contains('Broos Deprez');
    });

    it('should fallback to h3 if headingLevel is invalid', () => {
        mountDefault({
            titleSlot,
            contentSlot,
            headingLevel: 'invalid',
        });
        cy.get('vl-info-tile').shadow().find('h3.vl-info-tile__header__title').should('exist');
    });
});

describe('cypress-component - block components - vl-info-tile - dynamic title rendering', () => {
    it('should not render title wrapper if no titleSlot is given', () => {
        mountDefault({
            contentSlot,
        });
        cy.get('vl-info-tile').shadow().find('.vl-info-tile__header__title').should('not.exist');
    });

    it('should render title wrapper if titleSlot is given', () => {
        mountDefault({
            titleSlot,
            contentSlot,
        });
        cy.get('vl-info-tile').shadow().find('.vl-info-tile__header__title').should('exist');
        cy.get('vl-info-tile').find('span[slot="title"]').contains('Broos Deprez');
    });
});

describe('cypress-component - block components - vl-info-tile - dynamic header rendering', () => {
    it('should not render .vl-info-tile__header wrapper if no titleSlot, subtitleSlot, titleLabelSlot, badgeSlot and menuSlot is given', () => {
        mountDefault({
            contentSlot,
        });
        cy.get('vl-info-tile').shadow().find('.vl-info-tile__header').should('not.exist');
    });

    it('should render .vl-info-tile__header wrapper if any of titleSlot, subtitleSlot, titleLabelSlot, badgeSlot or menuSlot is given', () => {
        mountDefault({
            titleSlot,
            contentSlot,
        });
        cy.get('vl-info-tile').shadow().find('.vl-info-tile__header').should('exist');
    });
});

describe('cypress-component - block components - vl-info-tile - dynamic subtitle rendering', () => {
    it('should not render subtitle wrapper if no subtitleSlot is given', () => {
        mountDefault({
            titleSlot,
            contentSlot,
        });
        cy.get('vl-info-tile').shadow().find('.vl-info-tile__header__subtitle').should('not.exist');
    });

    it('should render subtitle wrapper if subtitleSlot is given', () => {
        mountDefault({
            titleSlot,
            subtitleSlot,
            contentSlot,
        });
        cy.get('vl-info-tile').shadow().find('.vl-info-tile__header__subtitle').should('exist');
        cy.get('vl-info-tile').find('span[slot="subtitle"]').contains('Uw zoon (19.05.2005)');
    });
});

describe('cypress-component - block components - vl-info-tile - title click event', () => {
    it('should trigger toggle/click when clicking the title slot', () => {
        mountDefault({
            titleSlot,
            contentSlot,
            toggleable: true,
        });
        cy.get('vl-info-tile').shadow().find('.vl-info-tile').should('not.have.class', 'js-vl-accordion--open');
        cy.get('vl-info-tile')
            .shadow()
            .find('h3.vl-info-tile__header__title slot[name="title"]')
            .click({ force: true });
        cy.get('vl-info-tile').shadow().find('.vl-info-tile').should('have.class', 'js-vl-accordion--open');
    });
});
