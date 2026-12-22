import { createContext } from '@lit/context';
import type { DataState } from '../../models/chart.model';

/** Wat het panel van zijn grafiek nodig heeft. Elke grafiek (vl-chart) voldoet hieraan; zo hangt het panel niet af
 *  van een grafiektype. */
export interface PanelVisual extends HTMLElement {
    /** `notes`: regels onder de bron, bv. "Laatst bijgewerkt" en de voetnoot. */
    buildPng(title?: string, subtitle?: string, notes?: string[]): Promise<Blob | null>;
}

export type PanelState = {
    dataState: DataState;
    visual: PanelVisual | null;
    /** Het panel zelf: om het schermvullend te maken en zijn titel te lezen. */
    element: HTMLElement;
    isFullscreen: boolean;
    /** Of het panel onder de grafiek zegt wanneer de bron het laatst gemeten heeft; dan staat het ook op de PNG. */
    showLastUpdated: boolean;
};

export const panelContext = createContext<PanelState>(Symbol('vl-datavis-panel'));
