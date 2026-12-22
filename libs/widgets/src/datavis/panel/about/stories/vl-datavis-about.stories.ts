import { registerWebComponents } from '@domg-wc/common';
import { VlParagraphComponent } from '@domg-wc/components/atom';
import { story } from '@resources/utils-storybook';
import type { Meta } from '@storybook/web-components-vite';
import { html } from 'lit';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import { catalogueSourceModel, unitInfoModel } from '../../../stories/datavis.stories-util.data';
import { sourceWithoutContext, withPanelState } from '../../../stories/datavis.stories-util';
import { VlDatavisAboutComponent } from '../vl-datavis-about.component';
import { aboutArgs, aboutArgTypes } from './vl-datavis-about.stories-arg';
import aboutDoc from './vl-datavis-about.stories-doc.mdx';

registerWebComponents([VlDatavisAboutComponent, VlParagraphComponent]);

export default {
    id: 'widgets-datavis-panel-about',
    title: 'Widgets - Datavis/panel/about',
    tags: ['autodocs'],
    args: aboutArgs,
    argTypes: aboutArgTypes,
    parameters: {
        docs: {
            ...sourceWithoutContext,
            page: aboutDoc,
        },
    },
} as Meta<typeof aboutArgs>;

export const DatavisAboutDefault = story(
    aboutArgs,
    ({ customCSS, defaultSlot }) => html`
        <vl-datavis-about custom-css=${customCSS}>${unsafeHTML(defaultSlot)}</vl-datavis-about>
    `,
);
DatavisAboutDefault.storyName = 'vl-datavis-about - default';
DatavisAboutDefault.decorators = [withPanelState(unitInfoModel)];
DatavisAboutDefault.args = {
    defaultSlot:
        '<vl-paragraph>De meetpunten staan langs drukke wegen; ze tonen dus de hoogste concentraties in de stad.</vl-paragraph>',
};

// Twee bronnen uit de metadatacatalogus: per bron de link, de sleutel en de licentie.
export const DatavisAboutCatalogue = story(
    aboutArgs,
    ({ customCSS }) => html`<vl-datavis-about custom-css=${customCSS}></vl-datavis-about>`,
);
DatavisAboutCatalogue.storyName = 'vl-datavis-about - twee bronnen';
DatavisAboutCatalogue.decorators = [withPanelState(catalogueSourceModel)];
