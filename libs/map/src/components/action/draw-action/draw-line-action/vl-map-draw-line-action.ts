import { webComponent } from '@domg-wc/common';
import { VlDrawAction } from '../../../../actions/draw/draw-action';
import { VlDrawLineAction } from '../../../../actions/draw/draw-line-action';
import { VlMapDrawAction } from '../vl-map-draw-action';

@webComponent('vl-map-draw-line-action')
export class VlMapDrawLineAction extends VlMapDrawAction {
    _createAction(layer?): VlDrawAction {
        const measure = this.getAttribute('measure');
        // Niet in __drawOptions: vl-map-measure-action gebruikt die ook en zou een tweede tooltip tonen.
        return new VlDrawLineAction(layer, this._callback, {
            ...this.__drawOptions,
            measure: measure !== null && { types: measure.split(/\s+/).filter(Boolean) },
        });
    }
}

declare global {
    interface HTMLElementTagNameMap {
        'vl-map-draw-line-action': VlMapDrawLineAction;
    }
}
