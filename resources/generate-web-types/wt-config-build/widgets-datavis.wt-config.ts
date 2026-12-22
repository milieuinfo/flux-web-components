import { chartLineArgTypes } from '../../../libs/widgets/src/datavis/chart/chart-line/stories/vl-chart-line.stories-arg';
import { chartReferenceArgTypes } from '../../../libs/widgets/src/datavis/chart/chart-reference/stories/vl-chart-reference.stories-arg';
import { aboutArgTypes } from '../../../libs/widgets/src/datavis/panel/about/stories/vl-datavis-about.stories-arg';
import { downloadButtonArgTypes } from '../../../libs/widgets/src/datavis/panel/download-button/stories/vl-datavis-download-button.stories-arg';
import {
    keyFigureArgTypes,
    keyFiguresArgTypes,
} from '../../../libs/widgets/src/datavis/panel/key-figures/stories/vl-datavis-key-figures.stories-arg';
import { panelArgTypes } from '../../../libs/widgets/src/datavis/panel/panel/stories/vl-datavis-panel.stories-arg';
import { fullscreenButtonArgTypes } from '../../../libs/widgets/src/datavis/panel/fullscreen-button/stories/vl-datavis-fullscreen-button.stories-arg';
import { timeRangeArgTypes } from '../../../libs/widgets/src/datavis/panel/time-range/stories/vl-datavis-time-range.stories-arg';
import { readingGuideArgTypes } from '../../../libs/widgets/src/datavis/panel/reading-guide/stories/vl-datavis-reading-guide.stories-arg';
import { selectMeasuringPointArgTypes } from '../../../libs/widgets/src/datavis/select/measuring-point/stories/vl-datavis-select-measuring-point.stories-arg';
import { datavisArgTypes } from '../../../libs/widgets/src/datavis/stories/vl-datavis.stories-arg';
import { WTConfigArray } from '../web-types.model';
import { buildWTConfig } from './utils.wt-config';

export const buildWTConfigWidgetsDatavis: WTConfigArray = [
    buildWTConfig(
        'vl-datavis',
        datavisArgTypes,
        '../../libs/widgets/src/datavis/stories/vl-datavis.stories-doc.mdx',
        '/docs/widgets-datavis-datavis--documentatie',
    ),
    buildWTConfig(
        'vl-datavis-time-range',
        timeRangeArgTypes,
        '../../libs/widgets/src/datavis/panel/time-range/stories/vl-datavis-time-range.stories-doc.mdx',
        '/docs/widgets-datavis-panel-time-range--documentatie',
    ),
    buildWTConfig(
        'vl-datavis-select-measuring-point',
        selectMeasuringPointArgTypes,
        '../../libs/widgets/src/datavis/select/measuring-point/stories/vl-datavis-select-measuring-point.stories-doc.mdx',
        '/docs/widgets-datavis-select-measuring-point--documentatie',
    ),
    buildWTConfig(
        'vl-datavis-key-figures',
        keyFiguresArgTypes,
        '../../libs/widgets/src/datavis/panel/key-figures/stories/vl-datavis-key-figures.stories-doc.mdx',
        '/docs/widgets-datavis-panel-key-figures--documentatie',
    ),
    buildWTConfig(
        'vl-datavis-key-figure',
        keyFigureArgTypes,
        '../../libs/widgets/src/datavis/panel/key-figures/stories/vl-datavis-key-figures.stories-doc.mdx',
        '/docs/widgets-datavis-panel-key-figures--documentatie',
    ),
    buildWTConfig(
        'vl-datavis-panel',
        panelArgTypes,
        '../../libs/widgets/src/datavis/panel/panel/stories/vl-datavis-panel.stories-doc.mdx',
        '/docs/widgets-datavis-panel-panel--documentatie',
    ),
    buildWTConfig(
        'vl-datavis-download-button',
        downloadButtonArgTypes,
        '../../libs/widgets/src/datavis/panel/download-button/stories/vl-datavis-download-button.stories-doc.mdx',
        '/docs/widgets-datavis-panel-download-button--documentatie',
    ),
    buildWTConfig(
        'vl-datavis-fullscreen-button',
        fullscreenButtonArgTypes,
        '../../libs/widgets/src/datavis/panel/fullscreen-button/stories/vl-datavis-fullscreen-button.stories-doc.mdx',
        '/docs/widgets-datavis-panel-fullscreen-button--documentatie',
    ),
    buildWTConfig(
        'vl-datavis-reading-guide',
        readingGuideArgTypes,
        '../../libs/widgets/src/datavis/panel/reading-guide/stories/vl-datavis-reading-guide.stories-doc.mdx',
        '/docs/widgets-datavis-panel-reading-guide--documentatie',
    ),
    buildWTConfig(
        'vl-datavis-about',
        aboutArgTypes,
        '../../libs/widgets/src/datavis/panel/about/stories/vl-datavis-about.stories-doc.mdx',
        '/docs/widgets-datavis-panel-about--documentatie',
    ),
    buildWTConfig(
        'vl-chart-line',
        chartLineArgTypes,
        '../../libs/widgets/src/datavis/chart/chart-line/stories/vl-chart-line.stories-doc.mdx',
        '/docs/widgets-datavis-chart-chart-line--documentatie',
    ),
    buildWTConfig(
        'vl-chart-reference',
        chartReferenceArgTypes,
        '../../libs/widgets/src/datavis/chart/chart-reference/stories/vl-chart-reference.stories-doc.mdx',
        '/docs/widgets-datavis-chart-chart-reference--documentatie',
    ),
];
