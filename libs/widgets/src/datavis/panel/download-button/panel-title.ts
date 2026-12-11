/** De tekst in een slot van het panel (`title`, `subtitle` of `footnote`), op één regel. Gelezen op het moment zelf: tekst die
 *  verandert in een slot meldt geen `slotchange`. `flatten` volgt ook tekst die een omhullend component doorgeeft
 *  via zijn slot. */
export function readPanelText(panel: HTMLElement, slotName: 'title' | 'subtitle' | 'footnote'): string {
    const slot = panel.shadowRoot?.querySelector<HTMLSlotElement>(`slot[name="${slotName}"]`);
    const nodes = slot?.assignedNodes({ flatten: true }) ?? [];
    return nodes
        .map((node) => node.textContent ?? '')
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim();
}
