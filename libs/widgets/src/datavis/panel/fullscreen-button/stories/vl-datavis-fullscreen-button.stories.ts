import { registerWebComponents } from '@domg-wc/common';
import { story } from '@resources/utils-storybook';
import type { Meta } from '@storybook/web-components-vite';
import { html } from 'lit';
import { twoSeriesModel } from '../../../stories/datavis.stories-util.data';
import { sourceWithoutContext, withPanelState } from '../../../stories/datavis.stories-util';
import { VlDatavisFullscreenButtonComponent } from '../vl-datavis-fullscreen-button.component';
import { fullscreenButtonArgs, fullscreenButtonArgTypes } from './vl-datavis-fullscreen-button.stories-arg';
import fullscreenButtonDoc from './vl-datavis-fullscreen-button.stories-doc.mdx';

registerWebComponents([VlDatavisFullscreenButtonComponent]);

export default {
    id: 'widgets-datavis-panel-fullscreen-button',
    title: 'Widgets - Datavis/panel/fullscreen-button',
    tags: ['autodocs'],
    args: fullscreenButtonArgs,
    argTypes: fullscreenButtonArgTypes,
    decorators: [withPanelState(twoSeriesModel)],
    parameters: {
        docs: {
            ...sourceWithoutContext,
            page: fullscreenButtonDoc,
        },
    },
} as Meta<typeof fullscreenButtonArgs>;

export const DatavisFullscreenButtonDefault = story(
    fullscreenButtonArgs,
    ({ customCSS, showLabel }) => html`
        <vl-datavis-fullscreen-button custom-css=${customCSS} ?show-label=${showLabel}></vl-datavis-fullscreen-button>
    `,
);
DatavisFullscreenButtonDefault.storyName = 'vl-datavis-fullscreen-button - default';
