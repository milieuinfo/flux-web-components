// url=https://www.figma.com/design/XgxaEcbNFkGbWW5FkCnEQo/FLUX-Web-Componenten?node-id=681-42
// source=libs/components/src/block/cascader/vl-cascader-item.component.ts
// component=VlCascaderItemComponent
// unmapped: last
// code-only vl-cascader-item: item, template-type
import figma from 'figma';
import { booleanProperty } from '../../../../../resources/code-connect/boolean-property';
import { escapeHtml } from '../../../../../resources/code-connect/escape-html';

const instance = figma.selectedInstance;

// De Figma-boolean `arrow` heeft geen attribuut in code: de pijl verschijnt zodra een item kinderen
// heeft (`item.children.length` of `narrowDown`, zie `defaultItemActionTemplate` in
// vl-cascader.utils.ts). Declaratief zijn kinderen geneste vl-cascader-item-elementen, dus
// `arrow=ja` wordt hier een genest item. Het label daarvan zit niet in Figma en blijft leeg.
const arrow = booleanProperty(instance, 'arrow', false);

// Bewust niet gemapt:
// - `last` (nee/ja): puur visueel (onderrand van het laatste item), geen code-equivalent.
// - `template-type` en de slot `label` hebben geen Figma-tegenhanger.

// Het label is in Figma een geneste vl-link met tekstlaag "↳ link"; in code is het het `label`-attribuut.
const labelLayer = instance.findText('↳ link', { traverseInstances: true });
const label = labelLayer && labelLayer.type === 'TEXT' ? escapeHtml(labelLayer.textContent) : '';

// De annotatie is de tekstlaag van de geneste vl-text "annotation-text", zichtbaar via de boolean `annotation`. Die
// tekstlaag wordt niet op naam gezocht: haar naam volgt in de library de voorbeeldtekst.
const hasAnnotation = booleanProperty(instance, 'annotation', false);
let annotation = '';
const annotationInstance = hasAnnotation ? instance.findInstance('annotation-text') : undefined;
if (annotationInstance && annotationInstance.type === 'INSTANCE') {
    const annotationLayer = annotationInstance.findLayers((node) => node.type === 'TEXT')[0];
    annotation = annotationLayer && annotationLayer.type === 'TEXT' ? escapeHtml(annotationLayer.textContent) : '';
}

// De slot `content` (bv. een vl-pill onder de annotatie) is in code de slot `content`. Een lege slot schrijft niets uit.
// Bestanden met een oudere library hebben de slot nog niet, en `getSlot` faalt op een ontbrekende property.
const content = 'content' in instance.properties ? instance.getSlot('content') : undefined;
const hasContent = Boolean(content && content.connectedInstances.length);

export default {
    example: figma.code`<vl-cascader-item label="${label}"${annotation ? ` annotation="${annotation}"` : ''}>${
        arrow ? '\n    <vl-cascader-item label=""></vl-cascader-item>\n' : ''
    }${hasContent ? '<div slot="content">' : ''}${content}${hasContent ? '</div>' : ''}</vl-cascader-item>`,
    id: 'vl-cascader-item',
    metadata: { nestable: true },
};
