import { registerWebComponents } from '@domg-wc/common';
import { html } from 'lit';
import type { ChartModel } from '../../models/chart.model';
import { VlChartLineComponent } from '../chart-line/vl-chart-line.component';
import { VlChartReferenceComponent } from './vl-chart-reference.component';

registerWebComponents([VlChartLineComponent, VlChartReferenceComponent]);

const model: ChartModel = {
    meta: { sources: [{ title: 'Departement Omgeving' }], x: { type: 'number' }, y: { type: 'number', unit: 'µT' } },
    series: [{ name: 'Meetpunt Beringen', x: Float64Array.from([1, 2, 3]), y: Float64Array.from([0.21, 0.32, 0.27]) }],
};

type DrawnLayout = {
    shapes?: { y0: number; line: { dash?: string } }[];
    annotations?: { text: string; x: number; yanchor: string }[];
    yaxis: { range: [number, number] };
};
/** De referentielijnen, met een patroon; zonder de volle rasterlijn op de rand. */
const referenceLinesOf = (layout: DrawnLayout) => (layout.shapes ?? []).filter((shape) => shape.line.dash);

/** Plotly zet na elk tekenen een nieuw `layout`-object op het element: lees het in de `should`, zodat Cypress het
 *  opnieuw leest tot het klopt. */
const shouldDraw = (assert: (layout: DrawnLayout) => void) =>
    cy
        .get('vl-chart-line')
        .shadow()
        .find('.plot')
        .should(($plot) => {
            const layout = ($plot[0] as HTMLElement & { layout?: DrawnLayout }).layout;
            expect(layout, 'getekend').to.not.equal(undefined);
            assert(layout!);
        });

const notes = () => cy.get('vl-chart-line').shadow().find('.reference-notes li');

const mountWithFarReference = (width: number) =>
    cy.mount(
        html`<div style="width: ${width}px">
            <vl-chart-line .model=${model}>
                <vl-chart-reference value="100" label="EU-referentieniveau"></vl-chart-reference>
            </vl-chart-line>
        </div>`,
    );

/** Hoeveel lager de noot begint dan de eenheid. */
const shouldPlaceNoteBelowUnitBy = (assert: (offset: number) => void) =>
    cy
        .get('vl-chart-line')
        .shadow()
        .find('.plot-header')
        .should(($header) => {
            const unit = $header[0].querySelector('.unit');
            const note = $header[0].querySelector('.reference-notes');
            expect(Boolean(unit && note), 'eenheid en noot').to.equal(true);
            assert(note!.getBoundingClientRect().top - unit!.getBoundingClientRect().top);
        });

describe('cypress-component - widgets - vl-chart-reference', () => {
    it('should stretch the value axis to a reference with extend-axis, and draw it as a dashed line with its label', () => {
        cy.mount(
            html`<vl-chart-line .model=${model}>
                <vl-chart-reference value="1" label="Streefwaarde" extend-axis></vl-chart-reference>
            </vl-chart-line>`,
        );

        shouldDraw((layout) => {
            expect(referenceLinesOf(layout).map((shape) => shape.y0)).to.deep.equal([1]);
            expect(layout.annotations?.map((label) => label.text)).to.include('Streefwaarde: 1 µT');
            expect(layout.yaxis.range[1]).to.be.at.least(1);
        });
        notes().should('not.exist');
    });

    it('should draw a reference without extend-axis that falls within the data anyway', () => {
        cy.mount(
            html`<vl-chart-line .model=${model}>
                <vl-chart-reference value="0.3" label="Vlaamse streefwaarde"></vl-chart-reference>
            </vl-chart-line>`,
        );

        shouldDraw((layout) => expect(referenceLinesOf(layout).map((shape) => shape.y0)).to.deep.equal([0.3]));
        notes().should('not.exist');
    });

    it('should keep the value axis for a far reference without extend-axis, and note it above the chart', () => {
        cy.mount(
            html`<vl-chart-line .model=${model}>
                <vl-chart-reference value="0.4" label="Vlaamse streefwaarde" extend-axis></vl-chart-reference>
                <vl-chart-reference value="100" label="EU-referentieniveau"></vl-chart-reference>
            </vl-chart-line>`,
        );

        shouldDraw((layout) => {
            expect(layout.yaxis.range).to.deep.equal([0, 0.4]);
            expect(referenceLinesOf(layout).map((shape) => shape.y0)).to.deep.equal([0.4]);
        });
        notes().should('have.length', 1).and('contain.text', '↑').and('contain.text', 'EU-referentieniveau: 100');
    });

    it('should put the note on the row of the unit', () => {
        mountWithFarReference(800);

        shouldPlaceNoteBelowUnitBy((offset) => expect(offset).to.be.closeTo(0, 10));
    });

    it('should put the note under the unit when the chart is narrow', () => {
        mountWithFarReference(120);

        shouldPlaceNoteBelowUnitBy((offset) => expect(offset).to.be.greaterThan(10));
    });

    it('should draw a reference whose value and label are set as properties', () => {
        cy.mount(
            html`<vl-chart-line .model=${model}>
                <vl-chart-reference .value=${1} .label=${'Streefwaarde'} .extendAxis=${true}></vl-chart-reference>
            </vl-chart-line>`,
        );

        shouldDraw((layout) => {
            expect(referenceLinesOf(layout).map((shape) => shape.y0)).to.deep.equal([1]);
            expect(layout.annotations?.map((label) => label.text)).to.include('Streefwaarde: 1 µT');
            expect(layout.yaxis.range[1]).to.be.at.least(1);
        });
    });

    it('should draw again when a reference changes or is added', () => {
        cy.mount(
            html`<vl-chart-line .model=${model}>
                <vl-chart-reference value="1" label="EU" extend-axis></vl-chart-reference>
            </vl-chart-line>`,
        );
        shouldDraw((layout) => expect(referenceLinesOf(layout)).to.have.length(1));

        cy.get('vl-chart-reference').invoke('attr', 'value', '0.5');
        shouldDraw((layout) => expect(referenceLinesOf(layout)[0].y0).to.equal(0.5));

        cy.get('vl-chart-line').then(($chart) => {
            const reference = document.createElement('vl-chart-reference');
            reference.setAttribute('value', '0.2');
            reference.setAttribute('label', 'Streefwaarde');
            $chart[0].append(reference);
        });
        shouldDraw((layout) => expect(referenceLinesOf(layout)).to.have.length(2));
    });

    it('should follow extend-axis when it is removed', () => {
        cy.mount(
            html`<vl-chart-line .model=${model}>
                <vl-chart-reference value="100" label="EU-referentieniveau" extend-axis></vl-chart-reference>
            </vl-chart-line>`,
        );
        shouldDraw((layout) => expect(layout.yaxis.range[1]).to.equal(100));

        cy.get('vl-chart-reference').invoke('removeAttr', 'extend-axis');
        shouldDraw((layout) => expect(referenceLinesOf(layout)).to.have.length(0));
        notes().should('have.length', 1);
    });

    it('should stop drawing a reference that is removed, and follow the tags again after moving the chart', () => {
        cy.mount(
            html`<div class="after"></div>
                <vl-chart-line .model=${model}>
                    <vl-chart-reference value="1" label="EU" extend-axis></vl-chart-reference>
                    <vl-chart-reference value="0.2" label="Streefwaarde"></vl-chart-reference>
                </vl-chart-line>`,
        );
        shouldDraw((layout) => expect(referenceLinesOf(layout)).to.have.length(2));

        cy.get('vl-chart-reference[label="Streefwaarde"]').invoke('remove');
        shouldDraw((layout) => expect(referenceLinesOf(layout).map((shape) => shape.y0)).to.deep.equal([1]));

        // Verplaatsen = loskoppelen en opnieuw verbinden: de observer moet daarna weer luisteren.
        cy.get('vl-chart-line').then(($chart) => document.querySelector('.after')!.append($chart[0]));
        cy.get('vl-chart-reference').invoke('attr', 'value', '0.7');
        shouldDraw((layout) => expect(referenceLinesOf(layout).map((shape) => shape.y0)).to.deep.equal([0.7]));
    });

    it('should describe every reference for a screen reader, also the ones above the chart', () => {
        cy.mount(
            html`<vl-chart-line .model=${model}>
                <vl-chart-reference value="0.4" label="Vlaamse streefwaarde" extend-axis></vl-chart-reference>
                <vl-chart-reference value="100" label="EU-referentieniveau"></vl-chart-reference>
            </vl-chart-line>`,
        );

        cy.get('vl-chart-line')
            .shadow()
            .find('.plot')
            .should('have.attr', 'aria-describedby', 'keyboard-hint references');
        cy.get('vl-chart-line')
            .shadow()
            .find('#references')
            // Eén tekstknoop: anders zet Chromium spaties in de beschrijving, bv. "Referentielijnen : …".
            .should(($description) => {
                const texts = Array.from($description[0].childNodes).filter(
                    (node) => node.nodeType === Node.TEXT_NODE && node.textContent?.trim(),
                );
                expect(texts).to.have.length(1);
            })
            .and('have.text', 'Referentielijnen: Vlaamse streefwaarde: 0,4 µT; EU-referentieniveau: 100 µT.');
    });

    it('should warn about a reference without a value and skip it', () => {
        cy.window().then((win) => cy.spy(win.console, 'warn').as('warn'));

        cy.mount(
            html`<vl-chart-line .model=${model}>
                <vl-chart-reference label="Zonder waarde"></vl-chart-reference>
            </vl-chart-line>`,
        );

        shouldDraw((layout) => expect(referenceLinesOf(layout)).to.have.length(0));
        cy.get('@warn').should('have.been.calledWithMatch', 'vl-chart-reference');
    });

    it('should have no accessibility violations, with a line and a note', () => {
        cy.mount(
            html`<vl-chart-line .model=${model}>
                <vl-chart-reference value="0.4" label="Vlaamse streefwaarde" extend-axis></vl-chart-reference>
                <vl-chart-reference value="100" label="EU-referentieniveau"></vl-chart-reference>
            </vl-chart-line>`,
        );
        notes().should('have.length', 1);
        cy.injectAxe();
        cy.checkA11y('vl-chart-line');
    });

    it('should put the notes on the PNG too, one line each', () => {
        /** De hoogte van de PNG in pixels. */
        const pngHeight = () =>
            cy.get('vl-chart-line').then(async ($chart) => {
                const png = await ($chart[0] as VlChartLineComponent).buildPng('Magnetische fluxdichtheid');
                return (await createImageBitmap(png!)).height;
            });

        cy.mount(
            html`<vl-chart-line .model=${model}>
                <vl-chart-reference value="100" label="EU-referentieniveau"></vl-chart-reference>
            </vl-chart-line>`,
        );
        shouldDraw((layout) => expect(referenceLinesOf(layout)).to.have.length(0));
        pngHeight().then((withNote) => {
            cy.get('vl-chart-reference').invoke('attr', 'extend-axis', '');
            shouldDraw((layout) => expect(referenceLinesOf(layout)).to.have.length(1));
            // Eén tekstregel van 20 CSS-pixels, maal PNG_SCALE.
            pngHeight().should((withoutNote) => expect(withNote - withoutNote).to.equal(40));
        });
    });

    describe('label', () => {
        /** Links loopt de data net boven de streefwaarde, waar het label vroeger stond; rechts eronder. */
        const crossingModel: ChartModel = {
            meta: model.meta,
            series: [
                {
                    name: 'Meetpunt Beringen',
                    x: Float64Array.from({ length: 100 }, (_, index) => index),
                    y: Float64Array.from({ length: 100 }, (_, index) => (index < 40 ? 0.42 : 0.3)),
                },
            ],
        };

        /** Raakt de lijn van de reeks het label? Punten om de 2 px langs de getekende lijn. */
        const shouldNotCoverData = () =>
            cy
                .get('vl-chart-line')
                .shadow()
                .find('.plot')
                .should(($plot) => {
                    const label = $plot[0].querySelector('.annotation-text-g')?.getBoundingClientRect();
                    const line = $plot[0].querySelector<SVGPathElement>('.scatterlayer path.js-line');
                    expect(Boolean(label && line), 'label en lijn').to.equal(true);
                    const matrix = line!.getScreenCTM()!;
                    for (let length = 0; length < line!.getTotalLength(); length += 2) {
                        const { x, y } = line!.getPointAtLength(length).matrixTransform(matrix);
                        const isInside = x > label!.left && x < label!.right && y > label!.top && y < label!.bottom;
                        expect(isInside, `lijn op (${Math.round(x)}, ${Math.round(y)}) in het label`).to.equal(false);
                    }
                });

        it('should move the label away from the data that runs through its spot', () => {
            cy.mount(
                html`<div style="width: 600px">
                    <vl-chart-line .model=${crossingModel}>
                        <vl-chart-reference value="0.4" label="Vlaamse streefwaarde"></vl-chart-reference>
                    </vl-chart-line>
                </div>`,
            );

            shouldDraw((layout) => expect(layout.annotations?.at(-1)?.x).to.be.greaterThan(0.3));
            shouldNotCoverData();
        });

        it('should keep the label left above the line when the data leaves room', () => {
            cy.mount(
                html`<div style="width: 600px">
                    <vl-chart-line .model=${model}>
                        <vl-chart-reference value="0.3" label="Vlaamse streefwaarde"></vl-chart-reference>
                    </vl-chart-line>
                </div>`,
            );

            shouldDraw((layout) => expect(layout.annotations?.at(-1)).to.include({ x: 0, yanchor: 'bottom' }));
        });
    });
});
