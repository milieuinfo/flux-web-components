import { registerWebComponents } from '@domg-wc/common';
import { story } from '@resources/utils-storybook';
import { VLOPS_NH3_SOURCE } from '../../../stories/datavis.stories-util.data';
import type { Meta, StoryFn } from '@storybook/web-components-vite';
import { html } from 'lit';
import type { VlChartChangeEventDetail } from '../../chart-base/vl-chart.component';
import type { ChartModel, ChartSeries } from '../../../models/chart.model';
import { VlChartLineComponent } from '../vl-chart-line.component';
import { chartLineArgs, chartLineArgTypes } from './vl-chart-line.stories-arg';
import chartLineDoc from './vl-chart-line.stories-doc.mdx';

registerWebComponents([VlChartLineComponent]);

const years = Float64Array.from([2018, 2019, 2020, 2021, 2022, 2023, 2024]);

const buildSeries = (name: string, y: number[]): ChartSeries => ({ name, x: years, y: Float64Array.from(y) });

const buildModel = (series: ChartSeries[], meta: Partial<ChartModel['meta']> = {}): ChartModel => ({
    meta: {
        sources: [VLOPS_NH3_SOURCE],
        isOpenData: true,
        x: { type: 'number', title: 'Jaar' },
        y: { type: 'number', title: 'Concentratie', unit: 'µg/m³' },
        ...meta,
    },
    series,
});

const gent = buildSeries('Meetpunt Gent', [12.5, 13.1, 12.8, 11.9, 11.2, 10.8, 10.1]);
const antwerpen = buildSeries('Meetpunt Antwerpen', [15.2, 14.7, 14.9, 13.8, 13.1, 12.6, 12.2]);

export default {
    id: 'widgets-datavis-chart-chart-line',
    title: 'Widgets - Datavis/chart/chart-line',
    tags: ['autodocs'],
    args: chartLineArgs,
    argTypes: chartLineArgTypes,
    parameters: {
        docs: {
            page: chartLineDoc,
        },
    },
} as Meta<typeof chartLineArgs>;

const Template = story(
    chartLineArgs,
    ({ model, palette, onChartChange }) => html`
        <vl-chart-line
            palette=${palette}
            .model=${model}
            @vl-chart-change=${(event: CustomEvent<VlChartChangeEventDetail>) => onChartChange(event.detail)}
        ></vl-chart-line>
    `,
);

export const ChartLineDefault = Template.bind({});
ChartLineDefault.storyName = 'vl-chart-line - default';
ChartLineDefault.args = {
    model: buildModel([gent, antwerpen]),
};

/** Een onderbreking (`NaN`) breekt de lijn; de tabel laat die cel leeg. */
export const ChartLineGap = Template.bind({});
ChartLineGap.storyName = 'vl-chart-line - met een onderbreking';
ChartLineGap.args = {
    model: buildModel([buildSeries('Meetpunt Gent', [12.5, 13.1, NaN, NaN, 11.2, 10.8, 10.1]), antwerpen]),
};

const months = Float64Array.from({ length: 12 }, (_, index) => index + 1);
const buildYear = (year: number, offset: number): ChartSeries => ({
    name: String(year),
    x: months,
    y: Float64Array.from(months, (month) => offset + 4 * Math.cos(((month - 1) / 12) * 2 * Math.PI)),
});

/** Reeksen met een volgorde, zoals jaren: één kleurfamilie, van licht naar donker. */
export const ChartLinePalette = Template.bind({});
ChartLinePalette.storyName = 'vl-chart-line - met een kleurfamilie';
ChartLinePalette.args = {
    palette: 'omgevingsgroen',
    model: buildModel([buildYear(2022, 14), buildYear(2023, 12.5), buildYear(2024, 11)], {
        x: { type: 'number', title: 'Maand' },
    }),
};

const STATES = {
    laden: undefined,
    'geen gegevens': buildModel([]),
    fout: buildModel([gent], { sources: [] }),
};
type ChartState = keyof typeof STATES;

/** Wat de grafiek toont zonder tekening: tijdens het laden, zonder metingen en bij ongeldige data. */
export const ChartLineStates: StoryFn<{ state: ChartState }> = ({ state }) =>
    html`<vl-chart-line .model=${STATES[state]}></vl-chart-line>`;
ChartLineStates.storyName = 'vl-chart-line - toestanden';
ChartLineStates.args = { state: 'laden' };
ChartLineStates.argTypes = {
    state: {
        name: 'toestand',
        description: 'Kies de toestand die de grafiek toont.',
        control: { type: 'inline-radio' },
        options: Object.keys(STATES),
        table: { category: 'Story' },
    },
};
