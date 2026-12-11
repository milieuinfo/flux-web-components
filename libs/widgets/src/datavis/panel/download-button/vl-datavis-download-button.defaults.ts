export type DownloadFormat = 'png' | 'csv';

export const downloadButtonDefaults = {
    format: 'png' as DownloadFormat,
    showLabel: false as boolean,
} as const;
