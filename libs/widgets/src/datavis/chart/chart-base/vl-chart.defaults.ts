/** De witruimte rond de inner chart uitgedrukt in pixels. */
export type ChartMargin = { top: number; right: number; bottom: number; left: number };

export const chartDefaults = {
    margin: { top: 12, right: 16, bottom: 40, left: 56 } as ChartMargin,
    positionTickLabelStandoff: 8, // afstand tussen de positie/x-as en labels
    valueTickLabelStandoff: 8, // afstand tussen getallen y-as en de grafiek.
    separators: ',.',
    positionTitleStandoff: 8, // afstand tussen ticklabels en titel van de x-as
    tickLength: 4,
    palette: 'categorical' as string,
    zeroLineWidth: 1.5,
};
