import { html } from 'lit';
import { registerWebComponents } from '@domg-wc/common';
import { VlMatomoCookie } from './vl-matomo-cookie.component';

registerWebComponents([VlMatomoCookie]);

const mountDefault = () => cy.mount(html` <vl-matomo-cookie></vl-matomo-cookie> `);

const propertyData = () => cy.get('vl-matomo-cookie').shadow().find('vl-properties').shadow().find('dd');

describe('cypress-component - compliance components - cookie-statement vl-matomo-cookie - default', () => {
    beforeEach(() => {
        mountDefault();
    });

    it('should mount', () => {
        cy.get('vl-matomo-cookie').shadow();
    });

    it('should be accessible', () => {
        cy.get('vl-matomo-cookie');

        cy.injectAxe();
        cy.checkA11y('vl-matomo-cookie');
    });
});

describe('cypress-component - compliance components - cookie-statement vl-matomo-cookie - props', () => {
    beforeEach(() => {
        mountDefault();
    });

    it('should render the correct <title>', () => {
        cy.get('vl-matomo-cookie').shadow().find('vl-title').should('contain.text', 'Statistieken met Matomo');
    });

    it('should render the correct <names>', () => {
        ['_pk_id', '_pk_ses', '_pk_ref'].forEach((name) => {
            propertyData().contains(name);
        });
    });

    it('should render the correct <purpose>', () => {
        propertyData().contains('Matomo plaatst deze cookies enkel als je kiest voor uitgebreide statistieken');
        propertyData().contains('Bij anonieme statistieken of zonder statistieken plaatst Matomo geen cookies.');
    });

    it('should render the correct <domain>', () => {
        propertyData().contains(window.location.hostname);
    });

    it('should render the correct <processor>', () => {
        propertyData().contains('Departement Omgeving');
    });

    it('should render the correct <validity>', () => {
        propertyData().contains('_pk_id: 13 maanden, _pk_ses: 30 minuten, _pk_ref: 6 maanden');
    });
});
