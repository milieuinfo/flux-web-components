import { webComponent } from '@domg-wc/common';
import { VlCookie } from './vl-cookie.component';

@webComponent('vl-matomo-cookie')
export class VlMatomoCookie extends VlCookie {
    constructor() {
        super({
            title: 'Statistieken met Matomo',
            name: ['_pk_id', '_pk_ses', '_pk_ref'],
            purpose:
                "Met Matomo meten we hoe de website gebruikt wordt, om ze te verbeteren. Matomo plaatst deze cookies enkel als je kiest voor uitgebreide statistieken: _pk_id herkent je browser bij een volgend bezoek, _pk_ses houdt de pagina's van 1 bezoek samen en _pk_ref onthoudt via welke website je binnenkwam. Bij anonieme statistieken of zonder statistieken plaatst Matomo geen cookies.",
            domain: window.location.hostname,
            processor: 'Departement Omgeving',
            validity: '_pk_id: 13 maanden, _pk_ses: 30 minuten, _pk_ref: 6 maanden',
        });
    }
}

declare global {
    interface HTMLElementTagNameMap {
        'vl-matomo-cookie': VlMatomoCookie;
    }
}
