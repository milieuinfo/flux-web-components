import { registerWebComponents } from '@domg-wc/common';
import { story } from '@resources/utils-storybook';
import type { Meta } from '@storybook/web-components-vite';
import { html } from 'lit';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import { VlChartReferenceComponent } from '../../../chart/chart-reference/vl-chart-reference.component';
import { beringenModel, beringenPeriod, twoSeriesModel } from '../../../stories/datavis.stories-util.data';
import { sourceWithoutContext, withPanelState, withSourceState } from '../../../stories/datavis.stories-util';
import { VlDatavisKeyFigureComponent } from '../vl-datavis-key-figure.component';
import { VlDatavisKeyFiguresComponent } from '../vl-datavis-key-figures.component';
import { keyFiguresArgs, keyFiguresArgTypes } from './vl-datavis-key-figures.stories-arg';
import keyFiguresDoc from './vl-datavis-key-figures.stories-doc.mdx';

registerWebComponents([VlDatavisKeyFiguresComponent, VlDatavisKeyFigureComponent, VlChartReferenceComponent]);

export default {
    id: 'widgets-datavis-panel-key-figures',
    title: 'Widgets - Datavis/panel/key-figures',
    tags: ['autodocs'],
    args: keyFiguresArgs,
    argTypes: keyFiguresArgTypes,
    parameters: {
        docs: {
            ...sourceWithoutContext,
            page: keyFiguresDoc,
        },
    },
} as Meta<typeof keyFiguresArgs>;

const JAARGEMIDDELDE = `<vl-datavis-key-figure type="maximum"></vl-datavis-key-figure>
    <vl-datavis-key-figure type="average"></vl-datavis-key-figure>
    <vl-datavis-key-figure value="0.38" label="Jaargemiddelde 2025">
        <vl-chart-reference value="0.4" label="Vlaamse streefwaarde"></vl-chart-reference>
    </vl-datavis-key-figure>`;

const renderKeyFigures = story(
    keyFiguresArgs,
    ({ customCSS, appearance, defaultSlot }) => html`
        <vl-datavis-key-figures custom-css=${customCSS} appearance=${appearance}
            >${unsafeHTML(defaultSlot)}</vl-datavis-key-figures
        >
    `,
);

// Sensor SENS-269 in Beringen op 1 december 2025: de hoogste waarde en het daggemiddelde komen uit de metingen.
export const DatavisKeyFiguresDefault = renderKeyFigures.bind({});
DatavisKeyFiguresDefault.storyName = 'vl-datavis-key-figures - default';
DatavisKeyFiguresDefault.decorators = [withPanelState(beringenModel), withSourceState(beringenPeriod)];

// Een jaargemiddelde kent het panel niet: het staat als vast getal in de HTML, vergeleken met een streefwaarde.
export const DatavisKeyFiguresFixed = renderKeyFigures.bind({});
DatavisKeyFiguresFixed.storyName = 'vl-datavis-key-figures - met een vast getal';
DatavisKeyFiguresFixed.decorators = [withPanelState(beringenModel), withSourceState(beringenPeriod)];
DatavisKeyFiguresFixed.args = { defaultSlot: JAARGEMIDDELDE };

export const DatavisKeyFiguresTiles = renderKeyFigures.bind({});
DatavisKeyFiguresTiles.storyName = 'vl-datavis-key-figures - tegels';
DatavisKeyFiguresTiles.decorators = [withPanelState(beringenModel), withSourceState(beringenPeriod)];
DatavisKeyFiguresTiles.args = { appearance: 'tiles', defaultSlot: JAARGEMIDDELDE };

// Twee reeksen per jaar, zonder periode: elke reeks krijgt haar eigen kerncijfers, met haar naam.
export const DatavisKeyFiguresTwoSeries = renderKeyFigures.bind({});
DatavisKeyFiguresTwoSeries.storyName = 'vl-datavis-key-figures - twee reeksen';
DatavisKeyFiguresTwoSeries.decorators = [withPanelState(twoSeriesModel)];
DatavisKeyFiguresTwoSeries.args = { appearance: 'tiles' };
