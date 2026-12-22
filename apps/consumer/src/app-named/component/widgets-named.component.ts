import { registerWebComponents } from '@domg-wc/common';
import { VlTitleComponent } from '@domg-wc/components/atom';
import { VlChartLineComponent } from '@domg-wc/widgets';
import { chartLineHtml, chartLineModel } from '../../html/widgets.html.js';

registerWebComponents([VlTitleComponent, VlChartLineComponent]);

export class WidgetsNamedComponent extends HTMLElement {
    connectedCallback() {
        this.innerHTML = `
            ${chartLineHtml('named imports', '@domg-wc/widgets')}
        `;
        this.querySelector<VlChartLineComponent>('vl-chart-line').model = chartLineModel;
    }
}

customElements.define('consumer-widgets-named', WidgetsNamedComponent);
