import { registerWebComponents } from '@domg-wc/common';
import { VlFormLabelComponent } from '@domg-wc/components/form';
import { story } from '@resources/utils-storybook';
import type { Meta } from '@storybook/web-components-vite';
import { html } from 'lit';
import { VlChartLineComponent } from '../../../chart/chart-line/vl-chart-line.component';
import { measuringPointHandlers } from '../../../stories/vl-datavis.stories-msw';
import { sourceWithoutContext } from '../../../stories/datavis.stories-util';
import { VlDatavisComponent } from '../../../vl-datavis.component';
import { VlDatavisPanelComponent } from '../../../panel/panel/vl-datavis-panel.component';
import { VlDatavisTimeRangeComponent } from '../../../panel/time-range/vl-datavis-time-range.component';
import {
    VlDatavisSelectMeasuringPointComponent,
    type VlMeasuringPointChangeEventDetail,
} from '../vl-datavis-select-measuring-point.component';
import {
    selectMeasuringPointArgs,
    selectMeasuringPointArgTypes,
} from './vl-datavis-select-measuring-point.stories-arg';
import { selectMeasuringPointDefaults } from '../vl-datavis-select-measuring-point.defaults';
import selectMeasuringPointDoc from './vl-datavis-select-measuring-point.stories-doc.mdx';

registerWebComponents([
    VlFormLabelComponent,
    VlDatavisSelectMeasuringPointComponent,
    VlDatavisComponent,
    VlDatavisPanelComponent,
    VlDatavisTimeRangeComponent,
    VlChartLineComponent,
]);

export default {
    id: 'widgets-datavis-select-measuring-point',
    title: 'Widgets - Datavis/data/select-measuring-point',
    tags: ['autodocs'],
    args: selectMeasuringPointArgs,
    argTypes: selectMeasuringPointArgTypes,
    parameters: {
        docs: { ...sourceWithoutContext, page: selectMeasuringPointDoc },
        msw: { handlers: measuringPointHandlers },
    },
} as Meta<typeof selectMeasuringPointArgs>;

type Args = typeof selectMeasuringPointArgs;

// `story()` laat een arg weg die gelijk is aan de standaardwaarde van de component. De `src` van de story is dat niet.
const componentDefaults = { ...selectMeasuringPointArgs, src: selectMeasuringPointDefaults.src };

const renderSelect = ({ customCSS, src, maxResults, placeholder, searchPlaceholder, onMeasuringPointChange }: Args) =>
    html`<vl-form-label for="meetpunt" label="Meetpunt" block></vl-form-label>
        <vl-datavis-select-measuring-point
            id="meetpunt"
            custom-css=${customCSS}
            src=${src}
            max-results=${maxResults}
            placeholder=${placeholder}
            search-placeholder=${searchPlaceholder}
            @vl-datavis-measuring-point-change=${(event: CustomEvent<VlMeasuringPointChangeEventDetail>) =>
                onMeasuringPointChange(event.detail)}
        ></vl-datavis-select-measuring-point>`;

// Zoek op "meet": de mock heeft Meetpunt Beringen en een meetpunt zonder plaats.
export const DatavisSelectMeasuringPointDefault = story(componentDefaults, renderSelect);
DatavisSelectMeasuringPointDefault.storyName = 'vl-datavis-select-measuring-point - default';

/** Het gekozen meetpunt wordt de bron van `vl-datavis`: één regel in de toepassing. */
const showInDatavis = (event: CustomEvent<VlMeasuringPointChangeEventDetail>) => {
    const datavis = (event.target as HTMLElement).parentElement?.querySelector<VlDatavisComponent>('vl-datavis');
    if (datavis) datavis.src = event.detail.src;
};

export const DatavisSelectMeasuringPointWithDatavis = story(
    componentDefaults,
    ({ src }: Args) => html`
        <div>
            <vl-form-label for="meetpunt-datavis" label="Meetpunt" block></vl-form-label>
            <vl-datavis-select-measuring-point
                id="meetpunt-datavis"
                src=${src}
                @vl-datavis-measuring-point-change=${showInDatavis}
            ></vl-datavis-select-measuring-point>
            <vl-datavis period="24h" end="2025-12-01">
                <vl-datavis-panel>
                    <vl-datavis-time-range></vl-datavis-time-range>
                    <vl-chart-line></vl-chart-line>
                </vl-datavis-panel>
            </vl-datavis>
        </div>
    `,
);
DatavisSelectMeasuringPointWithDatavis.storyName = 'vl-datavis-select-measuring-point - met vl-datavis';
