import { registerWebComponents } from '@domg-wc/common';
import { story } from '@resources/utils-storybook';
import type { Meta } from '@storybook/web-components-vite';
import { html } from 'lit';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import { twoSeriesModel } from '../../../stories/datavis.stories-util.data';
import { sourceWithoutContext, withPanelState } from '../../../stories/datavis.stories-util';
import { VlDatavisDownloadButtonComponent } from '../../download-button/vl-datavis-download-button.component';
import { VlDatavisFullscreenButtonComponent } from '../../fullscreen-button/vl-datavis-fullscreen-button.component';
import { VlDatavisControlBarComponent } from '../vl-datavis-control-bar.component';
import { controlBarArgs, controlBarArgTypes } from './vl-datavis-control-bar.stories-arg';
import controlBarDoc from './vl-datavis-control-bar.stories-doc.mdx';

registerWebComponents([
    VlDatavisControlBarComponent,
    VlDatavisDownloadButtonComponent,
    VlDatavisFullscreenButtonComponent,
]);

export default {
    id: 'widgets-datavis-panel-control-bar',
    title: 'Widgets - Datavis/panel/control-bar',
    tags: ['autodocs'],
    args: controlBarArgs,
    argTypes: controlBarArgTypes,
    decorators: [withPanelState(twoSeriesModel)],
    parameters: {
        docs: {
            ...sourceWithoutContext,
            page: controlBarDoc,
        },
    },
} as Meta<typeof controlBarArgs>;

export const DatavisControlBarDefault = story(
    controlBarArgs,
    ({ customCSS, defaultSlot }) => html`
        <vl-datavis-control-bar custom-css=${customCSS}>${unsafeHTML(defaultSlot)}</vl-datavis-control-bar>
    `,
);
DatavisControlBarDefault.storyName = 'vl-datavis-control-bar - default';
DatavisControlBarDefault.args = {
    defaultSlot:
        '<vl-datavis-fullscreen-button></vl-datavis-fullscreen-button>' +
        '<vl-datavis-download-button format="png"></vl-datavis-download-button>' +
        '<vl-datavis-download-button format="csv"></vl-datavis-download-button>',
};
