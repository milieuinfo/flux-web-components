import { registerWebComponents } from '@domg-wc/common';
import { VlParagraphComponent } from '@domg-wc/components/atom';
import { story } from '@resources/utils-storybook';
import type { Meta } from '@storybook/web-components-vite';
import { html } from 'lit';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import { twoSeriesModel } from '../../../stories/datavis.stories-util.data';
import { sourceWithoutContext, withPanelState } from '../../../stories/datavis.stories-util';
import { VlDatavisReadingGuideComponent } from '../vl-datavis-reading-guide.component';
import { readingGuideArgs, readingGuideArgTypes } from './vl-datavis-reading-guide.stories-arg';
import readingGuideDoc from './vl-datavis-reading-guide.stories-doc.mdx';

registerWebComponents([VlDatavisReadingGuideComponent, VlParagraphComponent]);

export default {
    id: 'widgets-datavis-panel-reading-guide',
    title: 'Widgets - Datavis/panel/reading-guide',
    tags: ['autodocs'],
    args: readingGuideArgs,
    argTypes: readingGuideArgTypes,
    decorators: [withPanelState(twoSeriesModel)],
    parameters: {
        docs: {
            ...sourceWithoutContext,
            page: readingGuideDoc,
        },
    },
} as Meta<typeof readingGuideArgs>;

export const DatavisReadingGuideDefault = story(
    readingGuideArgs,
    ({ customCSS, defaultSlot }) => html`
        <vl-datavis-reading-guide custom-css=${customCSS}>${unsafeHTML(defaultSlot)}</vl-datavis-reading-guide>
    `,
);
DatavisReadingGuideDefault.storyName = 'vl-datavis-reading-guide - default';
DatavisReadingGuideDefault.args = {
    defaultSlot:
        '<vl-paragraph>Elke lijn is een meetpunt. Hoe hoger de lijn, hoe meer stof er dat jaar in de lucht zat.</vl-paragraph>',
};
