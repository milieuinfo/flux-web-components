import { registerWebComponents } from '@domg-wc/common';
import { story } from '@resources/utils-storybook';
import type { Meta } from '@storybook/web-components-vite';
import { html } from 'lit';
import type { VlTimeRangeRequestEventDetail } from '../../../events/time-range-request';
import { sourceWithoutContext, withSourceState } from '../../../stories/datavis.stories-util';
import { VlDatavisTimeRangeComponent } from '../vl-datavis-time-range.component';
import { timeRangeArgs, timeRangeArgTypes } from './vl-datavis-time-range.stories-arg';
import timeRangeDoc from './vl-datavis-time-range.stories-doc.mdx';

registerWebComponents([VlDatavisTimeRangeComponent]);

export default {
    id: 'widgets-datavis-panel-time-range',
    title: 'Widgets - Datavis/panel/time-range',
    tags: ['autodocs'],
    args: timeRangeArgs,
    argTypes: timeRangeArgTypes,
    decorators: [withSourceState()],
    parameters: {
        docs: {
            ...sourceWithoutContext,
            page: timeRangeDoc,
        },
    },
} as Meta<typeof timeRangeArgs>;

export const DatavisTimeRangeDefault = story(
    timeRangeArgs,
    ({ customCSS, durations, onTimeRangeRequest }) => html`
        <vl-datavis-time-range
            custom-css=${customCSS}
            durations=${durations}
            @vl-datavis-time-range-request=${(event: CustomEvent<VlTimeRangeRequestEventDetail>) =>
                onTimeRangeRequest(event.detail)}
        ></vl-datavis-time-range>
    `,
);
DatavisTimeRangeDefault.storyName = 'vl-datavis-time-range - default';
