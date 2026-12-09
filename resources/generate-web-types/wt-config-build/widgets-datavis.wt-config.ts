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
];
