import { registerWebComponents } from '@domg-wc/common';
import { VlParagraphComponent, VlTitleComponent } from '@domg-wc/components/atom';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import { VlChartLineComponent } from '../chart/chart-line/vl-chart-line.component';
import { VlChartReferenceComponent } from '../chart/chart-reference/vl-chart-reference.component';
import { VlDatavisPanelComponent } from '../panel/panel/vl-datavis-panel.component';
import { VlDatavisTimeRangeComponent } from '../panel/time-range/vl-datavis-time-range.component';
import { VlDatavisReadingGuideComponent } from '../panel/reading-guide/vl-datavis-reading-guide.component';
import { VlDatavisComponent } from '../vl-datavis.component';
import { ELF_SRC, elfHandlers } from './vl-datavis.stories-msw';
import grafiekenMakenDoc from './grafieken-maken.stories-doc.mdx';

registerWebComponents([
    VlDatavisComponent,
    VlDatavisPanelComponent,
    VlDatavisTimeRangeComponent,
    VlChartLineComponent,
    VlChartReferenceComponent,
    VlDatavisReadingGuideComponent,
    VlParagraphComponent,
    VlTitleComponent,
]);

export default {
    id: 'widgets-datavis-grafieken-maken',
    title: 'Widgets - Datavis/Grafieken maken',
    tags: ['autodocs'],
    parameters: {
        msw: { handlers: elfHandlers },
        docs: {
            page: grafiekenMakenDoc,
        },
    },
} as Meta;

// De enige story met alle lagen samen; elk component heeft zijn eigen stories.
export const GrafiekenMakenDefault: StoryObj = {
    name: 'bron, panel en grafiek samen',
    render: () => html`
        <vl-datavis src=${ELF_SRC} period="24h">
            <vl-datavis-panel>
                <vl-title type="h3" slot="title">Magnetische veldsterkte</vl-title>
                <vl-text slot="subtitle" annotation>Temse, sensor ELF_L_0004, 380 kV</vl-text>
                <vl-datavis-time-range></vl-datavis-time-range>
                <vl-chart-line>
                    <vl-chart-reference value="0.4" label="Vlaamse streefwaarde"></vl-chart-reference>
                </vl-chart-line>
                <vl-datavis-reading-guide>
                    <vl-paragraph>Elke lijn is een meetpunt. Boven de streefwaarde is het veld sterker.</vl-paragraph>
                </vl-datavis-reading-guide>
            </vl-datavis-panel>
        </vl-datavis>
    `,
};
