/** De kop, de ondertitel of de voetnoot van het panel, op één regel, voor de PNG en de bestandsnaam. */
export function readPanelText(panel: HTMLElement, part: 'heading' | 'subheading' | 'footnote'): string {
    const root = panel.shadowRoot;
    const nodes =
        part === 'footnote'
            ? (root?.querySelector<HTMLSlotElement>('slot[name="footnote"]')?.assignedNodes({ flatten: true }) ?? [])
            : [root?.querySelector(part === 'heading' ? '.data-title' : '.source-subtitle')].filter(
                  (node): node is Element => !!node,
              );
    return nodes
        .map((node) => node.textContent ?? '')
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim();
}
