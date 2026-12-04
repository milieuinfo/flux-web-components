import { html } from 'lit';
import { registerWebComponents } from '@domg-wc/common';
import { VlDoormatComponent } from './vl-doormat.component';

registerWebComponents([VlDoormatComponent]);

describe('cypress-component - block components - vl-doormat', () => {
    it('should mount', () => {
        cy.mount(html`
            <vl-doormat href="https://www.vlaanderen.be/bouwen-wonen-en-energie">
                <span slot="title">Bouwen, wonen en energie</span>
                <span slot="text"
                    >De overheid zet zich in om betaalbaar en kwaliteitsvol wonen voor iedereen beschikbaar te maken. Ze
                    biedt sociale woningen aan, geeft premies aan wie zijn woning verbouwt en energiezuinig maakt en
                    zoekt oplossingen om de stijging van de vastgoedprijzen onder controle te houden.</span
                >
            </vl-doormat>
        `);
        cy.get('vl-doormat').shadow().find('.vl-doormat');
    });

    it('should be accessible', () => {
        cy.mount(html`
            <vl-doormat href="https://www.vlaanderen.be/bouwen-wonen-en-energie">
                <span slot="title">Bouwen, wonen en energie</span>
                <span slot="text"
                    >De overheid zet zich in om betaalbaar en kwaliteitsvol wonen voor iedereen beschikbaar te maken. Ze
                    biedt sociale woningen aan, geeft premies aan wie zijn woning verbouwt en energiezuinig maakt en
                    zoekt oplossingen om de stijging van de vastgoedprijzen onder controle te houden.</span
                >
            </vl-doormat>
        `);
        cy.injectAxe();

        cy.checkA11y('vl-doormat');
    });

    it('should set href', () => {
        cy.mount(html`
            <vl-doormat href="https://www.vlaanderen.be/bouwen-wonen-en-energie">
                <span slot="title">Bouwen, wonen en energie</span>
                <span slot="text"
                    >De overheid zet zich in om betaalbaar en kwaliteitsvol wonen voor iedereen beschikbaar te maken. Ze
                    biedt sociale woningen aan, geeft premies aan wie zijn woning verbouwt en energiezuinig maakt en
                    zoekt oplossingen om de stijging van de vastgoedprijzen onder controle te houden.</span
                >
            </vl-doormat>
        `);

        cy.get('vl-doormat').should('have.attr', 'href', 'https://www.vlaanderen.be/bouwen-wonen-en-energie');
        cy.get('vl-doormat')
            .shadow()
            .find('a')
            .should('have.attr', 'href', 'https://www.vlaanderen.be/bouwen-wonen-en-energie');
    });

    it('should only use the title as the link text', () => {
        cy.mount(html`
            <vl-doormat href="https://www.vlaanderen.be/bouwen-wonen-en-energie">
                <span slot="title">Bouwen, wonen en energie</span>
                <span slot="text">Tekst over bouwen.</span>
            </vl-doormat>
        `);

        cy.get('vl-doormat').shadow().find('h2.vl-doormat__title a slot[name="title"]').should('exist');
        cy.get('vl-doormat').shadow().find('a slot[name="text"]').should('not.exist');
        cy.get('vl-doormat').shadow().find('a').should('not.have.attr', 'aria-labelledby');
    });

    it('should name the link after the text when there is no title', () => {
        cy.mount(html`
            <vl-doormat href="https://www.vlaanderen.be/bouwen-wonen-en-energie">
                <span slot="text">Tekst over bouwen.</span>
            </vl-doormat>
        `);

        cy.get('vl-doormat').shadow().find('a').should('have.attr', 'aria-labelledby', 'text');
        cy.get('vl-doormat').shadow().find('#text slot[name="text"]').should('exist');
    });

    it('should follow the link when clicking the text', () => {
        cy.mount(html`
            <vl-doormat href="https://www.vlaanderen.be/bouwen-wonen-en-energie">
                <span slot="title">Bouwen, wonen en energie</span>
                <span slot="text">Tekst over bouwen.</span>
            </vl-doormat>
        `);

        cy.get('vl-doormat').shadow().find('a').should('exist');
        cy.get('vl-doormat').then(($doormat) => {
            const doormat = $doormat[0];
            const link = doormat.shadowRoot!.querySelector('a');
            const { left, top, width, height } = doormat.querySelector('[slot="text"]')!.getBoundingClientRect();

            expect(doormat.shadowRoot!.elementFromPoint(left + width / 2, top + height / 2)).to.equal(link);
        });
    });

    it('should follow the link when clicking the accent strip of a graphic', () => {
        cy.mount(html`
            <vl-doormat
                href="https://www.vlaanderen.be/bouwen-wonen-en-energie"
                image-src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='100'/%3E"
                graphic
            >
                <span slot="title">Bouwen, wonen en energie</span>
                <span slot="text">Tekst over bouwen.</span>
            </vl-doormat>
        `);

        cy.get('vl-doormat')
            .shadow()
            .find('.vl-doormat__graphic-wrapper')
            .invoke('outerHeight')
            .should('be.greaterThan', 10);
        cy.get('vl-doormat').then(($doormat) => {
            const shadowRoot = $doormat[0].shadowRoot!;
            const link = shadowRoot.querySelector('a');
            const { left, top } = shadowRoot.querySelector('.vl-doormat__graphic-wrapper')!.getBoundingClientRect();

            expect(shadowRoot.elementFromPoint(left + 2, top + 2)).to.equal(link);
        });
    });

    it('should show the focus outline around the whole doormat', () => {
        cy.mount(html`
            <vl-doormat href="https://www.vlaanderen.be/bouwen-wonen-en-energie">
                <span slot="title">Bouwen, wonen en energie</span>
                <span slot="text">Tekst over bouwen.</span>
            </vl-doormat>
        `);

        cy.get('vl-doormat').shadow().find('a').focus();

        cy.get('vl-doormat')
            .shadow()
            .find('a')
            .shouldHaveComputedStyle({ style: 'outline-style', value: 'none' })
            .shouldHaveComputedStyle({ pseudo: '::after', style: 'outline-style', value: 'solid' })
            .then(($link) => {
                const card = ($link[0].getRootNode() as ShadowRoot).querySelector('.vl-doormat')!;
                const ring = getComputedStyle($link[0], '::after');

                expect(parseFloat(ring.width)).to.be.closeTo(card.getBoundingClientRect().width, 0.5);
                expect(parseFloat(ring.height)).to.be.closeTo(card.getBoundingClientRect().height, 0.5);
            });
    });

    it('should set external', () => {
        cy.mount(html`
            <vl-doormat href="https://www.vlaanderen.be/bouwen-wonen-en-energie" external>
                <span slot="title">Bouwen, wonen en energie</span>
                <span slot="text"
                    >De overheid zet zich in om betaalbaar en kwaliteitsvol wonen voor iedereen beschikbaar te maken. Ze
                    biedt sociale woningen aan, geeft premies aan wie zijn woning verbouwt en energiezuinig maakt en
                    zoekt oplossingen om de stijging van de vastgoedprijzen onder controle te houden.</span
                >
            </vl-doormat>
        `);

        cy.get('vl-doormat').should('have.attr', 'external');
        cy.get('vl-doormat')
            .shadow()
            .find('a')
            .should('have.attr', 'target', '_blank')
            .and('have.attr', 'rel', 'noopener noreferrer nofollow');
        cy.get('vl-doormat').shadow().find('.vl-doormat__external-icon.vl-icon--external').should('exist');
    });

    it('should announce the new window in the link text of an external doormat', () => {
        cy.mount(html`
            <vl-doormat href="https://www.vlaanderen.be/bouwen-wonen-en-energie" external>
                <span slot="title">Bouwen, wonen en energie</span>
                <span slot="text">Tekst over bouwen.</span>
            </vl-doormat>
        `);

        cy.get('vl-doormat')
            .shadow()
            .find('a .vl-link__new-window-hint')
            .should('have.text', ' (opent in een nieuw venster)');
    });

    it('should announce the new window when there is no title', () => {
        cy.mount(html`
            <vl-doormat href="https://www.vlaanderen.be/bouwen-wonen-en-energie" external>
                <span slot="text">Tekst over bouwen.</span>
            </vl-doormat>
        `);

        cy.get('vl-doormat').shadow().find('a').should('have.attr', 'aria-labelledby', 'text new-window-hint');
        cy.get('vl-doormat').shadow().find('#new-window-hint').should('have.text', ' (opent in een nieuw venster)');
    });

    it('should set link-label', () => {
        cy.mount(html`
            <vl-doormat
                href="https://www.vlaanderen.be/bouwen-wonen-en-energie"
                link-label="Bouwen, wonen en energie - opent in nieuw venster"
                external
            >
                <span slot="title">Bouwen, wonen en energie</span>
                <span slot="text"
                    >De overheid zet zich in om betaalbaar en kwaliteitsvol wonen voor iedereen beschikbaar te maken. Ze
                    biedt sociale woningen aan, geeft premies aan wie zijn woning verbouwt en energiezuinig maakt en
                    zoekt oplossingen om de stijging van de vastgoedprijzen onder controle te houden.</span
                >
            </vl-doormat>
        `);

        cy.get('vl-doormat').should('have.attr', 'link-label', 'Bouwen, wonen en energie - opent in nieuw venster');
        cy.get('vl-doormat')
            .shadow()
            .find('a')
            .should('have.attr', 'aria-label', 'Bouwen, wonen en energie - opent in nieuw venster');
        cy.get('vl-doormat').shadow().find('.vl-link__new-window-hint').should('not.exist');
    });

    it('should set alt', () => {
        cy.mount(html`
            <vl-doormat href="https://www.vlaanderen.be/bouwen-wonen-en-energie" alt>
                <span slot="title">Bouwen, wonen en energie</span>
                <span slot="text"
                    >De overheid zet zich in om betaalbaar en kwaliteitsvol wonen voor iedereen beschikbaar te maken. Ze
                    biedt sociale woningen aan, geeft premies aan wie zijn woning verbouwt en energiezuinig maakt en
                    zoekt oplossingen om de stijging van de vastgoedprijzen onder controle te houden.</span
                >
            </vl-doormat>
        `);

        cy.get('vl-doormat').should('have.attr', 'alt');
        cy.get('vl-doormat').shadow().find('.vl-doormat').should('have.class', 'vl-doormat--alt');
    });

    it('should set image-src', () => {
        cy.mount(html`
            <vl-doormat
                href="https://www.vlaanderen.be/bouwen-wonen-en-energie"
                image-src="https://picsum.photos/100/150?image=1048"
            >
                <span slot="title">Bouwen, wonen en energie</span>
                <span slot="text"
                    >De overheid zet zich in om betaalbaar en kwaliteitsvol wonen voor iedereen beschikbaar te maken. Ze
                    biedt sociale woningen aan, geeft premies aan wie zijn woning verbouwt en energiezuinig maakt en
                    zoekt oplossingen om de stijging van de vastgoedprijzen onder controle te houden.</span
                >
            </vl-doormat>
        `);

        cy.get('vl-doormat').should('have.attr', 'image-src', 'https://picsum.photos/100/150?image=1048');
        cy.get('vl-doormat')
            .shadow()
            .find('.vl-doormat')
            .find('img.vl-doormat__image')
            .should('have.attr', 'src', 'https://picsum.photos/100/150?image=1048');
    });

    it('should set image-alt', () => {
        cy.mount(html`
            <vl-doormat
                href="https://www.vlaanderen.be/bouwen-wonen-en-energie"
                image-src="https://picsum.photos/100/150?image=1048"
                image-alt="Bouwen in Brussel"
            >
                <span slot="title">Bouwen, wonen en energie</span>
                <span slot="text"
                    >De overheid zet zich in om betaalbaar en kwaliteitsvol wonen voor iedereen beschikbaar te maken. Ze
                    biedt sociale woningen aan, geeft premies aan wie zijn woning verbouwt en energiezuinig maakt en
                    zoekt oplossingen om de stijging van de vastgoedprijzen onder controle te houden.</span
                >
            </vl-doormat>
        `);

        cy.get('vl-doormat').should('have.attr', 'image-alt', 'Bouwen in Brussel');
        cy.get('vl-doormat')
            .shadow()
            .find('.vl-doormat')
            .find('img.vl-doormat__image')
            .should('have.attr', 'alt', 'Bouwen in Brussel');
    });

    it('should set image-width', () => {
        cy.mount(html`
            <vl-doormat
                href="https://www.vlaanderen.be/bouwen-wonen-en-energie"
                image-src="https://picsum.photos/100/150?image=1048"
                image-alt="Bouwen in Brussel"
                image-width="50"
            >
                <span slot="title">Bouwen, wonen en energie</span>
                <span slot="text"
                    >De overheid zet zich in om betaalbaar en kwaliteitsvol wonen voor iedereen beschikbaar te maken. Ze
                    biedt sociale woningen aan, geeft premies aan wie zijn woning verbouwt en energiezuinig maakt en
                    zoekt oplossingen om de stijging van de vastgoedprijzen onder controle te houden.</span
                >
            </vl-doormat>
        `);

        cy.get('vl-doormat').should('have.attr', 'image-width', 50);
        cy.get('vl-doormat')
            .shadow()
            .find('.vl-doormat')
            .find('img.vl-doormat__image')
            .should('have.attr', 'width', 50);
    });

    it('should set image-height', () => {
        cy.mount(html`
            <vl-doormat
                href="https://www.vlaanderen.be/bouwen-wonen-en-energie"
                image-src="https://picsum.photos/100/150?image=1048"
                image-alt="Bouwen in Brussel"
                image-height="100"
            >
                <span slot="title">Bouwen, wonen en energie</span>
                <span slot="text"
                    >De overheid zet zich in om betaalbaar en kwaliteitsvol wonen voor iedereen beschikbaar te maken. Ze
                    biedt sociale woningen aan, geeft premies aan wie zijn woning verbouwt en energiezuinig maakt en
                    zoekt oplossingen om de stijging van de vastgoedprijzen onder controle te houden.</span
                >
            </vl-doormat>
        `);

        cy.get('vl-doormat').should('have.attr', 'image-height', 100);
        cy.get('vl-doormat')
            .shadow()
            .find('.vl-doormat')
            .find('img.vl-doormat__image')
            .should('have.attr', 'height', 100);
    });

    it('should set full-height', () => {
        cy.mount(html`
            <div class="vl-grid">
                <vl-doormat
                    full-height
                    href="https://www.vlaanderen.be/bouwen-wonen-en-energie"
                    class="vl-column vl-column--6 vl-column--align-self-stretch"
                >
                    <span slot="title">Kort</span>
                    <span slot="text">Weinig tekst.</span>
                </vl-doormat>
                <vl-doormat
                    full-height
                    href="https://www.vlaanderen.be/bouwen-wonen-en-energie"
                    class="vl-column vl-column--6 vl-column--align-self-stretch"
                >
                    <span slot="title">Bouwen, wonen en energie</span>
                    <span slot="text"
                        >De overheid zet zich in om betaalbaar en kwaliteitsvol wonen voor iedereen beschikbaar te
                        maken. Ze biedt sociale woningen aan, geeft premies aan wie zijn woning verbouwt en energiezuinig
                        maakt en zoekt oplossingen om de stijging van de vastgoedprijzen onder controle te houden.</span
                    >
                </vl-doormat>
            </div>
        `);

        cy.get('vl-doormat').eq(0).should('have.attr', 'full-height');
        cy.get('vl-doormat').eq(0).shadow().find('.vl-doormat').should('have.class', 'vl-doormat--full-height');
        cy.get('vl-doormat')
            .eq(0)
            .invoke('prop', 'offsetHeight')
            .then((height) => {
                cy.get('vl-doormat').eq(1).invoke('prop', 'offsetHeight').should('eq', height);
            });
    });

    it('should add vl-doormat--no-text class when no text slot is provided', () => {
        cy.mount(html`
            <vl-doormat href="https://www.vlaanderen.be/bouwen-wonen-en-energie">
                <span slot="title">Bouwen, wonen en energie</span>
            </vl-doormat>
        `);

        cy.get('vl-doormat').shadow().find('.vl-doormat').should('have.class', 'vl-doormat--no-text');
    });

    it('should not add vl-doormat--no-text class when text slot is provided', () => {
        cy.mount(html`
            <vl-doormat href="https://www.vlaanderen.be/bouwen-wonen-en-energie">
                <span slot="title">Bouwen, wonen en energie</span>
                <span slot="text">Tekst over bouwen.</span>
            </vl-doormat>
        `);

        cy.get('vl-doormat').shadow().find('.vl-doormat').should('not.have.class', 'vl-doormat--no-text');
    });

    it('should hide the text wrapper when no text slot is provided', () => {
        cy.mount(html`
            <vl-doormat href="https://www.vlaanderen.be/bouwen-wonen-en-energie">
                <span slot="title">Bouwen, wonen en energie</span>
            </vl-doormat>
        `);

        cy.get('vl-doormat').shadow().find('.vl-doormat__text').should('have.css', 'display', 'none');
    });

    it('should show the text wrapper when a text slot is provided', () => {
        cy.mount(html`
            <vl-doormat href="https://www.vlaanderen.be/bouwen-wonen-en-energie">
                <span slot="title">Bouwen, wonen en energie</span>
                <span slot="text">Tekst over bouwen.</span>
            </vl-doormat>
        `);

        cy.get('vl-doormat').shadow().find('.vl-doormat__text').should('not.have.css', 'display', 'none');
    });

    it('should set graphic', () => {
        cy.mount(html`
            <vl-doormat
                href="https://www.vlaanderen.be/bouwen-wonen-en-energie"
                image-src="https://picsum.photos/1600/400?image=1048"
                image-alt="Bouwen in Brussel"
                graphic
            >
                <span slot="title">Bouwen, wonen en energie</span>
                <span slot="text"
                    >De overheid zet zich in om betaalbaar en kwaliteitsvol wonen voor iedereen beschikbaar te maken. Ze
                    biedt sociale woningen aan, geeft premies aan wie zijn woning verbouwt en energiezuinig maakt en
                    zoekt oplossingen om de stijging van de vastgoedprijzen onder controle te houden.</span
                >
            </vl-doormat>
        `);

        cy.get('vl-doormat').should('have.attr', 'graphic', '');
        cy.get('vl-doormat')
            .shadow()
            .find('.vl-doormat')
            .find('div.vl-doormat__graphic-wrapper')
            .find('img.vl-doormat__graphic')
            .should('have.attr', 'src', 'https://picsum.photos/1600/400?image=1048');
    });
});
