import { registerWebComponents } from '@domg-wc/common';
import { story } from '@resources/utils-storybook';
import type { Meta } from '@storybook/web-components-vite';
import { html, nothing } from 'lit';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import { VlChartReferenceComponent } from '../../../chart/chart-reference/vl-chart-reference.component';
import { beringenModel, beringenPeriod, twoSeriesModel } from '../../../stories/datavis.stories-util.data';
import { sourceWithoutContext, withPanelState, withSourceState } from '../../../stories/datavis.stories-util';
import { VlDatavisKeyFiguresComponent } from '../vl-datavis-key-figures.component';
import { keyFiguresArgs, keyFiguresArgTypes } from './vl-datavis-key-figures.stories-arg';
import keyFiguresDoc from './vl-datavis-key-figures.stories-doc.mdx';

registerWebComponents([VlDatavisKeyFiguresComponent, VlChartReferenceComponent]);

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

const STREEFWAARDE = '<vl-chart-reference value="0.4" label="Vlaamse streefwaarde"></vl-chart-reference>';

const renderKeyFigures = story(
    keyFiguresArgs,
    ({ customCSS, appearance, yearAverage, yearAverageLabel, hideMaximum, hideAverage, defaultSlot }) => html`
        <vl-datavis-key-figures
            custom-css=${customCSS}
            appearance=${appearance}
            ?hide-maximum=${hideMaximum}
            ?hide-average=${hideAverage}
            year-average=${Number.isFinite(yearAverage) ? yearAverage : nothing}
            year-average-label=${yearAverageLabel}
            >${unsafeHTML(defaultSlot)}</vl-datavis-key-figures
        >
    `,
);

// Sensor SENS-269 in Beringen op 1 december 2025: de hoogste waarde en het daggemiddelde komen uit de metingen, het
// jaargemiddelde van buiten.
export const DatavisKeyFiguresDefault = renderKeyFigures.bind({});
DatavisKeyFiguresDefault.storyName = 'vl-datavis-key-figures - default';
DatavisKeyFiguresDefault.decorators = [withPanelState(beringenModel), withSourceState(beringenPeriod)];
DatavisKeyFiguresDefault.args = {
    yearAverage: 0.38,
    yearAverageLabel: 'Jaargemiddelde 2025',
    defaultSlot: STREEFWAARDE,
};

export const DatavisKeyFiguresTiles = renderKeyFigures.bind({});
DatavisKeyFiguresTiles.storyName = 'vl-datavis-key-figures - tegels';
DatavisKeyFiguresTiles.decorators = [withPanelState(beringenModel), withSourceState(beringenPeriod)];
DatavisKeyFiguresTiles.args = {
    appearance: 'tiles',
    yearAverage: 0.38,
    yearAverageLabel: 'Jaargemiddelde 2025',
    defaultSlot: STREEFWAARDE,
};

// Twee reeksen per jaar, zonder periode: elke reeks krijgt haar eigen kerncijfers, met haar naam.
export const DatavisKeyFiguresTwoSeries = renderKeyFigures.bind({});
DatavisKeyFiguresTwoSeries.storyName = 'vl-datavis-key-figures - twee reeksen';
DatavisKeyFiguresTwoSeries.decorators = [withPanelState(twoSeriesModel)];
DatavisKeyFiguresTwoSeries.args = { appearance: 'tiles' };

// Enkel het daggemiddelde: wie maar één cijfer nodig heeft, verbergt de andere.
export const DatavisKeyFiguresOneFigure = renderKeyFigures.bind({});
DatavisKeyFiguresOneFigure.storyName = 'vl-datavis-key-figures - één kerncijfer';
DatavisKeyFiguresOneFigure.decorators = [withPanelState(beringenModel), withSourceState(beringenPeriod)];
DatavisKeyFiguresOneFigure.args = { hideMaximum: true };
