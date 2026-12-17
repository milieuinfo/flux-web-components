// url=https://www.figma.com/design/XgxaEcbNFkGbWW5FkCnEQo/FLUX-Web-Componenten?node-id=681-92
// source=libs/components/src/block/cascader/vl-cascader.component.ts
// component=VlCascaderComponent
// code-only vl-cascader: header-text, level, loading, loading-message, templates
import figma from 'figma';
import { booleanProperty } from '../../../../../resources/code-connect/boolean-property';

const instance = figma.selectedInstance;

// Bewust niet gemapt:
// - Figma toont één vlak niveau; hiërarchie (geneste items), `level`, `loading`, `loading-message` en de slots `home`
//   en `breadcrumb-placeholder` hebben geen Figma-tegenhanger.
// - `header` toont in Figma een header zonder eigen tekstlaag of property; in code hoort daar `header-text` of het
//   `header`-slot bij. Enkel een slot-hint wordt gezet.
// `breadcrumb` (aan/uit) is in code het omgekeerde attribuut `hide-breadcrumb`. De terugval is de default van de
// library: uit.
const showBreadcrumb = booleanProperty(instance, 'breadcrumb', false);
const showHeader = booleanProperty(instance, 'header', false);

// De slot `content` bevat de vl-cascader-items en eventuele eigen inhoud (alerts, titels); elk levert zijn eigen snippet.
// Bestanden met een oudere library hebben de slot nog niet, en `getSlot` faalt op een ontbrekende property.
const content = 'content' in instance.properties ? instance.getSlot('content') : '';

export default {
    example: figma.code`<vl-cascader${showBreadcrumb ? '' : ' hide-breadcrumb'}>${
        showHeader ? '<span slot="header"></span>' : ''
    }${content}</vl-cascader>`,
    id: 'vl-cascader',
    metadata: { nestable: true },
};
