import { registerWebComponents } from '@domg-wc/common';
import { html } from 'lit';
import { VlParagraphComponent, VlTitleComponent } from '@domg-wc/components/atom';
import { VlChartLineComponent } from '../../chart/chart-line/vl-chart-line.component';
import { CHART_CHANGE_EVENT } from '../../chart/chart-base/vl-chart.component';
import type { ChartModel, ChartSeries } from '../../models/chart.model';
import { VlDatavisPanelComponent } from './vl-datavis-panel.component';

registerWebComponents([VlDatavisPanelComponent, VlChartLineComponent, VlTitleComponent, VlParagraphComponent]);

const buildSeries = (name: string, y: number[]): ChartSeries => ({
    name,
    x: Float64Array.from([2020, 2021, 2022]),
    y: Float64Array.from(y),
});

const buildModel = (series: ChartSeries[]): ChartModel => ({
    meta: {
        sources: [{ title: 'Vlaamse Milieumaatschappij' }],
        x: { type: 'number', title: 'Jaar' },
        y: { type: 'number', title: 'Magnetische veldsterkte', unit: 'µT' },
    },
    series,
});

const completeModel = () =>
    buildModel([buildSeries('Obscurionweg 91', [0.66, 0.71, 0.64]), buildSeries('Obscurionweg 93', [0.3, 0.35, 0.4])]);

const figure = () => cy.get('vl-datavis-panel').shadow().find('figure');
const caption = () => cy.get('vl-datavis-panel').shadow().find('figcaption');
const slotted = (name: string) =>
    caption()
        .find(`slot[name="${name}"]`)
        .then(($slot) => ($slot[0] as HTMLSlotElement).assignedElements());
/** De tabel staat altijd in de shadow DOM van het panel, als eerste uitklapblok onder de grafiek. */
const tableBlock = () => cy.get('vl-datavis-panel').shadow().find('.explanations > vl-accordion');
const table = () => tableBlock().find('table');

type FrameTree = { frame: { id: string }; childFrames?: FrameTree[] };
type AXNode = { role?: { value: string }; name?: { value: string } };
const debug = <T>(command: string, params: object = {}): Promise<T> =>
    Cypress.automation('remote:debugger:protocol', { command, params }) as Promise<T>;
const listFrames = (tree: FrameTree): string[] => [tree.frame.id, ...(tree.childFrames ?? []).flatMap(listFrames)];
/** De namen van alle figures zoals Chromium ze aan een schermlezer geeft. */
async function readFigureNames(): Promise<(string | undefined)[]> {
    const { frameTree } = await debug<{ frameTree: FrameTree }>('Page.getFrameTree');
    const trees = await Promise.all(
        listFrames(frameTree).map((frameId) => debug<{ nodes: AXNode[] }>('Accessibility.getFullAXTree', { frameId })),
    );
    return trees.flatMap(({ nodes }) =>
        nodes.filter((node) => node.role?.value === 'figure').map((node) => node.name?.value),
    );
}

describe('cypress-component - widgets - vl-datavis-panel - caption', () => {
    it('should put the title and subtitle in the figcaption, so they name the figure', () => {
        cy.mount(
            html`<vl-datavis-panel>
                <vl-title type="h2" appearance="h3" slot="title">Veldsterkte per meetpunt</vl-title>
                <vl-text slot="subtitle" annotation>Twee meetpunten, 2020-2022</vl-text>
                <vl-chart-line .model=${completeModel()}></vl-chart-line>
            </vl-datavis-panel>`,
        );

        slotted('title').should('have.length', 1).first().should('have.text', 'Veldsterkte per meetpunt');
        slotted('subtitle').should('have.length', 1).first().should('have.text', 'Twee meetpunten, 2020-2022');
        // De naam zoals Chromium hem aan een schermlezer geeft, in elk frame: de component staat in een iframe.
        cy.wrap(null)
            .then(() => readFigureNames())
            .should('deep.equal', ['Veldsterkte per meetpunt Twee meetpunten, 2020-2022']);
    });

    it('should put the title beside the controls and the subtitle under both', () => {
        cy.viewport(1200, 800);
        cy.mount(
            html`<vl-datavis-panel>
                <vl-title type="h3" slot="title">Veldsterkte per meetpunt</vl-title>
                <vl-text slot="subtitle" annotation>Twee meetpunten, 2020-2022</vl-text>
                <vl-chart-line .model=${completeModel()}></vl-chart-line>
            </vl-datavis-panel>`,
        );

        cy.get('vl-datavis-panel').shadow().find('.controls vl-datavis-download-button').should('be.visible');
        cy.get('vl-datavis-panel').then(($panel) => {
            const root = $panel[0].shadowRoot!;
            const box = (selector: string) => root.querySelector(selector)!.getBoundingClientRect();
            const title = box('slot[name="title"]');
            const controls = box('.controls');
            const subtitle = box('slot[name="subtitle"]');
            expect(title.top).to.be.closeTo(controls.top, 1);
            expect(title.right).to.be.at.most(controls.left);
            expect(subtitle.top).to.be.at.least(Math.max(title.bottom, controls.bottom));
        });
    });

    it('should put the subtitle close under the title', () => {
        cy.mount(
            html`<vl-datavis-panel>
                <vl-title type="h3" slot="title">Veldsterkte per meetpunt</vl-title>
                <vl-text slot="subtitle" annotation>Twee meetpunten, 2020-2022</vl-text>
                <vl-chart-line .model=${completeModel()}></vl-chart-line>
            </vl-datavis-panel>`,
        );

        cy.get('vl-title').should('have.attr', 'no-space-bottom');
        cy.get('vl-datavis-panel').then(($panel) => {
            const title = $panel[0].querySelector('vl-title')!.getBoundingClientRect();
            const subtitle = $panel[0].querySelector('[slot="subtitle"]')!.getBoundingClientRect();
            expect(subtitle.top - title.bottom).to.be.at.most(8);
        });
    });

    it('should leave no space for a subtitle that is not there', () => {
        cy.mount(
            html`<vl-datavis-panel>
                <vl-title type="h3" slot="title">Veldsterkte per meetpunt</vl-title>
                <vl-chart-line .model=${completeModel()}></vl-chart-line>
            </vl-datavis-panel>`,
        );

        caption()
            .find('slot[name="subtitle"]')
            .should(($slot) => expect($slot[0].getBoundingClientRect().height).to.equal(0));
    });

    it('should be a figure for assistive technology', () => {
        cy.mount(html`<vl-datavis-panel><vl-chart-line .model=${completeModel()}></vl-chart-line></vl-datavis-panel>`);

        figure().should('exist');
    });
});

describe('cypress-component - widgets - vl-datavis-panel - data change', () => {
    it('should hear every state of the chart', () => {
        cy.mount(html`<vl-datavis-panel><vl-chart-line></vl-chart-line></vl-datavis-panel>`);
        cy.get('vl-datavis-panel').then(($panel) => {
            const states: string[] = [];
            $panel[0].addEventListener(CHART_CHANGE_EVENT, (event) => states.push(event.detail.status));
            cy.get('vl-chart-line').invoke('prop', 'model', completeModel());
            cy.wrap(states).should('deep.equal', ['data']);
        });
    });
});

describe('cypress-component - widgets - vl-datavis-panel - table', () => {
    it('should always add the table, without the author asking for it', () => {
        cy.mount(html`<vl-datavis-panel><vl-chart-line .model=${completeModel()}></vl-chart-line></vl-datavis-panel>`);

        tableBlock().should('have.attr', 'toggle-text', 'Bekijk de cijfers');
    });

    it('should show one row per x and one column per series', () => {
        cy.mount(html`<vl-datavis-panel><vl-chart-line .model=${completeModel()}></vl-chart-line></vl-datavis-panel>`);

        table().find('caption').should('contain.text', 'Magnetische veldsterkte (µT)');
        table()
            .find('thead th')
            .should(($headers) => {
                expect($headers.toArray().map((th) => th.textContent?.trim())).to.deep.equal([
                    'Jaar',
                    'Obscurionweg 91',
                    'Obscurionweg 93',
                ]);
            });
        table().find('tbody tr').should('have.length', 3);
        table().find('tbody tr').eq(1).find('td').first().should('contain.text', '0,71');
    });

    it('should align the numbers to the right', () => {
        cy.mount(html`<vl-datavis-panel><vl-chart-line .model=${completeModel()}></vl-chart-line></vl-datavis-panel>`);

        table().find('td').first().should('have.css', 'text-align', 'right');
    });

    it('should explain empty cells when the data has a gap', () => {
        const model = buildModel([buildSeries('Obscurionweg 91', [0.66, NaN, 0.64])]);

        cy.mount(html`<vl-datavis-panel><vl-chart-line .model=${model}></vl-chart-line></vl-datavis-panel>`);

        tableBlock().find('.gap-note').should('contain.text', 'geen gegevens');
        table().find('tbody tr').eq(1).find('td').first().invoke('text').should('match', /^\s*$/);
    });

    it('should not show a table while the chart is loading', () => {
        cy.mount(html`<vl-datavis-panel><vl-chart-line></vl-chart-line></vl-datavis-panel>`);

        tableBlock().should('not.exist');
    });

    it('should follow new data', () => {
        cy.mount(html`<vl-datavis-panel><vl-chart-line></vl-chart-line></vl-datavis-panel>`);

        cy.get('vl-chart-line').invoke('prop', 'model', completeModel());

        table().find('tbody tr').should('have.length', 3);
    });

    it('should place the table under the chart and above the other explanations', () => {
        cy.mount(
            html`<vl-datavis-panel>
                <vl-datavis-reading-guide><p>Elke lijn is een meetpunt.</p></vl-datavis-reading-guide>
                <vl-chart-line .model=${completeModel()}></vl-chart-line>
            </vl-datavis-panel>`,
        );

        cy.get('vl-datavis-panel > vl-chart-line').then(($chart) => {
            tableBlock().should(($table) => {
                expect($table[0].getBoundingClientRect().top).to.be.at.least($chart[0].getBoundingClientRect().bottom);
            });
        });
        tableBlock().then(($table) => {
            cy.get('vl-datavis-panel > vl-datavis-reading-guide').should(($guide) => {
                expect($guide[0].getBoundingClientRect().top).to.be.at.least($table[0].getBoundingClientRect().bottom);
            });
        });
    });
});

describe('cypress-component - widgets - vl-datavis-panel - table pager', () => {
    /** Eén rij meer dan op een pagina past (25), zodat de pager verschijnt. */
    const longModel = () => {
        const x = Float64Array.from({ length: 26 }, (_, index) => 2000 + index);
        const y = Float64Array.from({ length: 26 }, (_, index) => index / 10);
        return buildModel([{ name: 'Obscurionweg 91', x, y }]);
    };

    it('should show no pager when all rows fit on one page', () => {
        cy.mount(html`<vl-datavis-panel><vl-chart-line .model=${completeModel()}></vl-chart-line></vl-datavis-panel>`);

        tableBlock().find('vl-pager').should('not.exist');
    });

    it('should show the rows of one page and go to the next page with the pager', () => {
        cy.mount(html`<vl-datavis-panel><vl-chart-line .model=${longModel()}></vl-chart-line></vl-datavis-panel>`);

        table().find('tbody tr').should('have.length', 25);
        tableBlock().find('vl-pager').shadow().find('[data-pager-page="2"] a').click({ force: true });
        table().find('tbody tr').should('have.length', 1).and('contain.text', '2025');
    });
});

describe('cypress-component - widgets - vl-datavis-panel - footnote and last update', () => {
    const lastUpdated = Date.parse('2025-03-14T09:30:00+01:00');
    const updatedModel = () => ({ ...completeModel(), meta: { ...completeModel().meta, lastUpdated } });
    const lastUpdatedLine = () => cy.get('vl-datavis-panel').shadow().find('.last-updated');

    it('should place the footnote under the chart and above the explanations', () => {
        cy.mount(
            html`<vl-datavis-panel>
                <vl-chart-line .model=${completeModel()}></vl-chart-line>
                <vl-text slot="footnote" annotation small>* Gemeten op 1 m hoogte.</vl-text>
            </vl-datavis-panel>`,
        );

        figure()
            .children('slot:not([name]), .notes, .explanations')
            .then(($children) => [...$children].map((child) => child.getAttribute('name') ?? child.className))
            .should('deep.equal', ['', 'notes', 'explanations']);
        figure()
            .find('slot[name="footnote"]')
            .then(($slot) => ($slot[0] as HTMLSlotElement).assignedElements().map((element) => element.textContent))
            .should('deep.equal', ['* Gemeten op 1 m hoogte.']);
    });

    it('should say when the source last measured, with the time zone', () => {
        cy.mount(
            html`<vl-datavis-panel show-last-updated>
                <vl-chart-line .model=${updatedModel()}></vl-chart-line>
            </vl-datavis-panel>`,
        );

        lastUpdatedLine().should('contain.text', 'Laatst bijgewerkt: 14 mrt 2025');
        lastUpdatedLine()
            .invoke('text')
            .should('match', /\d{2}:\d{2} \S+$/);
    });

    it('should not say it without the attribute', () => {
        cy.mount(
            html`<vl-datavis-panel>
                <vl-chart-line .model=${updatedModel()}></vl-chart-line>
            </vl-datavis-panel>`,
        );
        tableBlock().should('exist');

        lastUpdatedLine().should('not.exist');
    });

    it('should not say it when the data does not know', () => {
        cy.mount(
            html`<vl-datavis-panel show-last-updated>
                <vl-chart-line .model=${completeModel()}></vl-chart-line>
            </vl-datavis-panel>`,
        );
        tableBlock().should('exist');

        lastUpdatedLine().should('not.exist');
        figure().find('.notes').should('not.be.visible');
    });
});

describe('cypress-component - widgets - vl-datavis-panel - accessibility', () => {
    it('should be accessible', () => {
        cy.mount(
            html`<vl-datavis-panel>
                <vl-title type="h3" slot="title">Fijnstof daalt in Gent</vl-title>
                <vl-text slot="subtitle" annotation>Jaargemiddelde per meetpunt</vl-text>
                <vl-chart-line .model=${completeModel()}></vl-chart-line>
                <vl-text slot="footnote" annotation small>* Gemeten op 1 m hoogte.</vl-text>
            </vl-datavis-panel>`,
        );
        tableBlock().should('exist');
        cy.injectAxe();

        cy.checkA11y('vl-datavis-panel');
    });
});
