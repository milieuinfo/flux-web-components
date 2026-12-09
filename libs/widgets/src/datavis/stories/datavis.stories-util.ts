import { registerWebComponents } from '@domg-wc/common';
import { ContextProvider } from '@lit/context';
import type { Decorator } from '@storybook/web-components-vite';
import { html } from 'lit';
import { ref } from 'lit/directives/ref.js';
import { VlChartLineComponent } from '../chart/chart-line/vl-chart-line.component';
import { panelContext, type PanelState } from '../panel/panel/vl-datavis-panel.context';
import { sourceContext } from '../vl-datavis.context';
import { TIME_RANGE_REQUEST_EVENT } from '../panel/time-range/vl-datavis-time-range.component';
import type { ChartModel } from '../models/chart.model';
import type { Period } from '../models/period.model';
import { classifyDataState } from '../utils/data-state';
import { parsePeriodEnd } from '../utils/period';

// De onderdelen van een panel lezen hun toestand uit een context. Deze decorators geven die context zonder het panel of
// de bron te tonen: zo toont de story enkel het onderdeel, zoals elke Flux-story.

registerWebComponents([VlChartLineComponent]);

const provided = new WeakSet<Element>();

/** De toestand van een panel met een grafiek van `model`. De grafiek staat buiten beeld, voor de PNG; `inert` haalt
 *  haar knoppen en links uit de tabvolgorde en de accessibility tree. */
export const withPanelState =
    (model: ChartModel): Decorator =>
    (storyFn) =>
        html`<div ${ref((element) => element && providePanel(element as HTMLElement, model))}>
            <vl-chart-line .model=${model} style=${OFFSCREEN} inert></vl-chart-line>
            ${storyFn()}
        </div>`;

const OFFSCREEN = 'position: absolute; left: -10000px; width: 800px; height: 450px';

function providePanel(element: HTMLElement, model: ChartModel): void {
    if (provided.has(element)) return;
    provided.add(element);
    const visual = element.querySelector<VlChartLineComponent>(':scope > vl-chart-line');
    const state: PanelState = {
        dataState: classifyDataState(model),
        visual,
        element,
        isFullscreen: false,
        showLastUpdated: false,
    };
    const provider = new ContextProvider(element, { context: panelContext, initialValue: state });
    document.addEventListener('fullscreenchange', () =>
        provider.setValue({ ...provider.value, isFullscreen: document.fullscreenElement === element }),
    );
}

/** "Show code" toont enkel het onderdeel, niet de context errond. */
export const sourceWithoutContext = { source: { excludeDecorators: true } };

/** De periode van een bron: de time-range toont ze, en een andere periode vragen verandert ze. Zonder `period`:
 *  de laatste 24 uur. */
export const withSourceState =
    (period?: Period): Decorator =>
    (storyFn) =>
        html`<div ${ref((element) => element && provideSource(element as HTMLElement, period))}>${storyFn()}</div>`;

function provideSource(element: HTMLElement, period?: Period): void {
    if (provided.has(element)) return;
    provided.add(element);
    const provider = new ContextProvider(element, {
        context: sourceContext,
        initialValue: {
            dataState: { status: 'loading' },
            streams: new Map(),
            period: period ?? { duration: '24h', end: parsePeriodEnd('', new Date()) },
        },
    });
    element.addEventListener(TIME_RANGE_REQUEST_EVENT, ({ detail }) =>
        provider.setValue({ ...provider.value, period: detail }),
    );
}
