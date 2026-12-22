import { registerWebComponents } from '@domg-wc/common';
import { VlTextComponent, VlTitleComponent } from '@domg-wc/components/atom';
import { story } from '@resources/utils-storybook';
import type { Meta } from '@storybook/web-components-vite';
import { html, nothing } from 'lit';
import { type ChartModel } from '../../../models/chart.model';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import { VlChartLineComponent } from '../../../chart/chart-line/vl-chart-line.component';
import { VlDatavisPanelComponent } from '../vl-datavis-panel.component';
import { unitInfoModel } from '../../../stories/datavis.stories-util.data';
import { panelArgs, panelArgTypes } from './vl-datavis-panel.stories-arg';
import panelDoc from './vl-datavis-panel.stories-doc.mdx';

registerWebComponents([VlDatavisPanelComponent, VlChartLineComponent, VlTitleComponent, VlTextComponent]);

export default {
    id: 'widgets-datavis-panel-panel',
    title: 'Widgets - Datavis/panel/panel',
    tags: ['autodocs'],
    args: panelArgs,
    argTypes: panelArgTypes,
    parameters: {
        docs: {
            page: panelDoc,
        },
    },
} as Meta<typeof panelArgs>;

const renderPanel = (model: ChartModel) =>
    story(
        panelArgs,
        ({
            showLastUpdated,
            headingLevel,
            headingAppearance,
            heading,
            subheading,
            controlsSlot,
            defaultSlot,
            footnoteSlot,
            explanationsSlot,
        }) => html`
            <vl-datavis-panel
                ?show-last-updated=${showLastUpdated}
                heading-level=${headingLevel || nothing}
                heading-appearance=${headingAppearance || nothing}
                heading=${heading || nothing}
                subheading=${subheading || nothing}
            >
                ${unsafeHTML(controlsSlot)}${unsafeHTML(defaultSlot)}
                <vl-chart-line .model=${model}></vl-chart-line>
                ${unsafeHTML(footnoteSlot)}${unsafeHTML(explanationsSlot)}
            </vl-datavis-panel>
        `,
    );

export const DatavisPanelDefault = renderPanel(unitInfoModel);
DatavisPanelDefault.storyName = 'vl-datavis-panel - default';
DatavisPanelDefault.args = {
    heading: 'Sinds 2019 daalt de concentratie in Gent elk jaar',
    subheading: 'Jaargemiddelde per meetpunt, twee meetpunten, 2018-2024',
};

export const DatavisPanelFootnote = renderPanel({
    ...unitInfoModel,
    meta: { ...unitInfoModel.meta, lastUpdated: Date.parse('2025-03-14T09:30:00+01:00') },
});
DatavisPanelFootnote.storyName = 'vl-datavis-panel - voetnoot';
DatavisPanelFootnote.args = {
    ...DatavisPanelDefault.args,
    showLastUpdated: true,
    footnoteSlot:
        '<vl-text slot="footnote" annotation small>* De WHO-advieswaarde geldt voor het jaargemiddelde, niet voor één meting.</vl-text>',
};
