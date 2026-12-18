import { registerWebComponents } from '@domg-wc/common';
import { VlParagraphComponent, VlTitleComponent } from '@domg-wc/components/atom';
import { story } from '@resources/utils-storybook';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import { VlChartLineComponent } from '../chart/chart-line/vl-chart-line.component';
import { VlChartReferenceComponent } from '../chart/chart-reference/vl-chart-reference.component';
import { VlDatavisPanelComponent } from '../panel/panel/vl-datavis-panel.component';
import { VlDatavisTimeRangeComponent } from '../panel/time-range/vl-datavis-time-range.component';
import { VlDatavisComponent } from '../vl-datavis.component';
import { ELF_SENSORTHINGS_END, ELF_SENSORTHINGS_SRC, ELF_SRC, elfHandlers } from './vl-datavis.stories-msw';
import { datavisArgs, datavisArgTypes } from './vl-datavis.stories-arg';
import datavisDoc from './vl-datavis.stories-doc.mdx';

registerWebComponents([
    VlDatavisComponent,
    VlDatavisPanelComponent,
    VlDatavisTimeRangeComponent,
    VlChartLineComponent,
    VlChartReferenceComponent,
    VlTitleComponent,
    VlParagraphComponent,
]);

export default {
    id: 'widgets-datavis-datavis',
    title: 'Widgets - Datavis/data/datavis',
    tags: ['autodocs'],
    args: datavisArgs,
    argTypes: datavisArgTypes,
    parameters: {
        msw: { handlers: elfHandlers },
        docs: {
            page: datavisDoc,
        },
    },
} as Meta<typeof datavisArgs>;

// De mock-SensorThings API antwoordt met de voorbeelddata van Beringen, voor elke periode dezelfde.
export const DatavisDefault = story(
    datavisArgs,
    ({ customCSS, src, period, end }) => html`
        <vl-datavis custom-css=${customCSS} src=${src} period=${period} end=${end}>
            <vl-datavis-panel heading="Magnetische fluxdichtheid" subheading="Meetpunt Beringen, sensor SENS-269">
                <vl-chart-line></vl-chart-line>
            </vl-datavis-panel>
        </vl-datavis>
    `,
);
DatavisDefault.storyName = 'vl-datavis - default';
DatavisDefault.args = { src: ELF_SENSORTHINGS_SRC, end: ELF_SENSORTHINGS_END };

// Een jaar minuutdata (525.600 metingen in 53 pagina's), om het volume van een echte bron te zien en te meten.
export const DatavisYear: StoryObj = {
    name: 'vl-datavis - een jaar minuutdata',
    render: () => html`
        <vl-datavis src=${ELF_SRC} period="1y">
            <vl-datavis-panel heading="Magnetische fluxdichtheid" subheading="{name}, {period}">
                <vl-datavis-time-range></vl-datavis-time-range>
                <vl-chart-line>
                    <vl-chart-reference value="0.4" label="Vlaamse streefwaarde"></vl-chart-reference>
                </vl-chart-line>
            </vl-datavis-panel>
        </vl-datavis>
    `,
};
