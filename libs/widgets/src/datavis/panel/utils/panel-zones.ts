/** De vaste opbouw van `vl-datavis-panel`, van boven naar onder:
 * onderschrift met controls, filters, kerncijfers, visual, uitleggen. */
export type PanelZone = 'controls' | 'filters' | 'key-figures' | 'explanations';

export function joinPanelZone(part: HTMLElement, zone: PanelZone): void {
    if (part.hasAttribute('slot') || part.parentElement?.localName !== 'vl-datavis-panel') return;
    part.slot = zone;
}
