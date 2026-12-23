import { GlobalStyles, registerWebComponents } from '@domg-wc/common';
import { html, nothing, render } from 'lit';
import { VlTableComponent } from './vl-table.component';
import { tableDefaults } from './vl-table.defaults';

registerWebComponents([VlTableComponent]);

const mountDefault = ({
    hover,
    matrix,
    grid,
    zebra,
    fluxZebra,
    collapsedM,
    collapsedS,
    collapsedXS,
}: Partial<typeof tableDefaults>) =>
    cy.mount(html`
        <vl-table
            ?hover=${hover}
            ?matrix=${matrix}
            ?grid=${grid}
            ?zebra=${zebra}
            ?flux-zebra=${fluxZebra}
            ?collapsed-m=${collapsedM}
            ?collapsed-s=${collapsedS}
            ?collapsed-xs=${collapsedXS}
        >
            <table>
                <caption>
                    Data table
                </caption>
                <thead>
                    <tr>
                        <th>Entry Header 1</th>
                        <th>Entry Header 2</th>
                        <th>Entry Header 3</th>
                        <th>Entry Header 4</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td data-title="Entry Header 1">Entry line 1</td>
                        <td data-title="Entry Header 2">Entry line 2</td>
                        <td data-title="Entry Header 3">Entry line 3</td>
                        <td data-title="Entry Header 4">Entry line 4</td>
                    </tr>
                    <tr>
                        <td data-title="Entry Header 1">Entry line 1</td>
                        <td data-title="Entry Header 2" colspan="2">Entry line 2</td>
                        <td data-title="Entry Header 3">Entry line 3</td>
                    </tr>
                    <tr>
                        <td data-title="Entry Header 1">Entry line 1</td>
                        <td data-title="Entry Header 2">Entry line 2</td>
                        <td data-title="Entry Header 3">Entry line 3</td>
                        <td data-title="Entry Header 4">Entry line 4</td>
                    </tr>
                </tbody>
            </table>
        </vl-table>
    `);

describe('cypress-component - block components - vl-table', () => {
    it('should mount', () => {
        mountDefault({});

        cy.get('vl-table').find('table').should('have.class', 'vl-table');
    });

    it('should be accessible', () => {
        mountDefault({});
        cy.injectAxe();

        cy.checkA11y('vl-table');
    });

    it('should contain a table with headers', () => {
        mountDefault({});

        cy.get('vl-table').find('table').should('have.class', 'vl-table');
        cy.get('vl-table')
            .find('table')
            .find('thead > tr')
            .children()
            .each((cell, index) => {
                cy.wrap(cell).should('have.text', 'Entry Header ' + (index + 1));
            });
    });

    it('should contain a table with columns', () => {
        mountDefault({});

        cy.get('vl-table').find('table').should('have.class', 'vl-table');
        cy.get('vl-table')
            .find('table')
            .find('tbody')
            .children()
            .each((row) => {
                if (!row.attr('data-details-id')) {
                    cy.wrap(row)
                        .children()
                        .each((cell, cellIndex) => {
                            if (!cell.children('vl-button').length) {
                                cy.wrap(cell).should('contain.text', 'Entry line ' + (cellIndex + 1));
                            }
                        });
                }
            });
    });

    it('should contain a table with hover styling', () => {
        mountDefault({ hover: true });

        cy.get('vl-table').find('table').should('have.class', 'vl-table').should('have.class', 'vl-table--hover');
    });

    it('should contain a table with a matrix', () => {
        mountDefault({ matrix: true });

        cy.get('vl-table').find('table').should('have.class', 'vl-table').should('have.class', 'vl-table--matrix');
    });

    it('should contain a table with a grid', () => {
        mountDefault({ grid: true });

        cy.get('vl-table').find('table').should('have.class', 'vl-table').should('have.class', 'vl-table--grid');
    });

    it('should contain a table with a zebra grid', () => {
        mountDefault({ zebra: true });

        cy.get('vl-table').find('table').should('have.class', 'vl-table').should('have.class', 'vl-table--zebra');
    });

    it('should contain a table that collapsed on the medium breakpoint', () => {
        mountDefault({ collapsedM: true });

        cy.get('vl-table').find('table').should('have.class', 'vl-table').should('have.class', 'vl-table--collapsed-m');
    });

    it('should contain a table that collapsed on the small breakpoint', () => {
        mountDefault({ collapsedS: true });

        cy.get('vl-table').find('table').should('have.class', 'vl-table').should('have.class', 'vl-table--collapsed-s');
    });

    it('should contain a table that collapsed on the extra small breakpoint', () => {
        mountDefault({ collapsedXS: true });

        cy.get('vl-table')
            .find('table')
            .should('have.class', 'vl-table')
            .should('have.class', 'vl-table--collapsed-xs');
    });
});

describe('cypress-component - block components - vl-table - accessible name', () => {
    it('should reference the caption via aria-labelledby on the host', () => {
        mountDefault({});

        cy.get('vl-table')
            .should('have.attr', 'aria-labelledby')
            .then((labelledby) => {
                cy.get('vl-table').find('caption').should('have.attr', 'id', labelledby);
            });
    });

    it('should generate a caption id when none is provided', () => {
        mountDefault({});

        cy.get('vl-table').find('caption').invoke('attr', 'id').should('not.be.empty');
    });

    it('should reuse an existing caption id', () => {
        cy.mount(html`
            <vl-table>
                <table>
                    <caption id="my-caption">Data table</caption>
                    <thead>
                        <tr>
                            <th>Entry Header 1</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>Entry line 1</td>
                        </tr>
                    </tbody>
                </table>
            </vl-table>
        `);

        cy.get('vl-table').find('caption').should('have.attr', 'id', 'my-caption');
        cy.get('vl-table').should('have.attr', 'aria-labelledby', 'my-caption');
    });

    it('should fall back to an aria-label and warn when there is no caption or aria-label', () => {
        cy.window().then((win) => {
            cy.spy(win.console, 'warn').as('consoleWarn');
        });
        cy.mount(html`
            <vl-table>
                <table>
                    <thead>
                        <tr>
                            <th>Entry Header 1</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>Entry line 1</td>
                        </tr>
                    </tbody>
                </table>
            </vl-table>
        `);

        cy.get('vl-table').should('have.attr', 'aria-label', 'Naamloze tabel');
        cy.get('@consoleWarn').should(
            'be.calledWith',
            'vl-table: geef de tabel een toegankelijke naam via een <caption> of een aria-label op <vl-table>.'
        );
    });

    it('should respect a consumer-provided aria-label and not warn', () => {
        cy.window().then((win) => {
            cy.spy(win.console, 'warn').as('consoleWarn');
        });
        cy.mount(html`
            <vl-table aria-label="Mijn tabel">
                <table>
                    <thead>
                        <tr>
                            <th>Entry Header 1</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>Entry line 1</td>
                        </tr>
                    </tbody>
                </table>
            </vl-table>
        `);

        cy.get('vl-table').should('have.attr', 'aria-label', 'Mijn tabel');
        cy.get('vl-table').should('not.have.attr', 'aria-labelledby');
        cy.get('@consoleWarn').should('not.have.been.called');
    });

    it('should switch to aria-labelledby when the table is replaced with a captioned one', () => {
        cy.mount(html`
            <vl-table>
                <table>
                    <thead>
                        <tr>
                            <th>Entry Header 1</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>Entry line 1</td>
                        </tr>
                    </tbody>
                </table>
            </vl-table>
        `);

        cy.get('vl-table').should('have.attr', 'aria-label', 'Naamloze tabel');
        cy.get('vl-table').then(($host) => {
            $host[0].querySelector('table')?.remove();
            const table = document.createElement('table');
            table.innerHTML =
                '<caption>Later added caption</caption><thead><tr><th>Entry Header 1</th></tr></thead><tbody><tr><td>Entry line 1</td></tr></tbody>';
            $host[0].appendChild(table);
        });

        cy.get('vl-table').should('have.attr', 'aria-labelledby');
        cy.get('vl-table').should('not.have.attr', 'aria-label');
    });

    it('should ignore an empty caption and fall back to an aria-label', () => {
        cy.window().then((win) => {
            cy.spy(win.console, 'warn').as('consoleWarn');
        });
        cy.mount(html`
            <vl-table>
                <table>
                    <caption></caption>
                    <tbody>
                        <tr>
                            <td>Entry line 1</td>
                        </tr>
                    </tbody>
                </table>
            </vl-table>
        `);

        cy.get('vl-table').should('have.attr', 'aria-label', 'Naamloze tabel');
        cy.get('vl-table').should('not.have.attr', 'aria-labelledby');
        cy.get('@consoleWarn').should('have.been.called');
    });

    it('should have the group role so the accessible name is exposed', () => {
        mountDefault({});

        cy.get('vl-table').should('have.attr', 'role', 'group');
    });

    it('should keep a consumer-provided role', () => {
        cy.mount(html`
            <vl-table role="region">
                <table>
                    <caption>Data table</caption>
                    <tbody>
                        <tr>
                            <td>Entry line 1</td>
                        </tr>
                    </tbody>
                </table>
            </vl-table>
        `);

        cy.get('vl-table').should('have.attr', 'role', 'region');
    });

    it('should keep a consumer-provided aria-labelledby when there is a caption', () => {
        cy.mount(html`
            <span id="external-label">Externe naam</span>
            <vl-table aria-labelledby="external-label">
                <table>
                    <caption>Data table</caption>
                    <tbody>
                        <tr>
                            <td>Entry line 1</td>
                        </tr>
                    </tbody>
                </table>
            </vl-table>
        `);

        cy.get('vl-table').should('have.attr', 'aria-labelledby', 'external-label');
    });

    it('should not add aria-labelledby when a consumer-provided aria-label and a caption are present', () => {
        cy.mount(html`
            <vl-table aria-label="Mijn tabel">
                <table>
                    <caption>Data table</caption>
                    <tbody>
                        <tr>
                            <td>Entry line 1</td>
                        </tr>
                    </tbody>
                </table>
            </vl-table>
        `);

        cy.get('vl-table').should('have.attr', 'aria-label', 'Mijn tabel');
        cy.get('vl-table').should('not.have.attr', 'aria-labelledby');
    });

    it('should not overwrite an aria-label set by the consumer after the fallback was applied', () => {
        cy.mount(html`
            <vl-table>
                <table>
                    <tbody>
                        <tr>
                            <td>Entry line 1</td>
                        </tr>
                    </tbody>
                </table>
            </vl-table>
        `);

        cy.get('vl-table').should('have.attr', 'aria-label', 'Naamloze tabel');
        cy.get('vl-table').then(($host) => {
            $host[0].setAttribute('aria-label', 'Mijn tabel');
            // een childList-mutatie laat de naambepaling opnieuw lopen
            $host[0].appendChild(document.createElement('div'));
        });

        cy.get('vl-table').find('div').should('exist');
        cy.get('vl-table').should('have.attr', 'aria-label', 'Mijn tabel');
    });
});

// De host is enkel focusbaar als de tabel horizontaal overloopt: een vaste breedte met lange cellen garandeert dat,
// onafhankelijk van de viewport.
const overflowingRows = html`
    <tr>
        <td style="white-space: nowrap">Een lange waarde die niet in de tabel past 1</td>
        <td style="white-space: nowrap">Een lange waarde die niet in de tabel past 2</td>
    </tr>
`;

const focusTableTemplate = html`
    <vl-table style="width: 200px">
        <table>
            <caption>
                Data table
            </caption>
            <tbody>
                ${overflowingRows}
            </tbody>
        </table>
    </vl-table>
`;

const mountWithPrecedingButton = () =>
    cy.mount(html`
        <button id="preceding-action" type="button">voorgaande actie</button>
        ${focusTableTemplate}
    `);

const mountInShadowRootWithPrecedingButton = () => {
    cy.mount(html`
        <button id="preceding-action" type="button">voorgaande actie</button>
        <div id="shadow-host"></div>
    `);
    cy.get('#shadow-host').then(($host) => {
        render(focusTableTemplate, $host[0].attachShadow({ mode: 'open' }));
    });
};

// jQuery kent :focus-visible niet, dus de match-assertion van Cypress kan hier niet gebruikt worden.
const shouldMatchFocusVisible = (focusVisible: boolean) => ($element: JQuery<HTMLElement>) =>
    expect($element[0].matches(':focus-visible')).to.equal(focusVisible);

// cy.click() simuleert enkel events, waardoor de browser geen muisinteractie registreert en :focus-visible anders
// beoordeelt; via het Chrome DevTools Protocol verloopt de klik als echte browser-input.
const realClick = ($element: JQuery<HTMLElement>) => {
    const element = $element[0];
    const autWindow = element.ownerDocument.defaultView!;
    const frameRect = autWindow.frameElement!.getBoundingClientRect();
    const scale = frameRect.width / autWindow.innerWidth;
    const elementRect = element.getBoundingClientRect();
    const x = frameRect.left + (elementRect.left + elementRect.width / 2) * scale;
    const y = frameRect.top + (elementRect.top + elementRect.height / 2) * scale;
    (['mousePressed', 'mouseReleased'] as const).forEach((type) => {
        cy.then(() =>
            Cypress.automation('remote:debugger:protocol', {
                command: 'Input.dispatchMouseEvent',
                params: { type, x, y, button: 'left', clickCount: 1 },
            }),
        );
    });
};

describe('cypress-component - block components - vl-table - focus', () => {
    beforeEach(() => {
        // vl-table registreert de globale styles niet zelf; zonder --vl-color--focus is de outline ongeldig
        cy.then(() => GlobalStyles.getInstance().register());
    });

    it('should show a focus outline when focused with the keyboard', () => {
        mountWithPrecedingButton();

        cy.get('vl-table').should('have.attr', 'tabindex', '0');
        cy.get('#preceding-action').focus();
        cy.press(Cypress.Keyboard.Keys.TAB);

        cy.get('vl-table')
            .should('have.focus')
            .and(shouldMatchFocusVisible(true))
            .shouldHaveComputedStyle({ style: 'outline-style', value: 'solid' });
    });

    it('should not show a focus outline when a cell is clicked with the mouse', () => {
        cy.mount(focusTableTemplate);
        cy.get('vl-table').should('have.attr', 'tabindex', '0');

        cy.get('vl-table').find('tbody td').first().then(realClick);

        cy.get('vl-table')
            .should('have.focus')
            .and(shouldMatchFocusVisible(false))
            .shouldHaveComputedStyle({ style: 'outline-style', value: 'none' });
    });

    it('should show a focus outline when focused with the keyboard inside a shadow root', () => {
        mountInShadowRootWithPrecedingButton();
        cy.get('#shadow-host').shadow().find('vl-table').should('have.attr', 'tabindex', '0');

        cy.get('#preceding-action').focus();
        cy.press(Cypress.Keyboard.Keys.TAB);

        cy.get('#shadow-host')
            .shadow()
            .find('vl-table')
            .should('have.focus')
            .and(shouldMatchFocusVisible(true))
            .shouldHaveComputedStyle({ style: 'outline-style', value: 'solid' });
    });

    it('should not show a focus outline when a cell is clicked with the mouse inside a shadow root', () => {
        mountInShadowRootWithPrecedingButton();
        cy.get('#shadow-host').shadow().find('vl-table').should('have.attr', 'tabindex', '0');

        cy.get('#shadow-host').shadow().find('vl-table td').first().then(realClick);

        cy.get('#shadow-host')
            .shadow()
            .find('vl-table')
            .should('have.focus')
            .and(shouldMatchFocusVisible(false))
            .shouldHaveComputedStyle({ style: 'outline-style', value: 'none' });
    });
});

describe('cypress-component - block components - vl-table - tabindex', () => {
    const mountWithWidth = (width: string, tabindex?: string) =>
        cy.mount(html`
            <button id="preceding-action" type="button">voorgaande actie</button>
            <vl-table style="width: ${width}" tabindex=${tabindex ?? nothing}>
                <table>
                    <caption>
                        Data table
                    </caption>
                    <tbody>
                        ${overflowingRows}
                    </tbody>
                </table>
            </vl-table>
        `);

    const setWidth = (width: string) => cy.get('vl-table').invoke('css', 'width', width);

    // De ResizeObserver meldt zich vóór de volgende paint: na twee animation frames heeft hij gemeten.
    const waitForResizeObserver = () =>
        cy.window().then(
            (win) => new Promise((resolve) => win.requestAnimationFrame(() => win.requestAnimationFrame(resolve))),
        );

    it('should not be focusable when the table fits', () => {
        cy.viewport(1600, 600);
        mountWithWidth('100%');

        cy.get('vl-table').should(($host) => expect($host[0].scrollWidth).to.be.at.most($host[0].clientWidth));
        cy.get('vl-table').should('not.have.attr', 'tabindex');
        cy.get('#preceding-action').focus();
        cy.press(Cypress.Keyboard.Keys.TAB);
        cy.get('vl-table').should('not.have.focus');
    });

    it('should be focusable when the table overflows horizontally', () => {
        mountWithWidth('200px');

        cy.get('vl-table').should('have.attr', 'tabindex', '0');
        cy.get('#preceding-action').focus();
        cy.press(Cypress.Keyboard.Keys.TAB);
        cy.get('vl-table').should('have.focus');
    });

    it('should become focusable when the table starts to overflow and stop when it fits again', () => {
        cy.viewport(1600, 600);
        mountWithWidth('100%');
        cy.get('vl-table').should('not.have.attr', 'tabindex');

        setWidth('200px');
        cy.get('vl-table').should('have.attr', 'tabindex', '0');

        setWidth('100%');
        cy.get('vl-table').should('not.have.attr', 'tabindex');
    });

    it('should become focusable when wider content is added', () => {
        cy.viewport(1600, 600);
        cy.mount(html`
            <vl-table>
                <table>
                    <caption>
                        Data table
                    </caption>
                    <tbody>
                        <tr>
                            <td>Entry line 1</td>
                        </tr>
                    </tbody>
                </table>
            </vl-table>
        `);
        cy.get('vl-table').should('not.have.attr', 'tabindex');

        cy.get('vl-table td').then(($cell) => {
            $cell[0].style.whiteSpace = 'nowrap';
            $cell[0].textContent = 'Een lange waarde die niet in de tabel past '.repeat(20);
        });

        cy.get('vl-table').should('have.attr', 'tabindex', '0');
    });

    it('should be focusable when the table overflows vertically', () => {
        cy.viewport(1600, 600);
        cy.mount(html`
            <vl-table style="height: 60px">
                <table>
                    <caption>
                        Data table
                    </caption>
                    <tbody>
                        ${Array.from({ length: 10 }, (_, index) => html`<tr><td>Entry line ${index}</td></tr>`)}
                    </tbody>
                </table>
            </vl-table>
        `);

        cy.get('vl-table').should(($host) => expect($host[0].scrollWidth).to.be.at.most($host[0].clientWidth));
        cy.get('vl-table').should(($host) => expect($host[0].scrollHeight).to.be.greaterThan($host[0].clientHeight));
        cy.get('vl-table').should('have.attr', 'tabindex', '0');
    });

    it('should keep focus when the focused table stops overflowing, and stop being focusable after blur', () => {
        cy.viewport(1600, 600);
        mountWithWidth('200px');
        cy.get('vl-table').should('have.attr', 'tabindex', '0');
        cy.get('vl-table').focus();

        setWidth('100%');
        cy.get('vl-table').should(($host) => expect($host[0].scrollWidth).to.be.at.most($host[0].clientWidth));
        waitForResizeObserver();
        cy.get('vl-table').should('have.focus').and('have.attr', 'tabindex', '0');

        cy.get('#preceding-action').focus();
        cy.get('vl-table').should('not.have.attr', 'tabindex');
    });

    it('should keep a consumer-provided tabindex', () => {
        cy.viewport(1600, 600);
        mountWithWidth('100%', '-1');

        cy.get('vl-table').should('have.attr', 'tabindex', '-1');
        setWidth('200px');
        cy.get('vl-table').should(($host) => expect($host[0].scrollWidth).to.be.greaterThan($host[0].clientWidth));
        cy.get('vl-table').should('have.attr', 'tabindex', '-1');
        setWidth('100%');
        cy.get('vl-table').should('have.attr', 'tabindex', '-1');
    });
});

const mountExpandable = ({
    hover,
    matrix,
    grid,
    zebra,
    fluxZebra,
    collapsedM,
    collapsedS,
    collapsedXS,
}: Partial<typeof tableDefaults>) =>
    cy.mount(html`
        <vl-table
            id="vl-table-with-expandable-details"
            ?hover=${hover}
            ?matrix=${matrix}
            ?grid=${grid}
            ?zebra=${zebra}
            ?flux-zebra=${fluxZebra}
            ?collapsed-m=${collapsedM}
            ?collapsed-s=${collapsedS}
            ?collapsed-xs=${collapsedXS}
        >
            <table>
                <caption>
                    Data table
                </caption>
                <thead>
                    <tr>
                        <th>Entry Header 1</th>
                        <th>Entry Header 2</th>
                        <th>Entry Header 3</th>
                        <th>Entry Header 4</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td data-title="Entry Header 1">Entry line 1</td>
                        <td data-title="Entry Header 2">Entry line 2</td>
                        <td data-title="Entry Header 3">Entry line 3</td>
                        <td data-title="Entry Header 4">Entry line 4</td>
                    </tr>
                    <tr data-details-id="details-row1">
                        <td data-title="details-title 1">Title 1: generic details</td>
                    </tr>
                    <tr>
                        <td data-title="Entry Header 1">Entry line 1</td>
                        <td data-title="Entry Header 2" colspan="2">Entry line 2</td>
                        <td data-title="Entry Header 3">Entry line 3</td>
                    </tr>
                    <tr data-details-id="details-row2">
                        <td data-title="details-title 2">Title 2: generic details</td>
                    </tr>
                    <tr id="multiple-cells">
                        <td data-title="Entry Header 1">Entry line 1</td>
                        <td data-title="Entry Header 2">Entry line 2</td>
                        <td data-title="Entry Header 3">Entry line 3</td>
                        <td data-title="Entry Header 4">Entry line 4</td>
                    </tr>
                    <tr data-details-id="details-row3">
                        <td data-title="details-title 3">Title 3: Zij die ter kaperen varen:</td>
                        <td>*</td>
                        <td>*</td>
                        <td>*</td>
                    </tr>
                    <tr data-details-id="details-row3">
                        <td data-title="naam">Jan</td>
                        <td data-title="familienaam">familienaam</td>
                        <td data-title="telefoon">telefoon</td>
                        <td data-title="adres">adres</td>
                    </tr>
                    <tr data-details-id="details-row3">
                        <td data-title="naam">Piet</td>
                        <td data-title="familienaam">familienaam</td>
                        <td data-title="telefoon">telefoon</td>
                        <td data-title="adres">adres</td>
                    </tr>
                    <tr data-details-id="details-row3">
                        <td data-title="naam">Joris</td>
                        <td data-title="familienaam">familienaam</td>
                        <td data-title="telefoon">telefoon</td>
                        <td data-title="adres">adres</td>
                    </tr>
                    <tr data-details-id="details-row3">
                        <td data-title="naam">Korneel</td>
                        <td data-title="familienaam">familienaam</td>
                        <td data-title="telefoon">telefoon</td>
                        <td data-title="adres">adres</td>
                    </tr>
                </tbody>
            </table>
        </vl-table>
    `);

const shouldDetailsRowBeVisible = (isVisible: boolean, detailRowIndex = 0) => {
    const haveStyle = !isVisible ? 'have.css' : 'not.have.css';
    cy.get('vl-table')
        .find('table')
        .should('have.class', 'vl-table')
        .find('tbody')
        .find('[data-details-id]')
        .eq(detailRowIndex)
        .should(haveStyle, 'display', 'none');
};
const toggleDetailsButton = () => {
    cy.get('vl-table')
        .find('table')
        .find('tbody > tr')
        .first()
        .find('td')
        .last()
        .find('vl-button')
        .shadow()
        .find('button')
        .click({ force: true });
};

describe('cypress-component - block components - vl-table - expandable', () => {
    it('should mount', () => {
        mountExpandable({});

        cy.get('vl-table').find('table').should('have.class', 'vl-table');
    });

    it('should be accessible', () => {
        mountExpandable({});
        cy.injectAxe();

        cy.checkA11y('vl-table');
    });

    it('should contain a table with headers', () => {
        mountExpandable({});

        cy.get('vl-table').find('table').should('have.class', 'vl-table');
        cy.get('vl-table')
            .find('table')
            .find('thead > tr')
            .children()
            .each((cell, index) => {
                cy.wrap(cell).should('have.text', 'Entry Header ' + (index + 1));
            });
    });

    it('should contain a table with columns', () => {
        mountExpandable({});

        cy.get('vl-table').find('table').should('have.class', 'vl-table');
        cy.get('vl-table')
            .find('table')
            .find('tbody > tr:not([data-details-id])')
            .each((row, rowIndex) => {
                cy.wrap(row)
                    .children()
                    .each((cell, cellIndex) => {
                        if (!cell.children('vl-button').length) {
                            cy.wrap(cell).should('contain.text', 'Entry line ' + (cellIndex + 1));
                        } else {
                            cy.wrap(cell).find('vl-button');
                        }
                    });
                cy.wrap(row)
                    .next()
                    .find('td')
                    .should('contain.text', 'Title ' + (rowIndex + 1));
            });
    });

    it('should contain a table with hover styling', () => {
        mountExpandable({ hover: true });

        cy.get('vl-table').find('table').should('have.class', 'vl-table').should('have.class', 'vl-table--hover');
    });

    it('should contain a table with a matrix', () => {
        mountExpandable({ matrix: true });

        cy.get('vl-table').find('table').should('have.class', 'vl-table').should('have.class', 'vl-table--matrix');
    });

    it('should contain a table with a grid', () => {
        mountExpandable({ grid: true });

        cy.get('vl-table').find('table').should('have.class', 'vl-table').should('have.class', 'vl-table--grid');
    });

    it('should contain a table with a zebra grid', () => {
        mountExpandable({ zebra: true });

        cy.get('vl-table').find('table').should('have.class', 'vl-table').should('have.class', 'vl-table--zebra');
    });

    it('should contain a table with a flux-zebra grid', () => {
        mountExpandable({ fluxZebra: true });

        cy.get('vl-table').find('table').should('have.class', 'vl-table').should('have.class', 'vl-table--flux-zebra');
    });

    it('should set colspan for expandable row with one cell', () => {
        mountExpandable({});

        cy.get('vl-table').find('table').find('tbody > tr').first().find('td').last().find('vl-button').click();
        cy.get('vl-table')
            .find('table')
            .find('tbody > tr')
            .first()
            .next()
            .find('td')
            .should('have.attr', 'colspan', '5');
    });

    it('should not set colspan for expandable row with multiple cells', () => {
        mountExpandable({});

        cy.get('vl-table')
            .find('table')
            .find('tbody > tr#multiple-cells')
            .first()
            .find('td')
            .last()
            .find('vl-button')
            .click();
        cy.get('vl-table')
            .find('table')
            .find('tbody > tr#multiple-cells')
            .first()
            .next()
            .find('td')
            .should('not.have.attr', 'colspan');
    });

    it('should expand all relevant detail rows when clicking the expand button', () => {
        mountExpandable({});

        cy.get('vl-table')
            .find('table')
            .find('tbody > tr[data-details-id="details-row3"]')
            .should('have.css', 'display', 'none');
        cy.get('vl-table')
            .find('table')
            .find('tbody > tr#multiple-cells')
            .first()
            .find('td')
            .last()
            .find('vl-button')
            .click();
        cy.get('vl-table')
            .find('table')
            .find('tbody > tr[data-details-id="details-row3"]')
            .should('not.have.css', 'display', 'none');
    });

    it('should contain a table that collapsed on the medium breakpoint', () => {
        mountExpandable({ collapsedM: true });

        cy.get('vl-table').find('table').should('have.class', 'vl-table').should('have.class', 'vl-table--collapsed-m');
    });

    it('should contain a table that collapsed on the small breakpoint', () => {
        mountExpandable({ collapsedS: true });

        cy.get('vl-table').find('table').should('have.class', 'vl-table').should('have.class', 'vl-table--collapsed-s');
    });

    it('should contain a table that collapsed on the extra small breakpoint', () => {
        mountExpandable({ collapsedXS: true });

        cy.get('vl-table')
            .find('table')
            .should('have.class', 'vl-table')
            .should('have.class', 'vl-table--collapsed-xs');
    });

    it('should toggle expanding a detail row when clicking the button', () => {
        mountExpandable({});
        cy.injectAxe();

        shouldDetailsRowBeVisible(false);
        toggleDetailsButton();
        cy.checkA11y('vl-table');
        shouldDetailsRowBeVisible(true);
        toggleDetailsButton();
        cy.checkA11y('vl-table');
        shouldDetailsRowBeVisible(false);
    });
});

const mountExpandableCustom = ({
    hover,
    matrix,
    grid,
    zebra,
    fluxZebra,
    collapsedM,
    collapsedS,
    collapsedXS,
}: Partial<typeof tableDefaults>) =>
    cy.mount(html`
        <vl-table
            id="vl-table-with-custom-expandable-details"
            ?hover=${hover}
            ?matrix=${matrix}
            ?grid=${grid}
            ?zebra=${zebra}
            ?flux-zebra=${fluxZebra}
            ?collapsed-m=${collapsedM}
            ?collapsed-s=${collapsedS}
            ?collapsed-xs=${collapsedXS}
        >
            <table>
                <caption>
                    Data table
                </caption>
                <thead>
                    <tr>
                        <th>Entry Header 1</th>
                        <th data-title="Entry Header 2" colspan="2">Entry line 2</th>
                        <th>Entry Header 3</th>
                        <th>Entry Header 4</th>
                    </tr>
                </thead>
                <tbody></tbody>
                <tbody>
                    <tr>
                        <td data-title="Entry Header 1">Entry line 1</td>
                        <td data-title="Entry Header 2">Entry line 2</td>
                        <td data-title="Entry Header 3">Entry line 3</td>
                        <td data-title="Entry Header 4">Entry line 4</td>
                        <td data-with-expand-details>
                            <vl-button
                                secondary
                                narrow
                                @vl-click=${() => {
                                    const table = document.querySelector<VlTableComponent & Element>(
                                        '#vl-table-with-custom-expandable-details'
                                    );
                                    table?.toggleDetails('details-row1');
                                }}
                            >
                                click to toggle details
                            </vl-button>
                        </td>
                    </tr>
                    <tr data-details-id="details-row1">
                        <td data-title="details-title 1" colspan="5">
                            <div>
                                <ul>
                                    <li>Extra Details 1</li>
                                    <li>Extra Details 1</li>
                                    <li>Extra Details 1</li>
                                </ul>
                            </div>
                        </td>
                    </tr>
                    <tr>
                        <td data-title="Entry Header 1">Entry line 1</td>
                        <td data-title="Entry Header 2" colspan="2">Entry line 2</td>
                        <td data-title="Entry Header 3">Entry line 3</td>
                    </tr>
                    <tr data-details-id="details-row2">
                        <td data-title="details-title 2" colspan="1">
                            <div>
                                <ul>
                                    <li>Extra Details 2</li>
                                    <li>Extra Details 2</li>
                                    <li>Extra Details 2</li>
                                </ul>
                            </div>
                        </td>
                    </tr>
                    <tr>
                        <td data-title="Entry Header 1">Entry line 1</td>
                        <td data-title="Entry Header 2">Entry line 2</td>
                        <td data-title="Entry Header 3">Entry line 3</td>
                        <td data-title="Entry Header 4">Entry line 4</td>
                    </tr>
                    <tr data-details-id="details-row3">
                        <td data-title="naam">Jan</td>
                        <td data-title="familienaam">familienaam</td>
                        <td data-title="telefoon">telefoon</td>
                        <td data-title="adres">adres</td>
                    </tr>
                    <tr data-details-id="details-row3">
                        <td data-title="naam">Piet</td>
                        <td data-title="familienaam">familienaam</td>
                        <td data-title="telefoon">telefoon</td>
                        <td data-title="adres">adres</td>
                    </tr>
                    <tr data-details-id="details-row3">
                        <td data-title="naam">Joris</td>
                        <td data-title="familienaam">familienaam</td>
                        <td data-title="telefoon">telefoon</td>
                        <td data-title="adres">adres</td>
                    </tr>
                    <tr data-details-id="details-row3">
                        <td data-title="naam">Korneel</td>
                        <td data-title="familienaam">familienaam</td>
                        <td data-title="telefoon">telefoon</td>
                        <td data-title="adres">adres</td>
                    </tr>
                </tbody>
            </table>
        </vl-table>
    `);

describe('cypress-component - block components - vl-table - expandable with custom button', () => {
    it('should mount', () => {
        mountExpandableCustom({});

        cy.get('vl-table').find('table').should('have.class', 'vl-table');
    });

    it('should be accessible', () => {
        mountExpandableCustom({});
        cy.injectAxe();

        cy.checkA11y('vl-table');
    });

    it('should toggle expanding a detail row when clicking the button', () => {
        mountExpandableCustom({});
        cy.injectAxe();

        shouldDetailsRowBeVisible(false);
        toggleDetailsButton();
        cy.checkA11y('vl-table');
        shouldDetailsRowBeVisible(true);

        toggleDetailsButton();
        cy.checkA11y('vl-table');
        shouldDetailsRowBeVisible(false);
    });
});

const selectedBackground = 'rgb(230, 238, 250)';
const selectedBar = 'rgb(0, 85, 204) 4px 0px 0px 0px inset';
const noBackground = 'rgba(0, 0, 0, 0)';

const mountWithSelectedRow = ({
    hover,
    zebra,
    collapsedM,
    collapsedS,
    collapsedXS,
    rowClass,
    cellClass,
}: Partial<typeof tableDefaults> & { rowClass?: string; cellClass?: string }) =>
    cy.mount(html`
        <vl-table
            ?hover=${hover}
            ?zebra=${zebra}
            ?collapsed-m=${collapsedM}
            ?collapsed-s=${collapsedS}
            ?collapsed-xs=${collapsedXS}
        >
            <table>
                <caption>
                    Dossiers
                </caption>
                <thead>
                    <tr>
                        <th>Dossier</th>
                        <th>Type</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody>
                    <tr id="selected-row" aria-current="true" class=${rowClass ?? nothing}>
                        <th data-title="Dossier">Dossier 1</th>
                        <td data-title="Type">Vergunning</td>
                        <td id="last-cell" data-title="Status" class=${cellClass ?? nothing}>In behandeling</td>
                    </tr>
                    <tr id="not-selected-row" aria-current="false">
                        <th data-title="Dossier">Dossier 2</th>
                        <td data-title="Type">Melding</td>
                        <td data-title="Status">Afgerond</td>
                    </tr>
                    <tr id="plain-row">
                        <th data-title="Dossier">Dossier 3</th>
                        <td data-title="Type">Vergunning</td>
                        <td data-title="Status">Afgerond</td>
                    </tr>
                </tbody>
            </table>
        </vl-table>
    `);

// shouldHaveComputedStyle kijkt enkel naar het eerste element van de selectie.
const shouldEachHaveComputedStyle = (style: string, value: string) => ($elements: JQuery<HTMLElement>) =>
    $elements.each((_, element) => {
        expect(window.getComputedStyle(element).getPropertyValue(style)).to.equal(value);
    });

describe('cypress-component - block components - vl-table - selected row', () => {
    beforeEach(() => {
        cy.then(() => GlobalStyles.getInstance().register());
    });

    it('should style only a row with aria-current="true" as selected', () => {
        mountWithSelectedRow({});
        cy.injectAxe();

        cy.get('#selected-row').children().should(shouldEachHaveComputedStyle('background-color', selectedBackground));
        cy.get('#selected-row > :first-child').shouldHaveComputedStyle({ style: 'box-shadow', value: selectedBar });
        cy.get('#selected-row > :not(:first-child)').should(shouldEachHaveComputedStyle('box-shadow', 'none'));
        cy.get('#not-selected-row, #plain-row')
            .children()
            .should(shouldEachHaveComputedStyle('background-color', noBackground))
            .and(shouldEachHaveComputedStyle('box-shadow', 'none'));
        cy.checkA11y('vl-table');
    });

    it('should cover the zebra and hover tint of a selected row', () => {
        mountWithSelectedRow({ hover: true, zebra: true });

        // De tr zelf heeft de zebratint, of de hover-tint als de muis er toevallig boven staat.
        cy.get('#selected-row').shouldHaveComputedStyle({ style: 'background-color', value: noBackground, not: true });
        cy.get('#selected-row').children().should(shouldEachHaveComputedStyle('background-color', selectedBackground));
    });

    [
        { status: 'error', background: 'rgb(251, 235, 236)' },
        { status: 'warning', background: 'rgb(255, 246, 231)' },
        { status: 'success', background: 'rgb(230, 245, 237)' },
        { status: 'disabled', background: 'rgb(203, 210, 217)' },
    ].forEach(({ status, background }) => {
        it(`should keep the ${status} background on a selected row and only add the bar`, () => {
            mountWithSelectedRow({ hover: true, rowClass: `vl-table--${status}` });

            cy.get('#selected-row').children().should(shouldEachHaveComputedStyle('background-color', background));
            cy.get('#selected-row > :first-child').shouldHaveComputedStyle({ style: 'box-shadow', value: selectedBar });
        });
    });

    it('should keep the status background on a cell in a selected row', () => {
        mountWithSelectedRow({ cellClass: 'vl-table--warning' });

        cy.get('#last-cell').shouldHaveComputedStyle({ style: 'background-color', value: 'rgb(255, 246, 231)' });
        cy.get('#selected-row > :not(#last-cell)').should(
            shouldEachHaveComputedStyle('background-color', selectedBackground),
        );
    });

    [
        { collapsed: { collapsedM: true }, breakpoint: 'medium', width: 1000 },
        { collapsed: { collapsedS: true }, breakpoint: 'small', width: 700 },
        { collapsed: { collapsedXS: true }, breakpoint: 'extra small', width: 450 },
    ].forEach(({ collapsed, breakpoint, width }) => {
        it(`should show the bar on every cell of a selected row collapsed on the ${breakpoint} breakpoint`, () => {
            cy.viewport(width, 600);
            mountWithSelectedRow(collapsed);

            cy.get('#selected-row > td').shouldHaveComputedStyle({ style: 'display', value: 'block' });
            cy.get('#selected-row').children().should(shouldEachHaveComputedStyle('box-shadow', selectedBar));
            cy.get('#plain-row').children().should(shouldEachHaveComputedStyle('box-shadow', 'none'));
        });
    });
});
