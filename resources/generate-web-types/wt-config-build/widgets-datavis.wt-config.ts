import { chartLineArgTypes } from '../../../libs/widgets/src/datavis/chart/chart-line/stories/vl-chart-line.stories-arg';
import { chartReferenceArgTypes } from '../../../libs/widgets/src/datavis/chart/chart-reference/stories/vl-chart-reference.stories-arg';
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
