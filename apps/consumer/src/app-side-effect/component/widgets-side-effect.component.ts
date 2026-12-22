import '@domg-wc/components/atom/title';
import '@domg-wc/widgets/datavis/chart/chart-line';
import type { VlChartLineComponent } from '@domg-wc/widgets';
import { chartLineHtml, chartLineModel } from '../../html/widgets.html.js';

export class WidgetsSideEffectComponent extends HTMLElement {
    connectedCallback() {
        this.innerHTML = `
            ${chartLineHtml('side effect imports', '@domg-wc/widgets/datavis/chart')}
        `;
        this.querySelector<VlChartLineComponent>('vl-chart-line').model = chartLineModel;
    }
}

customElements.define('consumer-widgets-side-effect', WidgetsSideEffectComponent);
