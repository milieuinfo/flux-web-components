/** Hoe de kerncijfers eruitzien: een compacte regel of tegels met grote cijfers. */
export type KeyFiguresAppearance = 'compact' | 'tiles';

export const keyFiguresDefaults = {
    appearance: 'compact' as KeyFiguresAppearance,
    yearAverage: NaN as number,
    yearAverageLabel: 'Jaargemiddelde' as string,
    hideMaximum: false as boolean,
    hideAverage: false as boolean,
} as const;
