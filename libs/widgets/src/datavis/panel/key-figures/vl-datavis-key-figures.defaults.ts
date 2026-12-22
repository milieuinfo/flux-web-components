/** Hoe de kerncijfers eruitzien: een compacte regel of tegels met grote
 *  KPI cijfers. */
export type KeyFiguresAppearance = 'compact' | 'tiles';

export const KEY_FIGURE_TYPES = ['maximum', 'average'] as const;
export type KeyFigureType = (typeof KEY_FIGURE_TYPES)[number];

export const keyFiguresDefaults = {
    appearance: 'compact' as KeyFiguresAppearance,
} as const;

export const keyFigureDefaults = {
    type: '' as KeyFigureType | '',
    value: NaN as number,
    label: '' as string,
} as const;
