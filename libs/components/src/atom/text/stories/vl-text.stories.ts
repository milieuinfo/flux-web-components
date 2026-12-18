import { story } from '@resources/utils-storybook';
import { registerWebComponents } from '@domg-wc/common';
import { Meta } from '@storybook/web-components-vite';
import { html } from 'lit';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import { VlTextComponent } from '../vl-text.component';
import { textArgs, textArgTypes } from './vl-text.stories-arg';
import textDoc from './vl-text.stories-doc.mdx';

registerWebComponents([VlTextComponent]);

export default {
    id: 'components-atom-text',
    title: 'Components - Atom/text',
    tags: ['autodocs'],
    args: textArgs,
    argTypes: textArgTypes,
    parameters: {
        docs: {
            page: textDoc,
        },
    },
} as Meta<typeof textArgs>;

const TextTemplate = story(
    textArgs,
    ({ bold, success, warning, error, italic, underline, annotation, small, maxLines, defaultSlot }) => html`
        <vl-text
            ?bold=${bold}
            ?success=${success}
            ?warning=${warning}
            ?error=${error}
            ?italic=${italic}
            ?underline=${underline}
            ?annotation=${annotation}
            ?small=${small}
            max-lines=${maxLines}
        >
            ${unsafeHTML(defaultSlot)}
        </vl-text>
    `
);

export const TextDefault = TextTemplate.bind({});
TextDefault.storyName = 'vl-text - default';
TextDefault.args = {
    defaultSlot: 'tekst - default',
};

export const TextBold = TextTemplate.bind({});
TextBold.storyName = 'vl-text - bold';
TextBold.args = {
    defaultSlot: 'text - bold',
    bold: true,
};

export const TextItalic = TextTemplate.bind({});
TextItalic.storyName = 'vl-text - italic';
TextItalic.args = {
    defaultSlot: 'text - italic',
    italic: true,
};

export const TextUnderline = TextTemplate.bind({});
TextUnderline.storyName = 'vl-text - underline';
TextUnderline.args = {
    defaultSlot: 'text - underline',
    underline: true,
};

export const TextSuccess = TextTemplate.bind({});
TextSuccess.storyName = 'vl-text - success';
TextSuccess.args = {
    defaultSlot: 'text - success',
    success: true,
};

export const TextWarning = TextTemplate.bind({});
TextWarning.storyName = 'vl-text - warning';
TextWarning.args = {
    defaultSlot: 'text - warning',
    warning: true,
};

export const TextError = TextTemplate.bind({});
TextError.storyName = 'vl-text - error';
TextError.args = {
    defaultSlot: 'text - error',
    error: true,
};

export const TextAnnotation = TextTemplate.bind({});
TextAnnotation.storyName = 'vl-text - annotation';
TextAnnotation.args = {
    defaultSlot: 'text - annotation',
    annotation: true,
};

export const TextSmall = TextTemplate.bind({});
TextSmall.storyName = 'vl-text - small';
TextSmall.args = {
    defaultSlot: 'text - small',
    small: true,
};

export const TextMaxLines = TextTemplate.bind({});
TextMaxLines.storyName = 'vl-text - max-lines';
TextMaxLines.args = {
    defaultSlot:
        'De omgevingsvergunning is een vergunning voor projecten met stedenbouwkundige handelingen, ' +
        'verkavelingen, de exploitatie van ingedeelde inrichtingen of activiteiten, of kleinhandelsactiviteiten. ' +
        'Je vraagt ze aan via het omgevingsloket. De gemeente, de provincie of de Vlaamse overheid beslist over je ' +
        'aanvraag, afhankelijk van het soort project. Tijdens het openbaar onderzoek kan iedereen het dossier ' +
        'inkijken en een bezwaar indienen. Na de beslissing kan je nog in beroep gaan bij de deputatie of de ' +
        'Vlaamse Regering. Hoe lang de procedure duurt, hangt af van de procedure die van toepassing is.',
    maxLines: 2,
};
