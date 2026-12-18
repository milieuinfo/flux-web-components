import { registerWebComponents } from '@domg-wc/common';
import { story } from '@resources/utils-storybook';
import type { Meta } from '@storybook/web-components-vite';
import { html } from 'lit';
import { twoSeriesModel } from '../../../stories/datavis.stories-util.data';
import { sourceWithoutContext, withPanelState } from '../../../stories/datavis.stories-util';
import { VlDatavisDownloadButtonComponent } from '../vl-datavis-download-button.component';
import { downloadButtonArgs, downloadButtonArgTypes } from './vl-datavis-download-button.stories-arg';
import downloadButtonDoc from './vl-datavis-download-button.stories-doc.mdx';

registerWebComponents([VlDatavisDownloadButtonComponent]);

export default {
    id: 'widgets-datavis-panel-download-button',
    title: 'Widgets - Datavis/panel/download-button',
    tags: ['autodocs'],
    args: downloadButtonArgs,
    argTypes: downloadButtonArgTypes,
    decorators: [withPanelState(twoSeriesModel)],
    parameters: {
        docs: {
            ...sourceWithoutContext,
            page: downloadButtonDoc,
        },
    },
} as Meta<typeof downloadButtonArgs>;

const Template = story(
    downloadButtonArgs,
    ({ customCSS, format, showLabel }) => html`
        <vl-datavis-download-button
            custom-css=${customCSS}
            format=${format}
            ?show-label=${showLabel}
        ></vl-datavis-download-button>
    `,
);

export const DatavisDownloadButtonDefault = Template.bind({});
DatavisDownloadButtonDefault.storyName = 'vl-datavis-download-button - default';

export const DatavisDownloadButtonCsv = Template.bind({});
DatavisDownloadButtonCsv.storyName = 'vl-datavis-download-button - csv';
DatavisDownloadButtonCsv.args = {
    format: 'csv',
};

export const DatavisDownloadButtonShowLabel = Template.bind({});
DatavisDownloadButtonShowLabel.storyName = 'vl-datavis-download-button - met tekst';
DatavisDownloadButtonShowLabel.args = {
    showLabel: true,
};
