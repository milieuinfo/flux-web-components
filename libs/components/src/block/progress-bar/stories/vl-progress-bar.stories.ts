import { registerWebComponents } from '@domg-wc/common';
import { story } from '@resources/utils-storybook';
import { Meta } from '@storybook/web-components-vite';
import { html } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { VlProgressBarComponent } from '../vl-progress-bar.component';
import { progressBarArgTypes, progressBarDefaultArgs } from './vl-progress-bar.stories-arg';
import progressBarDoc from './vl-progress-bar.stories-doc.mdx';

registerWebComponents([VlProgressBarComponent]);

export default {
    id: 'components-block-progress-bar',
    title: 'Components - Block/progress-bar',
    tags: ['autodocs'],
    args: progressBarDefaultArgs,
    argTypes: progressBarArgTypes,
    parameters: {
        docs: {
            page: progressBarDoc,
        },
    },
} as Meta<typeof progressBarDefaultArgs>;

const Template = story(
    progressBarDefaultArgs,
    ({ value, indeterminate, label, labelledby, statusText, error, success }) => html`
        <vl-progress-bar
            value="${value}"
            label=${ifDefined(label)}
            labelledby=${ifDefined(labelledby)}
            status-text=${ifDefined(statusText)}
            ?indeterminate=${indeterminate}
            ?error=${error}
            ?success=${success}
        ></vl-progress-bar>
    `
);

export const ProgressBarDefault = Template.bind({});
ProgressBarDefault.storyName = 'vl-progress-bar - default';
ProgressBarDefault.args = {
    label: 'Voortgang',
    value: 50,
};

export const ProgressBarIndeterminate = Template.bind({});
ProgressBarIndeterminate.storyName = 'vl-progress-bar - indeterminate';
ProgressBarIndeterminate.args = {
    indeterminate: true,
};

export const ProgressBarError = Template.bind({});
ProgressBarError.storyName = 'vl-progress-bar - error';
ProgressBarError.args = {
    error: true,
    value: 75,
};

export const ProgressBarSuccess = Template.bind({});
ProgressBarSuccess.storyName = 'vl-progress-bar - success';
ProgressBarSuccess.args = {
    success: true,
    value: 100,
};
