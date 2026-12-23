# [2.25.0](https://github.com/milieuinfo/flux-web-components/compare/v2.24.0...v2.25.0) (2026-12-23)

### Bug Fixes

* FLUX-968 - vl-cascader, vl-cascader-item - Code Connect leest de content-slots ([b564953](https://github.com/milieuinfo/flux-web-components/commit/b564953427506e6593cf5b5d08c33032b3ec6c00))

### Features

* TSSS-804 - datavis - vl-datavis met SensorThings-bron, lijngrafiek, panel, kerncijfers en meetpuntkeuze ([1c08ab8](https://github.com/milieuinfo/flux-web-components/commit/1c08ab812b5d6d9919f686e2f7829c379b290085))
* TSSS-804 - widgets - nieuwe library @domg-wc/widgets met datavis in build, CI, web-types en Storybook ([45e13c6](https://github.com/milieuinfo/flux-web-components/commit/45e13c69d1fd7548187db7379fe06f63d3720b8f))

# [2.24.0](https://github.com/milieuinfo/flux-web-components/compare/v2.23.0...v2.24.0) (2026-12-17)

### Bug Fixes

* FLUX-221 - vl-doormat - externe link meldt nieuw venster ([9e4f52d](https://github.com/milieuinfo/flux-web-components/commit/9e4f52d3e5199e374f50613274e2a00b880e0d5c))
* FLUX-221 - vl-doormat - link enkel op titel, kaart blijft klikbaar ([267a1bb](https://github.com/milieuinfo/flux-web-components/commit/267a1bb84232a8d78068fbc105748e820e1b9fdb))
* FLUX-731 - vl-info-tile - WCAG verbeteringen - footer geen landmark meer, richtlijnen status, icoon en clickable ([4359174](https://github.com/milieuinfo/flux-web-components/commit/4359174971454f9b2e5475cff5649bed0ab7cca4))
* FLUX-731 - vl-info-tile-next - WCAG verbeteringen - richtlijnen status, icoon en clickable, unieke menu-id's ([9c1baf5](https://github.com/milieuinfo/flux-web-components/commit/9c1baf58db360bca1706ce6656dfcf15834af33f))
* FLUX-734 - vl-infotext - WCAG verbeteringen - melding nieuw venster bij externe link en label in name ([c6050e1](https://github.com/milieuinfo/flux-web-components/commit/c6050e1eb65f814ab6dc8514d9aa35a11c00c286))
* FLUX-737 - vl-side-navigation-next - WCAG verbeteringen - sectietitel in de naam van de uitklapknoppen, consistente uitklapknoppen en focus naar de heading na een link ([e797eb0](https://github.com/milieuinfo/flux-web-components/commit/e797eb04fa91d37bf9b53b181c73bfa9f07398b0))
* FLUX-739 - vl-tabs-next - WCAG verbeteringen - mobiele horizontale navigatie als disclosure met de echte links ([e20c2be](https://github.com/milieuinfo/flux-web-components/commit/e20c2be889402fcd5600673c18d412d37f4acff6))
* FLUX-741 - vl-pill - WCAG verbeteringen - naam verwijderknop en richtlijnen voor disabled en kleuren ([0eafcd9](https://github.com/milieuinfo/flux-web-components/commit/0eafcd91a5bca0cee6c15ddf5a7ed1889ced41de))
* FLUX-758 - vl-fieldset - WCAG verbeteringen - autocomplete in de voorbeelden ([f62a1ea](https://github.com/milieuinfo/flux-web-components/commit/f62a1eaba2426890b47763ce3e138dcc46a3a10b))
* FLUX-827 - vl-datepicker - geen TypeError meer na verwijderen uit de DOM ([19c52ba](https://github.com/milieuinfo/flux-web-components/commit/19c52bac08a7e53b2a84be3abbdc4a180f8112cb))
* FLUX-832 - vl-pill, vl-link - klikgedrag gecorrigeerd ([e47b3c2](https://github.com/milieuinfo/flux-web-components/commit/e47b3c2cd54fdbca4fcca6d0d6e4738896ab6ec4))
* FLUX-833 - vl-alert - vl-alert-closed event bubbelt tot bij parents, ook over shadow roots heen ([6c40b62](https://github.com/milieuinfo/flux-web-components/commit/6c40b628c8d41d9de849193bfeb9f2d64d85b70f))
* FLUX-886 - vl-tooltip, vl-popover - WCAG verbeteringen - sluiten met Escape, blijven staan bij focus, beschrijving op de knop in de trigger en klik na hover ([a8b7bda](https://github.com/milieuinfo/flux-web-components/commit/a8b7bda2c3f96b5a93ea5a3355b6b3a038d95126))
* FLUX-887 - vl-progress-bar - WCAG verbeteringen - toegankelijke naam en statustekst ([bacacde](https://github.com/milieuinfo/flux-web-components/commit/bacacde9dda6f85c65751925b93192024014a34a))
* FLUX-888 - vl-autocomplete - toetsenbord en meldingen blijven werken na een verplaatsing in de DOM ([a61e4c6](https://github.com/milieuinfo/flux-web-components/commit/a61e4c6bab877df1cf5fa0e2a0ef18795e4b346f))
* FLUX-888 - vl-autocomplete - WCAG verbeteringen - wis-knop bereikbaar met toetsenbord en statusmelding met vertraging ([bc60c79](https://github.com/milieuinfo/flux-web-components/commit/bc60c791d08bc31c24e8ac689cddf7cc5d087c5f))
* FLUX-892 - vl-map - meet-tooltip opgeruimd bij afbreken en binnen de kaart gehouden ([4e58315](https://github.com/milieuinfo/flux-web-components/commit/4e5831573658ca8702a6029c496728fa54a99ad7))
* FLUX-905 - vl-select-rich - disabled multiple: padding rechts van de pill hersteld ([381f1b5](https://github.com/milieuinfo/flux-web-components/commit/381f1b51296098624e8cbb0a51c420da3c278f5a))
* FLUX-906 - vl-pill - checkable pill aan te vinken met een gewone klik op de pill ([e6b1bc4](https://github.com/milieuinfo/flux-web-components/commit/e6b1bc4443e9e81288728264ccff4ae3a9e81d5f))
* FLUX-907 - vl-select-rich - geselecteerde disabled optie niet meer te verwijderen ([16edb8a](https://github.com/milieuinfo/flux-web-components/commit/16edb8a2b12f3ef46647f4b9c507605783014622))
* FLUX-917 - enter verstuurt het formulier niet bij geblokkeerde submitknoppen ([e8d17a0](https://github.com/milieuinfo/flux-web-components/commit/e8d17a0252c0ae3a31b699b7321b7effffa78f2b))
* FLUX-920 - vlProza - bericht blijft staan na een re-render van de host ([45059ee](https://github.com/milieuinfo/flux-web-components/commit/45059ee99314aa710553d401e4b239f8f160db3e))
* FLUX-922 - vl-footer-next, vl-header-next - geen dubbele contentinfo-landmarks meer bij hergebruik ([338b989](https://github.com/milieuinfo/flux-web-components/commit/338b989281a0841dc7a1de8fee83b2cfee28accc))
* FLUX-926 - vl-button - ghost en tertiary button verspringen niet meer bij hover ([a4f6c56](https://github.com/milieuinfo/flux-web-components/commit/a4f6c56c2b6db847e9d3e51ff5b3a0c851d21722))
* FLUX-934 - vl-nav-sub - links springen in ten opzichte van het label ([e68cce3](https://github.com/milieuinfo/flux-web-components/commit/e68cce3c0dbf181d63adf797d586cd83b266ccae))
* FLUX-944 - vl-step, vl-side-navigation-next - heading-id attribuut en kop buiten de knop bij toggleable ([64ffc85](https://github.com/milieuinfo/flux-web-components/commit/64ffc8553309c084cd6b97b60b0e5987169d3359))
* FLUX-944 - vl-steps - dubbele side navigation-story verwijderd ([c9f69c7](https://github.com/milieuinfo/flux-web-components/commit/c9f69c762a5f3d6799522af7bc3fa03577a87b15))
* FLUX-944 - vl-steps - story en documentatie van de interactieve duration steps ([7b8e189](https://github.com/milieuinfo/flux-web-components/commit/7b8e1896d39a4a4849c7bfd161735f5a099e99d7))
* FLUX-950 - vl-datepicker - eerste getypte cijfer wordt geen datum of tijd meer ([6c8052a](https://github.com/milieuinfo/flux-web-components/commit/6c8052ae11d848f255345830de3a89efe0ae65c3))
* FLUX-952 - vl-fieldset - inhoud krijgt de lettergrootte van de tekst rond de fieldset ([6378cee](https://github.com/milieuinfo/flux-web-components/commit/6378ceeee42289d973fe8cb51ec82d6d7b39408e))
* FLUX-959 - vl-popover, vl-tooltip - juiste positie met strategy fixed en betrouwbaar referentie-element in een shadow root ([9090d3d](https://github.com/milieuinfo/flux-web-components/commit/9090d3d6e913cbffd0965053c7a9fa6e48454cf6))
* FLUX-961 - vl-header-next, vl-footer-next - geregistreerd in de fat-lib ([d86a772](https://github.com/milieuinfo/flux-web-components/commit/d86a772e33b738e8817fcdbc947325daaf76a084))
* FLUX-967 - Storybook docs - Markdown-tabellen renderen als tabel ([7a9de02](https://github.com/milieuinfo/flux-web-components/commit/7a9de02e99924c03e567674e60b9befdf2788255))

### Features

* FLUX-786 - vl-cookie-consent - Matomo link tracking in de shadow DOM van web-componenten ([61f3762](https://github.com/milieuinfo/flux-web-components/commit/61f3762344abf5c6f7c1bb4de1e6f5647b6c30e7))
* FLUX-892 - vl-map-draw-line-action - measure-attribuut toont lengte tijdens tekenen ([0172f8b](https://github.com/milieuinfo/flux-web-components/commit/0172f8b986f11ac47acee2856e6e92de265222fb))
* FLUX-896 - vl-map - Lambert 72 naar Lambert 2008 nauwkeuriger omzetten met NTv2-grid ([4933a6c](https://github.com/milieuinfo/flux-web-components/commit/4933a6cf221384f4e303af7607b453a1a50a4014))
* FLUX-938 - vl-modal-next - open() wordt show(), open als property ([2a79340](https://github.com/milieuinfo/flux-web-components/commit/2a793403f0848a17b90cef82935d08ac0685c76f))
* FLUX-948 - vl-cookie-consent - keuze voor statistieken in 3 niveaus, Matomo volgt die keuze ([7fcc10d](https://github.com/milieuinfo/flux-web-components/commit/7fcc10d5400f126074dffa8a2e41c0307969edb2))
* FLUX-948 - vl-cookie-statement - vl-matomo-cookie voor de cookies van Matomo ([5813d7c](https://github.com/milieuinfo/flux-web-components/commit/5813d7ce78ed670dbc6fa49e8304999abae218ce))
* FLUX-953 - vl-popover-action - error attribuut voor een destructieve actie ([fe0875f](https://github.com/milieuinfo/flux-web-components/commit/fe0875ff6b2bdfece345c5200ae347b3371c7825))
* FLUX-959 - vl-dashboard, vl-nav-link, vl-nav-sub - tooltip en standaardicoon in een ingeklapte dashboard-navigatie ([97fac23](https://github.com/milieuinfo/flux-web-components/commit/97fac2342b3735671e69b0c11a50c2543c9d9a2b))
* FLUX-960 - FluxFetch - fetch-utility met foutafhandeling per request en globaal ([85cd6ce](https://github.com/milieuinfo/flux-web-components/commit/85cd6cefd83303f40b758a072cfdacc380457ed7))

### Documentation

* FLUX-575 - richtlijnen voor Matomo tracking ([dea2f25](https://github.com/milieuinfo/flux-web-components/commit/dea2f25cb9825d734083db271e69b157d1bcbeb0))
* FLUX-767 - vl-form-label - voorbeeld als placeholder of annotation onder het veld ([ff5710a](https://github.com/milieuinfo/flux-web-components/commit/ff5710a18eeae7e899120e4b3487ff47450a0df8))
* FLUX-883 - storybook - dode links, verouderde melding en voorbeelden in de documentatie rechtgezet ([dd60395](https://github.com/milieuinfo/flux-web-components/commit/dd603959559ea15d1c4ac8a85dba2094503bbd7f))
* FLUX-961 - fat-lib - CDN-pad en bestandsgroottes gecorrigeerd ([c9e7517](https://github.com/milieuinfo/flux-web-components/commit/c9e751724e8f3c031149676236613641dec51f99))

# [2.23.0](https://github.com/milieuinfo/flux-web-components/compare/v2.22.0...v2.23.0) (2026-11-25)

### Bug Fixes

* FLUX-267 - vl-proza-message - zichtbare focus op blauwe achtergrond en Nederlandse knoplabels ([9e35993](https://github.com/milieuinfo/flux-web-components/commit/9e359933935264227111c4457593b6ccc1fd947e))
* FLUX-283 - vl-spotlight - alt-tekst afbeelding gedocumenteerd en bewaakt ([583fe69](https://github.com/milieuinfo/flux-web-components/commit/583fe691b6962c485623d6f5aeaa8d7c80c77905))
* FLUX-283 - vl-spotlight - link enkel op titel, kaart blijft klikbaar ([76a4ba8](https://github.com/milieuinfo/flux-web-components/commit/76a4ba8e3c9ca1a7487856908439ac4756e1e576))
* FLUX-732 - vl-breadcrumb - WCAG verbeteringen - submenu getest als disclosure en toetsenbord gedocumenteerd ([a94910b](https://github.com/milieuinfo/flux-web-components/commit/a94910b15351b8f8a92e3b938be09ff9d26fe1d1))
* FLUX-735 - vl-modal, vl-modal-next, vl-cookie-consent - WCAG verbeteringen - initiële focus op de inhoud en medium/large passend op mobiel ([9583e1a](https://github.com/milieuinfo/flux-web-components/commit/9583e1a378086433b9cc55894bfb2e9cae1a2e8d))
* FLUX-744 - vl-popover - WCAG verbeteringen - focus terug naar de trigger en geen menu-semantiek meer ([3208c09](https://github.com/milieuinfo/flux-web-components/commit/3208c09ca8a0c0b11bbac692877414285165157d))
* FLUX-749 - vl-rich-data-table, vl-table - WCAG verbeteringen - sortering, focus, tab-stop en data als Array ([847a6c3](https://github.com/milieuinfo/flux-web-components/commit/847a6c386a0d8384896be6b66c0b624cb11e2a1a))
* FLUX-750 - vl-rich-data, vl-search-filter - WCAG verbeteringen - mobiele filter als modale dialoog met sluitknop ([243acc6](https://github.com/milieuinfo/flux-web-components/commit/243acc62273bd970d80749cabd68deeebb695b32))
* FLUX-768 - vl-toaster - WCAG verbeteringen - prefers-reduced-motion gerespecteerd en contrast met links getest ([85cdf66](https://github.com/milieuinfo/flux-web-components/commit/85cdf6622a07e539aee2c9744bff39cbc38e945b))
* FLUX-849 - vl-form-label - WCAG verbeteringen: tekst uit de default slot als label doorgegeven aan de form control ([084204d](https://github.com/milieuinfo/flux-web-components/commit/084204d6c3618e725626b5a8df489faf8d57c8a7))
* FLUX-853 - vl-textarea-rich - editor niet bewerkbaar tijdens de initialisatie ([0320966](https://github.com/milieuinfo/flux-web-components/commit/0320966eb47bad72d8b93a26f54d06bce95c9000))
* FLUX-857 - vl-toaster - toast zichtbaar boven een open modal ([462f048](https://github.com/milieuinfo/flux-web-components/commit/462f048facbedc7cd1bcc6278957b6bc5c9fc1de))
* FLUX-863 - vl-title, vl-breadcrumb, vl-checkbox, vl-modal, vl-modal-next - lange woorden lopen niet meer buiten hun container ([24c3dd5](https://github.com/milieuinfo/flux-web-components/commit/24c3dd57c112eb92f76a98ca4bde377d64a18653))
* FLUX-864 - vl-select-rich - WCAG verbeteringen: gekozen waarden toegankelijk bij disabled ([3bace9d](https://github.com/milieuinfo/flux-web-components/commit/3bace9dd89b1f2e6f658de03ed10f05ec739b1de))
* FLUX-866 - vl-button - WCAG verbeteringen - disabled ghost button lichter grijs ([f6b7c4b](https://github.com/milieuinfo/flux-web-components/commit/f6b7c4bc60aca1f1369ba850839801f027a62f42))
* FLUX-867 - vl-link - aria-expanded en aria-controls doorgegeven ([e4c5b01](https://github.com/milieuinfo/flux-web-components/commit/e4c5b0191863aad4ecca0d7ceb0c102ca1586462))
* FLUX-872 - vl-footer-next, vl-accessibility, vl-progress-bar - CSP-schendingen door inline style-attributen opgelost ([9f920e0](https://github.com/milieuinfo/flux-web-components/commit/9f920e0ae9edeeb57e3a597ba4a151ed86f839c9))
* FLUX-873 - web-types, vl-select, vl-upload, vl-link, vl-side-navigation-item - argTypes rechtgezet en ongebruikte properties verwijderd ([f3875bb](https://github.com/milieuinfo/flux-web-components/commit/f3875bb356b49fe07d2acc523bb71b0a888d789f))
* FLUX-875 - vl-select-rich, vl-upload, vl-map - types via de publieke package-entries geïmporteerd ([96b7820](https://github.com/milieuinfo/flux-web-components/commit/96b7820364f28551fb0dd74ae89121309be5fb97))
* FLUX-885 - vl-modal-next - WCAG verbeteringen - annuleeractie als secundaire knop ([3576f20](https://github.com/milieuinfo/flux-web-components/commit/3576f2097a9f7cb8698df988d04f73d45c5933ba))
* FLUX-899 - vl-upload - dropzone-types mee in de gepubliceerde package ([8ba2cbd](https://github.com/milieuinfo/flux-web-components/commit/8ba2cbd6d528e7e79385eb63e865349b8c0536be))
* FLUX-901 - storybook - TypeScript-fout in flux-sidebar-label opgelost ([df9b18b](https://github.com/milieuinfo/flux-web-components/commit/df9b18bfe015da3905fad0e70ad5ef664fd14b72))
* FLUX-921 - vl-accessibility - inhoudstafel linkt bij FULLY_COMPLIANT niet meer naar een verborgen sectie ([06e1070](https://github.com/milieuinfo/flux-web-components/commit/06e1070c95f06d6b9a5e49067e661a6ffeed62e2))

### Features

* FLUX-834 - vl-alert, vl-toaster - titel via title-label, geen native tooltip meer ([9fdbbee](https://github.com/milieuinfo/flux-web-components/commit/9fdbbee4dda09cf1702ee68bd3846f4601974ecf))
* FLUX-844 - vl-functional-header - WCAG verbeteringen - eigen kop via heading-slot en skip link na de titel ([fd7647f](https://github.com/milieuinfo/flux-web-components/commit/fd7647fe1a71ed48447e9db775321c8eec3d4c50))
* FLUX-849 - WCAG verbeteringen - richtlijn verplichte en optionele velden in formulieren ([250979b](https://github.com/milieuinfo/flux-web-components/commit/250979b378b82bc604997c7da5aa497f0cd8deb8))
* FLUX-858 - vl-toaster - fade-out per toast en pauze bij hover en focus, WCAG verbeteringen ([fce298e](https://github.com/milieuinfo/flux-web-components/commit/fce298e7a73c82ce0bb9d6544eca1cdb12c8b0ba))
* FLUX-860 - vl-tabs-next - tabwissel weigerbaar via het vl-tab-change event ([b09b144](https://github.com/milieuinfo/flux-web-components/commit/b09b1446c66fd59297641054e9e8ef08837183e1))
* FLUX-861 - vl-modal, vl-modal-next - autofocus bepaalt de eerste focus bij het openen ([1be4ae0](https://github.com/milieuinfo/flux-web-components/commit/1be4ae078e68dc344218b665a932e18cb70dc64c))
* FLUX-884 - vl-badge, vl-dashboard, vl-accordion-next, vl-info-tile-next, vl-modal-next - code connect templates ([d46bac7](https://github.com/milieuinfo/flux-web-components/commit/d46bac78fdac9a73c762df9631a9a8d6d40b76bd))
* FLUX-890 - @domg-wc/common - gedeelde heading-level helper en HeadingLevelController toegevoegd ([b2f0abb](https://github.com/milieuinfo/flux-web-components/commit/b2f0abbf68c805eb3a8b69816ea0b0091e19c911))
* FLUX-890 - vl-accordion-next - heading via de HeadingLevelController, standaard h3 ([9cf0e13](https://github.com/milieuinfo/flux-web-components/commit/9cf0e1396a7c10e4e4f81c81e79c0f4d9ef19853))
* FLUX-890 - vl-info-tile-next - heading via de HeadingLevelController ([e49b7a7](https://github.com/milieuinfo/flux-web-components/commit/e49b7a7b6c49b80983eaeee9f4f81f30ef60daa1))
* FLUX-890 - vl-step - heading via de HeadingLevelController ([cc959cc](https://github.com/milieuinfo/flux-web-components/commit/cc959ccb11711b3d8035428fe0c3ea3a59b97ef7))

### Documentation

* FLUX-267 - vl-proza-message - block-voorbeeld als paragraaf ([47c2fbc](https://github.com/milieuinfo/flux-web-components/commit/47c2fbc8ce6535ee76143d9036893828a898510b))
* FLUX-267 - vl-proza-message - geneste knoppen als gekende beperking ([113f677](https://github.com/milieuinfo/flux-web-components/commit/113f67794127a675cdf9954c497e26ebf5f7d4c4))
* FLUX-824 - componenten overzicht - DV status bijgewerkt ([1d20410](https://github.com/milieuinfo/flux-web-components/commit/1d204102d5b3757acc65455dab3a6b665deb3d0d))
* FLUX-847 - richtlijnen Figma - documentatie Figma Code Connect ([64fa530](https://github.com/milieuinfo/flux-web-components/commit/64fa530c70ac50edc096fdd4412fff07431d3311))

# [2.22.0](https://github.com/milieuinfo/flux-web-components/compare/v2.21.0...v2.22.0) (2026-10-30)

### Bug Fixes

* FLUX-708 - recept 'Van npm naar pnpm' - ingekort en aanbeveling voor pnpm aangescherpt ([7c6a92f](https://github.com/milieuinfo/flux-web-components/commit/7c6a92f737163f918dd1fed21d39f6e9eaab99c3)), closes [#pnpm-of-een-veilige-npm-12](https://github.com/milieuinfo/flux-web-components/issues/pnpm-of-een-veilige-npm-12)
* FLUX-726 - vl-link, vl-button, vl-privacy - WCAG verbeteringen - label bevat de zichtbare tekst (label in name) ([8f87b4d](https://github.com/milieuinfo/flux-web-components/commit/8f87b4d381f8ef3ba6a191820f119e10098a3142))
* FLUX-753 - anchor-navigation, vl-title - WCAG verbeteringen - skiplink-focus naar de heading en lange koppen breken af ([41ab5a5](https://github.com/milieuinfo/flux-web-components/commit/41ab5a5b314c08f08bd6f599c177166a7537aa58))
* FLUX-793 - vl-side-navigation-next - heading onder sticky header bij klik in inhoudstafel ([d8e33b9](https://github.com/milieuinfo/flux-web-components/commit/d8e33b985bb671e99bdb07057f1deb97fcb055a0))
* FLUX-835 - vl-side-navigation-layout-next - content neemt op mobiel de volledige breedte in ([1533887](https://github.com/milieuinfo/flux-web-components/commit/15338870c937158d502a1b0b154741cdbaec8ce3))
* FLUX-850 - vl-info-tile - inspringing subtitel en inhoud bij toggleable en center ([70bf0a4](https://github.com/milieuinfo/flux-web-components/commit/70bf0a4876f653979d44c87f88daa237e5815ce6))
* FLUX-851 - vl-map-select-actions - stabiele e2e-test van de clustering story ([2f897db](https://github.com/milieuinfo/flux-web-components/commit/2f897db5909d48a520020eff6df13ec2b368f268))
* FLUX-852 - vl-modal - sluitgedrag volgt closable terwijl de modal open is ([1412d03](https://github.com/milieuinfo/flux-web-components/commit/1412d03c2301f29d87ec5f31d485eacf5517aa94))
* FLUX-854 - vl-button - slot-tekst blijft accessible name bij loading ([bf83825](https://github.com/milieuinfo/flux-web-components/commit/bf83825fc4f946afaa0cdb7a009c4e694c7be243))
* FLUX-855 - vl-button, vl-link - focus() zet de focus op de interne knop of link ([7b9e428](https://github.com/milieuinfo/flux-web-components/commit/7b9e428c635581ebbf47a646e919867934fa9e59))
* FLUX-856 - vl-textarea-rich - editor opgeruimd bij verwijderen tijdens init ([a6a4d8a](https://github.com/milieuinfo/flux-web-components/commit/a6a4d8ab4e9f7adcc48570b479092fdcdcc63db1))
* FLUX-859 - vl-table - focus ring enkel bij toetsenbordnavigatie ([bd4a55b](https://github.com/milieuinfo/flux-web-components/commit/bd4a55b94e3626e9322e597d0ede49abb2fa5e86))
* FLUX-862 - vl-link - aria-current doorgegeven aan de interne link ([bed0fb1](https://github.com/milieuinfo/flux-web-components/commit/bed0fb111e369ba4271390c34f2fe929dbaa09d0))
* FLUX-874 - Jenkins build - timeout van 2 uur en parallelsAlwaysFailFast toegevoegd ([b145736](https://github.com/milieuinfo/flux-web-components/commit/b1457367ef9d0bc95a759fa25b14c52e3c909390))

### Features

* FLUX-26 - vl-modal-next - Lit modal zonder vl-modal.lib.js toegevoegd ([f542ad4](https://github.com/milieuinfo/flux-web-components/commit/f542ad4eda28b48325db3076868f4b0a85c66374))
* FLUX-32 - vl-accordion-next - nieuw component met een AccordionController ([a5b6d65](https://github.com/milieuinfo/flux-web-components/commit/a5b6d6558e4d45f44b1d1c8d2f64b1ffb5ab80c1)), closes [#anker](https://github.com/milieuinfo/flux-web-components/issues/anker)
* FLUX-32 - vl-info-tile-next - nieuw component met de AccordionController ([c6ccc6d](https://github.com/milieuinfo/flux-web-components/commit/c6ccc6dedd61a622ffbeda182158a7bbc40ffeef)), closes [#anker](https://github.com/milieuinfo/flux-web-components/issues/anker)
* FLUX-32 - vl-step - open-state via de AccordionController ([c29ebec](https://github.com/milieuinfo/flux-web-components/commit/c29ebecaedb8e826b73861539ac8eab4b448d440)), closes [#anker](https://github.com/milieuinfo/flux-web-components/issues/anker)
* FLUX-621 - vl-badge - nieuw component voor een icoon of afbeelding in een cirkel ([96e7ca4](https://github.com/milieuinfo/flux-web-components/commit/96e7ca417da0eabdc76ffe5a6029fd73f8cc74bb))
* FLUX-709 - vl-page - voorbeelden voor pagina opbouw uitgewerkt ([a9d0e3a](https://github.com/milieuinfo/flux-web-components/commit/a9d0e3a20781cecac6ddb03db84c0f925c8e5e9c))
* FLUX-841 - vl-dashboard, vl-dashboard-header, vl-nav-link, vl-nav-sub - nieuwe componenten voor applicaties van het type dashboard ([ba96bf5](https://github.com/milieuinfo/flux-web-components/commit/ba96bf55b687bb68efcd4bff5a1bfe3c0dba0986))
* FLUX-845 - lit - upgrade naar 3.3.3 ([b2ff215](https://github.com/milieuinfo/flux-web-components/commit/b2ff21567479137315f8536822d70b687b672f6e))
* FLUX-846 - verificatie of alle component attributen aanwezig zijn in Figma ([c332e23](https://github.com/milieuinfo/flux-web-components/commit/c332e23928a5a6f4e97d296e3071099aa50b7fdf))
* FLUX-881 - vl-upload-progress - code connect update ([bf77548](https://github.com/milieuinfo/flux-web-components/commit/bf77548efb3809ade92c97a2bd3b89910d27afae))

### Documentation

* FLUX-840 - Flux-AI - bijgewerkt naar Flux-MCP en frontendstroomlijning ([d4034cc](https://github.com/milieuinfo/flux-web-components/commit/d4034ccff6ab45695820b136cfd69dbfab1cab24))
* FLUX-880 - vl-tabs, vl-tabs-pane - gemarkeerd als legacy, vervangen door vl-tabs-next ([57f26fa](https://github.com/milieuinfo/flux-web-components/commit/57f26fa679b2d9efc5bbd863d8b2e13e2b325e1b))

# [2.21.0](https://github.com/milieuinfo/flux-web-components/compare/v2.20.0...v2.21.0) (2026-10-09)

### Bug Fixes

* FLUX-208 - vl-autocomplete - toegankelijkheid verbeterd ([0b2db7c](https://github.com/milieuinfo/flux-web-components/commit/0b2db7c853a94998bd3f8b61cc3218764072aa02))
* FLUX-702 - vl-table, vl-rich-data-table - toegankelijke naam voor focusbare host ([fe20924](https://github.com/milieuinfo/flux-web-components/commit/fe20924c8c197862415c4def704f33f2c9c54753))
* FLUX-799 - cross-validatie - conditioneel verplicht veld via native required ([3d1570b](https://github.com/milieuinfo/flux-web-components/commit/3d1570b0018f726d6695fc0592ca1640f985ca8a))
* FLUX-820 - web-types - argTypes correct gekoppeld en validatie van de koppeling toegevoegd ([914400d](https://github.com/milieuinfo/flux-web-components/commit/914400d973adbbc0b9b1170d06d868c8bef804a1))
* FLUX-829 - vl-composite-input - velden krimpen en wrappen in een smalle kolom ([c40e885](https://github.com/milieuinfo/flux-web-components/commit/c40e885b1e5f9240dec622da30bf7eb00dac31d5))
* FLUX-830 - vl-search-result - properties overlappen niet meer met het volgende resultaat ([d9484d1](https://github.com/milieuinfo/flux-web-components/commit/d9484d127bad65edd36b019efdd6186f02445942))
* web-types - verbeteringen ([92c22d3](https://github.com/milieuinfo/flux-web-components/commit/92c22d3fe262b672135703e4782fdff8bcce813f))

### Features

* FLUX-388 - documentatie over het testen van toegankelijkheid ([9fd3ac3](https://github.com/milieuinfo/flux-web-components/commit/9fd3ac3922f2dc4a8b9e05351ce1d5b1cab37014))
* FLUX-717 - code-connect - koppeling van de code met Figma Code Connect ([b99f0ab](https://github.com/milieuinfo/flux-web-components/commit/b99f0ab7400c753fc1155a05ac8dff479f6d0a0d))
* FLUX-777 - form-control - describedby attribuut voor alle form controls ([8cb5443](https://github.com/milieuinfo/flux-web-components/commit/8cb5443989586f7e26f65236cbdcb46cc3fa88eb))
* FLUX-798 - vl-duration-step - selected en interactive attribuut toegevoegd ([61d1895](https://github.com/milieuinfo/flux-web-components/commit/61d1895236d9abbd2250cbf489b1f0f88c46865c))
* FLUX-803 - vl-map - scale-position, hide-scale en auto-shift-controls attributen toegevoegd ([99a031b](https://github.com/milieuinfo/flux-web-components/commit/99a031bdba65c59235782794a7b6517c6cd44756))
* FLUX-814 - vl-select-rich - labelDescription doorzocht en createSearchMatcher toegevoegd ([2232b52](https://github.com/milieuinfo/flux-web-components/commit/2232b522ebb765c6165b6d6e4ab3f89eda542c4f))
* FLUX-826 - technische opzet nieuw artifact @domg-wc/structures ([ea79401](https://github.com/milieuinfo/flux-web-components/commit/ea79401d5b2950255bb2931597f2a115ce85007e))
* FLUX-828 - nummer formattering - noTrailingZeros optie toegevoegd ([023f38c](https://github.com/milieuinfo/flux-web-components/commit/023f38c67b81943213ace460d3b6a16d3368078d))
* FLUX-839 - vl-page - nieuw component in @domg-wc/structures, vervangt vl-template ([ff17cfe](https://github.com/milieuinfo/flux-web-components/commit/ff17cfedcb2ceb8fbbdc38ecde42fd2c479de52a))

### Documentation

* FLUX-708 - recept 'Van npm naar pnpm' - afweging tegenover npm 12 toegevoegd ([9c9c5ea](https://github.com/milieuinfo/flux-web-components/commit/9c9c5ea9ba83148f997b41a51bb61e615849723e))
* FLUX-799 - validatie - conditioneel verplicht veld via een gebonden required attribuut ([8e8a6e0](https://github.com/milieuinfo/flux-web-components/commit/8e8a6e0cef38ceff03e53378a42d6220463efcf0))
* FLUX-824 - componenten overzicht - DV status ([e2d91d7](https://github.com/milieuinfo/flux-web-components/commit/e2d91d70baf8d31a7316dd463b395c040bb41080))

# [2.20.0](https://github.com/milieuinfo/flux-web-components/compare/v2.19.0...v2.20.0) (2026-09-18)

### Bug Fixes

* FLUX-791 - form-control - submit op Enter werkt ook met het numerieke klavier ([bbf991f](https://github.com/milieuinfo/flux-web-components/commit/bbf991fccc108b2d1f651cacec7f06fd6b40122e))
* FLUX-794 - vl-upload - aria-invalid en gekende toegankelijkheidsbeperking ([2373023](https://github.com/milieuinfo/flux-web-components/commit/237302380b4fe8179bbfab6825fffd3fc78a6071))
* FLUX-795 - Critical dependency waarschuwingen van cypress-axe onderdrukt ([b62fbe3](https://github.com/milieuinfo/flux-web-components/commit/b62fbe3726b83ba97a855adc85468966766d9e03)), closes [component-driven/cypress-axe#99](https://github.com/component-driven/cypress-axe/issues/99)
* FLUX-796 - vl-side-navigation-next - auto-sectie rescan bij slotchange verbeterd ([5710cb7](https://github.com/milieuinfo/flux-web-components/commit/5710cb7574f785f307c1fe2d4395c29ad543dd30))
* FLUX-800 - vl-breadcrumb-item - focus outline enkel bij toetsenbordnavigatie ([89c0f66](https://github.com/milieuinfo/flux-web-components/commit/89c0f660957a268146d912bd0c60a4ede389d6a0))
* FLUX-810 - vl-side-sheet, vl-cascader - focus management bij open side-sheet hersteld ([d68ff04](https://github.com/milieuinfo/flux-web-components/commit/d68ff04f1d89c359158134c55711db577f3c7b7e))
* FLUX-811 - vl-cascader - pijltje rechts bij link in label-slot ([6854ffc](https://github.com/milieuinfo/flux-web-components/commit/6854ffc2a5f6ef66bc5c04826fa3fc391b93ca0e))

### Features

* FLUX-708 - migratie van npm naar pnpm ([6899016](https://github.com/milieuinfo/flux-web-components/commit/68990169ee82a23f101fb4bcc8d653462979329a))
* FLUX-800 - vl-breadcrumb - ellipsis attribuut voor lange breadcrumb items ([9311ae6](https://github.com/milieuinfo/flux-web-components/commit/9311ae68d254eedde4b391423e46232b07a0a105))
* FLUX-800 - vl-cascader - breadcrumb opgebouwd met vl-breadcrumb en WCAG verbeteringen ([c04a72c](https://github.com/milieuinfo/flux-web-components/commit/c04a72c73281b6b0729196ef9ebbb279c70ea03f))
* FLUX-809 - vl-alert - banner variant ([f2a3414](https://github.com/milieuinfo/flux-web-components/commit/f2a3414d4c662728800182c3e87d61030ebb53ed))

### Documentation

* documentatie van de lokale npm registry configuratie ([a6116b6](https://github.com/milieuinfo/flux-web-components/commit/a6116b63600a29dcff322480c4f605969078214c))
* FLUX-708 - recept 'Van npm naar pnpm' voor afnemers ([4d555a6](https://github.com/milieuinfo/flux-web-components/commit/4d555a630d56bb0f838aca5c6429cd1a08dfc3f3))
* FLUX-776 - Flux-AI - analyse herwerkt naar de nieuwe AI-strategie ([b479b90](https://github.com/milieuinfo/flux-web-components/commit/b479b90d3d180877962883d319d64c2ff6b7b708))
* FLUX-776 - Flux-AI - Frontend Uniformisering via AI ([f18485b](https://github.com/milieuinfo/flux-web-components/commit/f18485be3b7b7b7f95767d0c10f95b069d996bc0))
* FLUX-787 - blur-validatie - beschrijving ingekort en documentatiepagina rechtgezet ([293c741](https://github.com/milieuinfo/flux-web-components/commit/293c741d39821ea2091db2bf1e274dcc15e1c71a))
* FLUX-802 - componenten overzicht - WCAG status ([782a93c](https://github.com/milieuinfo/flux-web-components/commit/782a93c38379dfd7a3d46627c7660c619fab0dcd))
* planning 2026 toegevoegd aan historiek & toekomst ([63a4c95](https://github.com/milieuinfo/flux-web-components/commit/63a4c954ef0ed87a856cdb3fabc54d432fe5c1be))

# [2.19.0](https://github.com/milieuinfo/flux-web-components/compare/v2.18.0...v2.19.0) (2026-08-25)

### Bug Fixes

* FLUX-207 - vl-toaster - showAlert verwacht de attribuutnamen ([ca607d5](https://github.com/milieuinfo/flux-web-components/commit/ca607d565952487b67e70bb26f0fe67bd076b7f3))
* FLUX-213 - vl-link - screenreader melding bij externe links ([6139351](https://github.com/milieuinfo/flux-web-components/commit/613935152f703f3768248a7149572813a288f229))
* FLUX-219 - vl-description-data - label/waarde als description list ([0ee6e57](https://github.com/milieuinfo/flux-web-components/commit/0ee6e57fdf2069646fd8ef87c7c5c25fbe123afb))
* FLUX-236 - vl-http-error-message - debug-info als definitielijst en verwijzing naar adresbalk ([53040a9](https://github.com/milieuinfo/flux-web-components/commit/53040a9aae01156bfb9a62a4bbbcf4e58a9b9b54))
* FLUX-471 - skip-link - ver genoeg scrollen bij sticky header ([19f3b89](https://github.com/milieuinfo/flux-web-components/commit/19f3b89de2700e5959a148ba8178cab4897975d3))
* FLUX-760 - vl-properties - whitespace tussen properties binnen een column ([9d28af3](https://github.com/milieuinfo/flux-web-components/commit/9d28af3f95800ee364c83110f6b5ec1cf2ac9fd1))
* FLUX-780 - vl-progress-indicator - laatste stap valt niet meer buiten de rand ([e1b195c](https://github.com/milieuinfo/flux-web-components/commit/e1b195c0d8db6ad6e60700f85059fae7e66321e2))
* FLUX-784 - vl-progress-indicator - verbindingslijnen tussen de stappen hersteld ([cfe65f3](https://github.com/milieuinfo/flux-web-components/commit/cfe65f3db500990b19f7cbe91b876519f0c57c10))
* FLUX-788 - vl-header-next / vl-footer-next - flaky testen en ready-event ([778158e](https://github.com/milieuinfo/flux-web-components/commit/778158e2b32c35111560744b7529ff6681ee0101))
* FLUX-790 - storybook - de changelog feats hadden de fixes style ([7bbb00d](https://github.com/milieuinfo/flux-web-components/commit/7bbb00dc29624b0c433acd4aa98b3ed0fc8ade4f))

### Features

* FLUX-207 - vl-alert - instelbare ARIA-rol per context ([8ec5138](https://github.com/milieuinfo/flux-web-components/commit/8ec5138d54a8680bbf5d4c93f7f72c328c357b27))
* FLUX-471 - vl-header, vl-header-next - skip-to-content link (WCAG 2.4.1) ([03eff7a](https://github.com/milieuinfo/flux-web-components/commit/03eff7a02dd37ccb214e1966c7824e1133f39df9))
* FLUX-610 - cross-validatie - dependencySelectors via CrossValidationMixin met voorbeelden en docs ([2f7dc51](https://github.com/milieuinfo/flux-web-components/commit/2f7dc5151d001bf9d9f51f820dc28533332bd95f))
* FLUX-658 - CompositeFormControl - basisklasse voor samengestelde velden ([8a0bb40](https://github.com/milieuinfo/flux-web-components/commit/8a0bb4053fc6488faed6b2bc7857db6ad43e2a44))
* FLUX-757 - vl-properties - value-bold attribuut toegevoegd ([d45b5e1](https://github.com/milieuinfo/flux-web-components/commit/d45b5e131b31ab792993c136083b6a7ca26fc4f4))
* FLUX-773 - vl-select-rich - itemTemplate voor eigen optie-inhoud ([995a202](https://github.com/milieuinfo/flux-web-components/commit/995a202e125b78421bdd1f5e7bbe075c6a297f05))
* FLUX-782 - vl-autocomplete - itemTemplate property toegevoegd ([cfd208b](https://github.com/milieuinfo/flux-web-components/commit/cfd208b9fd6d6e9f048365f5b391219b4eb16656))

# [2.18.0](https://github.com/milieuinfo/flux-web-components/compare/v2.17.0...v2.18.0) (2026-08-18)


### Bug Fixes

* FLUX-778 - vl-header / vl-footer - test stabiliteit verbeterd via uit-mocken van de widget call naar DV ([1476372](https://github.com/milieuinfo/flux-web-components/commit/147637256d8827bde66e6ac83d0003f8eb3c0cc3))
* FLUX-783 - vulnerabilities - package verhoging via overrides ([3eeace4](https://github.com/milieuinfo/flux-web-components/commit/3eeace4fca3fcdc77712251150211c594c006993))


### Features

* FLUX-643 - Jenkins build - ci-bamboo naar ci-jenkins, Bamboo build verwijderd ([77edaf7](https://github.com/milieuinfo/flux-web-components/commit/77edaf74ac2b5df02e6e18da6b3326b06370477b))
* FLUX-643 - Jenkins build - doorlooptijd versneld door parallellisatie ([8f5edd2](https://github.com/milieuinfo/flux-web-components/commit/8f5edd2bebd063538c35ceb59a994d3db89bab3c))
* FLUX-643 - Jenkins build - initiële opzet ([17bbac2](https://github.com/milieuinfo/flux-web-components/commit/17bbac24eca533a880c3ea10afabb219ca013c1e))
* FLUX-643 - Jenkins build - Jenkinsfile.groovy verbeteringen ([2d45277](https://github.com/milieuinfo/flux-web-components/commit/2d4527781adcdaeb26dffe3a699900135aaefbbb))
* FLUX-643 - Jenkins build - publicatie van de Cypress testresultaten in Jenkins ([2ecd23f](https://github.com/milieuinfo/flux-web-components/commit/2ecd23fa8e9bbc1c0f3b55325deb9f02c40cfaa6))
* FLUX-643 - Jenkins build - testrapport verbeteringen ([6ebf1fc](https://github.com/milieuinfo/flux-web-components/commit/6ebf1fc30b08a24ebb2a7236b6e7a7f30a605d52))
* FLUX-643 - Jenkins build - verbeteringen ([a85a953](https://github.com/milieuinfo/flux-web-components/commit/a85a9534e8e9979c7d4f653202df96e9393c5870))
* FLUX-643 - Jenkins build - verify-release isoleren in een eigen pod ([3bef0d8](https://github.com/milieuinfo/flux-web-components/commit/3bef0d8c5d7bd287e56eaff2453680d50fb91e2f))

# [2.17.0](https://github.com/milieuinfo/flux-web-components/compare/v2.16.0...v2.17.0) (2026-07-27)


### Bug Fixes

* aanpassingen om flaky testen stabiel te krijgen ([199171c](https://github.com/milieuinfo/flux-web-components/commit/199171c40cc387fd88fb24485291ca1912bba42f))
* FLUX-243 - vl-loader - beleefde laadstatus voor screenreaders ([b0d3ae2](https://github.com/milieuinfo/flux-web-components/commit/b0d3ae2680c3e1190e7a1abc98d2e4086a58b737))
* FLUX-645 - vl-checkbox - test gebruikt nu checked-attribuut i.p.v. private property ([4ecec39](https://github.com/milieuinfo/flux-web-components/commit/4ecec395646bfbb2f693686c1e20955bd9d33f87))
* FLUX-766 - vl-search-filter - section in section ([4ba452d](https://github.com/milieuinfo/flux-web-components/commit/4ba452d35de6f03d1713d2e3ec6e76eedf2dacd7))
* FLUX-769 - phantom dependencies - ontbrekende imports expliciet declareren ([91dea67](https://github.com/milieuinfo/flux-web-components/commit/91dea6774937e08c887cd64c13c6e9a09f2b8c1e))
* FLUX-775 - vl-cookie-consent-opt-in - dubbele attribute-binding in test opgelost ([91e7b64](https://github.com/milieuinfo/flux-web-components/commit/91e7b64690543867e67b8e34aa69eb45aa5f3c31))
* testen waren soms flaky door gelekte state (scrollpositie en location.hash) ([2932197](https://github.com/milieuinfo/flux-web-components/commit/29321971a0200ccc3b69f32940075c7a2c27910f))


### Features

* FLUX-651 - vl-side-navigation-next - multi-sectie ondersteuning (auto + custom in 1 nav) ([fff92c4](https://github.com/milieuinfo/flux-web-components/commit/fff92c4515107fe1e66c53a27ef60c8ec7602162))
* FLUX-659 - vl-input-field - describedby attribuut ([750dbf1](https://github.com/milieuinfo/flux-web-components/commit/750dbf1cc97f472c2760c64b05cf8fcd9447bc5e))
* FLUX-701 - vl-header-next - PAPI profile token en idpData override toegevoegd ([20ffd3c](https://github.com/milieuinfo/flux-web-components/commit/20ffd3c42438c2b5a6f6f72507807832886d063a))
* FLUX-742 - vl-datepicker - anchor-positioning standaard aan met inline-positioning opt-out ([bf4eb67](https://github.com/milieuinfo/flux-web-components/commit/bf4eb67b153947eec5d64ea56dc45f8155995d61))
* FLUX-743 - vl-datepicker - anchor-positioning cross-browser via Popover API + @floating-ui/dom ([cbadf65](https://github.com/milieuinfo/flux-web-components/commit/cbadf65bd55e4ddc007744ba22243fa57016427a))
* FLUX-770 - vl-error-message, vl-privacy - aangepast naar correcte cdn url ([637a88f](https://github.com/milieuinfo/flux-web-components/commit/637a88f8be8815bc85ecce410037b71bf7fc7246))
* FLUX-774 - vl-video-player - type attribuut voor expliciet mimetype ([3985e2b](https://github.com/milieuinfo/flux-web-components/commit/3985e2b12bdd7c46bfb5e619e37af84b81db2abb))

# [2.16.0](https://github.com/milieuinfo/flux-web-components/compare/v2.15.0...v2.16.0) (2026-07-01)


### Bug Fixes

* finalise-release - enkel hoofd-release branches rebasen naar develop ([00ffff5](https://github.com/milieuinfo/flux-web-components/commit/00ffff527f0a801318e9102ce340a1248f3ea020))
* FLUX-172 - vl-rich-data-table - streepje (indeterminate status) in selectie-header terug zichtbaar ([35dd1e4](https://github.com/milieuinfo/flux-web-components/commit/35dd1e457daaef8e26be7d1ed65217860e9e26e5))
* FLUX-172 - vl-tabs - mobiele toggle niet langer zichtbaar op desktop ([7713e98](https://github.com/milieuinfo/flux-web-components/commit/7713e98995c21b7730eabdac18d44ca30a4599c8))
* FLUX-295 - vl-typography - observer heraangemaakt na verplaatsen in DOM ([ed87de8](https://github.com/milieuinfo/flux-web-components/commit/ed87de89c2f98d046c665a1fc7116933dd1d49bc))
* FLUX-296 - vl-typography - anchor-links op dezelfde pagina werken ([8375722](https://github.com/milieuinfo/flux-web-components/commit/8375722f8b37835dad7eb3787e9d59b61f04d36f))
* FLUX-462 - vl-rich-data / vl-pager - actieve pagina state ([704a220](https://github.com/milieuinfo/flux-web-components/commit/704a220aacfb20a7b2075e7a0e89ce34530a990c))
* FLUX-598 - vl-pill - correctie link naar kleurenpalet ([0c86d6f](https://github.com/milieuinfo/flux-web-components/commit/0c86d6fdc7737c8132a3ca025fa03f374f78bc6a))
* FLUX-661 - vl-side-sheet, vl-tab-panel-next - focus-outline enkel bij toetsenbordnavigatie ([efa4f9b](https://github.com/milieuinfo/flux-web-components/commit/efa4f9b46722723be224ca74dd591bfd61c23152))
* FLUX-666 - vl-search-filter, vl-rich-data, vl-rich-data-table - footer-knoppen layout verbetering ([10da246](https://github.com/milieuinfo/flux-web-components/commit/10da24638c94bb4f4351cd9c26825b39064833b9))
* FLUX-692 - vl-button - noopener,noreferrer toegevoegd bij externe cta-link ([320046b](https://github.com/milieuinfo/flux-web-components/commit/320046b8c98287f335a59b99ce410cb9f273b9cf))


### Features

* FLUX-251 - vl-modal - reactief open-attribuut en open/close events ([5a9a5d4](https://github.com/milieuinfo/flux-web-components/commit/5a9a5d4144031168e3af33b8624e6ce754374fd3))
* FLUX-270 - vl-search - deprecaten met zoek-patroon als alternatief ([586d598](https://github.com/milieuinfo/flux-web-components/commit/586d5981d49fd17cbff0be712a8e5615a85270fb))
* FLUX-276 - vl-share-buttons - deprecaten met verwijzing naar vl-button ([616cc1c](https://github.com/milieuinfo/flux-web-components/commit/616cc1c210bc569f9d9a6860728130864d0cef54))
* FLUX-526 - vl-side-navigation-next - meerdere items als actief aanduiden ([8ab4718](https://github.com/milieuinfo/flux-web-components/commit/8ab471855c30e19a55f3e7a99f59375556132880))
* FLUX-533 - vl-modal / vl-side-sheet - keuzewijzer wanneer welke overlay ([a14517c](https://github.com/milieuinfo/flux-web-components/commit/a14517cdce5320694cfadbbe6cd82f7922db096e))
* FLUX-634 - agents - profiles aangepast ([b51f57b](https://github.com/milieuinfo/flux-web-components/commit/b51f57b0c93437e1359b7dbcabcaf6c78120301d))
* FLUX-652 - vl-textarea - teller voor aantal tekens ([ab40cf5](https://github.com/milieuinfo/flux-web-components/commit/ab40cf5a50d9922c56e57f86733cc19265193874))
* FLUX-657 - vl-header - banner landmark herkenbaar voor screenreaders ([1413ae5](https://github.com/milieuinfo/flux-web-components/commit/1413ae59481fe136ed5a0503bc922944b3e15156))
* FLUX-660 - vl-properties - shadow DOM synchroon + no-clone deprecaten ([02abeb7](https://github.com/milieuinfo/flux-web-components/commit/02abeb7e6c11766134fc453de032be8eb7c60c2a))
* FLUX-671 - vl-footer-next - reserveer ruimte voor sticky footer bar ([016ea00](https://github.com/milieuinfo/flux-web-components/commit/016ea0076689ec1702602da4682103cf3749c744))
* FLUX-696 - vl-map-features-layer - OpenLayers features rechtstreeks toevoegen ([8180923](https://github.com/milieuinfo/flux-web-components/commit/8180923d11c686e6191de3d4cc54919e2b063811))
* FLUX-710 - vl-button - download attribuut toegevoegd ([8ea8084](https://github.com/milieuinfo/flux-web-components/commit/8ea8084d08f0322b1144a365b5933e266bf90258))
* FLUX-710 - vl-link - download attribuut toegevoegd ([4e71c7a](https://github.com/milieuinfo/flux-web-components/commit/4e71c7a289568cf0dc9cb6e32caf7843288980af))
* FLUX-733 - documentatie - spelling en grammatica ([5377fa3](https://github.com/milieuinfo/flux-web-components/commit/5377fa3f65d30387d394013a56b60fdbcb204db8))
* FLUX-738 - vl-steps - layout fixes ([6f4ca44](https://github.com/milieuinfo/flux-web-components/commit/6f4ca4423485a0c1ec2353f031aad777fdd99896))
* FLUX-746 - vl-upload - documenteren MiB vs MB voor max-size ([010e1fb](https://github.com/milieuinfo/flux-web-components/commit/010e1fbceedb5dd0d36468b7097003d2154d4332))

# [2.15.0](https://github.com/milieuinfo/flux-web-components/compare/v2.14.0...v2.15.0) (2026-06-10)


### Bug Fixes

* FLUX-134 - data-prefix hersteld op native HTML-elementen ([05113c7](https://github.com/milieuinfo/flux-web-components/commit/05113c7a3ac15db54b60ebd701216b2c3ac31f88))
* FLUX-134 - dode code zonder effect verwijderd (vl-alert, vl-autocomplete) ([b5c8f83](https://github.com/milieuinfo/flux-web-components/commit/b5c8f83222d1c3c43d28346bb180c4b0f89cca3c))
* FLUX-244 - vl-loader - tekst wordt correct getoond onafhankelijk van de code formattering ([10df2d4](https://github.com/milieuinfo/flux-web-components/commit/10df2d47f2ca12ac371deaaf495f97862fe1eee5))
* FLUX-595 - vl-modal - transform centering vervangen door margin: auto ([d5d7c1e](https://github.com/milieuinfo/flux-web-components/commit/d5d7c1e7f98e2ddc3b9b32bc5c8e58b6a6931839))
* FLUX-623 - vl-search-filter - h2-spacing en geneste-section ([797b4ee](https://github.com/milieuinfo/flux-web-components/commit/797b4ee7b0c25d32431e65dfa000f7f374f2a587))
* FLUX-634 - agents - settings.local.json mergen i.p.v. symlinken ([6880e95](https://github.com/milieuinfo/flux-web-components/commit/6880e95d77cdc37271d4beb1fdd99ac3118ad036))
* FLUX-650 - vl-side-navigation-next - custom TOC scrollt naar headings in shadow DOM ([eb340ba](https://github.com/milieuinfo/flux-web-components/commit/eb340ba0ea7bf3f6eec908e5cc8a7b1c7849e8f0))
* FLUX-663 - vl-select-rich - setSelectedValues() dispatcht nu vl-change-event ([7e1a004](https://github.com/milieuinfo/flux-web-components/commit/7e1a0049b0386ad6bdc6b900f4812231bd687d7e))
* FLUX-674 - vl-link - external icon rechtgezet ([21ce087](https://github.com/milieuinfo/flux-web-components/commit/21ce08795392504f5ad89a8152cd1858c5ac5233))
* FLUX-697 - vl-map-select-actions - actief zolang één layer zichtbaar ([63eef49](https://github.com/milieuinfo/flux-web-components/commit/63eef490e0872a05bb2fc35f8b06aafaa5b9892a))
* FLUX-703 - web-types - hernoeming van de template package.json's ([7179279](https://github.com/milieuinfo/flux-web-components/commit/71792793f50dc5d648c004da03badb5fd2b2580b))
* FLUX-720 - vl-select - reset value bij slot-mutatie zonder selectie ([fd09613](https://github.com/milieuinfo/flux-web-components/commit/fd0961311830b99ae2159f4d0757382b74b515f5))
* vl-tabs - type-only exports zodat Storybook/Vite de barrel kan laden ([1e9f348](https://github.com/milieuinfo/flux-web-components/commit/1e9f348503589d9479cb74538eba99569f7948ff))


### Features

* cypress - experimentele WebKit-ondersteuning in Cypress component-tests ([ba5e875](https://github.com/milieuinfo/flux-web-components/commit/ba5e87571cd4a92cb1842e763a70040dcddfb260))
* FLUX-172 - iconen via glyph-naam i.p.v. hard-coded codepoints ([efe406e](https://github.com/milieuinfo/flux-web-components/commit/efe406e3176b4ec1c48526309eb9a9aab9a975d8))
* FLUX-223 - vl-form-message - success- en annotation-variant ([9da0864](https://github.com/milieuinfo/flux-web-components/commit/9da08645b99aadd01e43f08595e8c1177136d4a8))
* FLUX-235 - vl-http-error-message - uniforme richtlijn standalone gebruik in Storybook ([79dc204](https://github.com/milieuinfo/flux-web-components/commit/79dc2047c5d60517726c38f5acd7973927874396))
* FLUX-463 - vl-popover - max-height met interne scrolling ([e38e135](https://github.com/milieuinfo/flux-web-components/commit/e38e135f2eb4db99ad8598237aa3eaddaf8d2108))
* FLUX-595 - vl-datepicker - anchor-positioning attribuut toegevoegd via Popover API + CSS Anchor Positioning ([69fc071](https://github.com/milieuinfo/flux-web-components/commit/69fc0718ced67105e226241fe5b15d5163e4b549))
* FLUX-620 - vl-functional-header - title-label-attribuut, geen native tooltip meer ([d7586ea](https://github.com/milieuinfo/flux-web-components/commit/d7586eaee2843f6a6431de5ea88345f7cef14466))
* FLUX-645 - form controls - blur-validation attribuut ([af13b22](https://github.com/milieuinfo/flux-web-components/commit/af13b22c1982dc2c77237961f731dcfbd494c623))
* FLUX-672 - vl-input-field-masked - ontbrekende Cleave numeral-opties toegevoegd aan MaskOptions ([61eefcd](https://github.com/milieuinfo/flux-web-components/commit/61eefcdaeb98c575724f7b2f022cd721a755d8bc))
* FLUX-673 - vl-map-wfs-layer - cql-filter met hybride geometry-name ([a2811d4](https://github.com/milieuinfo/flux-web-components/commit/a2811d44b01d8f03399469e316058bf468ae5917))
* FLUX-727 - storybook - Web Universum referenties & links aangepast naar VDS ([8b55e1e](https://github.com/milieuinfo/flux-web-components/commit/8b55e1e1111b148c1c4d0636344cd4709b54b2b5))

# [2.14.0](https://github.com/milieuinfo/flux-web-components/compare/v2.13.0...v2.14.0) (2026-05-22)


### Bug Fixes

* FLUX-209 - vl-breadcrumb - focus outline kleur correctie voor Edge ([25e8c24](https://github.com/milieuinfo/flux-web-components/commit/25e8c2413ebcf3d93ad45b1b96abcbf9122eba2f)), closes [#0055cca6](https://github.com/milieuinfo/flux-web-components/issues/0055cca6)
* FLUX-586 - vl-form-label - witruimte tussen label en vl-text annotation verholpen ([b740b03](https://github.com/milieuinfo/flux-web-components/commit/b740b03be7136b5779da898f94dd898643fd3379))
* FLUX-589 - vl-datepicker - min-date / max-date en 'today' ondersteuning ([ff79fff](https://github.com/milieuinfo/flux-web-components/commit/ff79fffa5179fb154a727058a188f5f13e1ba0c1))
* FLUX-637 - vl-select - synchroniseer value na slot-mutatie ([5b735a7](https://github.com/milieuinfo/flux-web-components/commit/5b735a70493ae2c1a956d534c25992d02728dc8e))
* FLUX-640 - vl-side-navigation - externe links navigeren nu correct ([4e910c0](https://github.com/milieuinfo/flux-web-components/commit/4e910c0f9f6761468c35fbd0836770cedfb0b76e))
* FLUX-642 - verify-release en finalise-release tijdens de feitelijke release ([5d94a3a](https://github.com/milieuinfo/flux-web-components/commit/5d94a3a16e2cc321c13bdb79a41fb0af81deddf5))
* vl-map-wmts-layer - aanpassing aan flaky test ([f0b8e9b](https://github.com/milieuinfo/flux-web-components/commit/f0b8e9b1c97fee761c6d5ea930b6e2b1114649bb))


### Features

* FLUX-174 - basis documentatie voor de Matomo analytics ([d8384d8](https://github.com/milieuinfo/flux-web-components/commit/d8384d814739edb94b18311a1fbfce80d0555515))
* FLUX-204 - vl-accordion - alternatieve achtergrond kleur ([6a996d2](https://github.com/milieuinfo/flux-web-components/commit/6a996d2ad24ec1cd4475c7b9671f1d51710be8e0))
* FLUX-204 - vl-group - optionele eerste en laatste border ([3902ea6](https://github.com/milieuinfo/flux-web-components/commit/3902ea66f6572a2257f3f92e931cb12939e1eae1))
* FLUX-586 - vl-form-label - annotation attribuut toegevoegd ([9a8ae95](https://github.com/milieuinfo/flux-web-components/commit/9a8ae95628048d5db7dac1c5305351bf008cf609))
* FLUX-633 - referenties naar legacy documentatie verwijderd ([acc01b9](https://github.com/milieuinfo/flux-web-components/commit/acc01b9e009cf04146652eb4e133c7e52358648a))
* FLUX-634 - agents - ondersteuning van verschillende AI profiles ([d0f604b](https://github.com/milieuinfo/flux-web-components/commit/d0f604b08e4c5587f493da70c473b18034d80cfa))
* FLUX-635 - vl-doormat - title-only rendering zonder witruimte ([5ba2037](https://github.com/milieuinfo/flux-web-components/commit/5ba20374543f2cf0833d8862f97f3bc383684998))
* FLUX-638 - vl-datepicker - native ondersteuning geschrapt ([e9c69d6](https://github.com/milieuinfo/flux-web-components/commit/e9c69d66f46fadbb8a7723b675d35eeb57493ad4))

# [2.13.0](https://github.com/milieuinfo/flux-web-components/compare/v2.12.1...v2.13.0) (2026-04-30)


### Bug Fixes

* FLUX-603 - fat-lib zonder chunking ([a993629](https://github.com/milieuinfo/flux-web-components/commit/a993629cda8b9f621acfd3fa67489b0aea963a5c))
* FLUX-607 - vl-rich-data - `filter-closable`-werking verbeterd ([78c7c52](https://github.com/milieuinfo/flux-web-components/commit/78c7c52e37483006c86bc6859cedd45f724093a5))
* FLUX-612 - vl-search-result-title - height naar min-height voor multiline wrapping ([23b005f](https://github.com/milieuinfo/flux-web-components/commit/23b005f3947a56f21fb6212755fe49a47c12791f))
* FLUX-622 - vl-rich-data - verberg mobiele filterknop als er geen filter aanwezig is ([e953c9a](https://github.com/milieuinfo/flux-web-components/commit/e953c9a47540ee4bafb5be23b1be3b9fe2089206))
* FLUX-631 - vl-textarea-rich - vl-input event dispatchen bij gebruikersinvoer ([78d7071](https://github.com/milieuinfo/flux-web-components/commit/78d707168f94c114928f0842f9d4e367ff33f495))
* FluxAlert - message ([440d5ce](https://github.com/milieuinfo/flux-web-components/commit/440d5ceeb60b51b19c91249ddb24ddbc93b1be2f))


### Features

* FLUX-15 - vl-tabs-next - introductie nieuw component ([5a76a78](https://github.com/milieuinfo/flux-web-components/commit/5a76a786a0cf28392429723d89afb1fcc90cb7cd))
* FLUX-15 - vl-tabs-next - mobiele layout ([e11c696](https://github.com/milieuinfo/flux-web-components/commit/e11c696057b927a2da6e496116c75789298b4810))
* FLUX-170 - verify-release op Bamboo ([51b392c](https://github.com/milieuinfo/flux-web-components/commit/51b392cb3aded9300bd2cadab63612ad165183c5))
* FLUX-263 - vl-properties - stacked ipv collapsed ([5c35364](https://github.com/milieuinfo/flux-web-components/commit/5c3536424bdda6c9cd183bc8f7d03218a6f20e01))
* FLUX-278 - vl-title - appearance attribuut ([f0e6ad0](https://github.com/milieuinfo/flux-web-components/commit/f0e6ad083a2f6f998bb3be2ede6aa4df4c44c409))
* FLUX-285 - vl-steps - WCAG verbeteringen ([6417317](https://github.com/milieuinfo/flux-web-components/commit/64173178412f7691a99b3df73985967f2d6d7e99))
* FLUX-320 - vl-select-rich - modifier keys toelaten ([1834b2f](https://github.com/milieuinfo/flux-web-components/commit/1834b2f37c07c1c3b3b0447c9f1c3e199cbf1763))
* FLUX-542 - Storybook consultatie tracken via Matomo ([6b50faa](https://github.com/milieuinfo/flux-web-components/commit/6b50faa7a6987a8b8898838b2824b702ac6418af))
* FLUX-587 - vl-doormat - full-height property toegevoegd ([aa8cfa9](https://github.com/milieuinfo/flux-web-components/commit/aa8cfa9537fbc9ceec6f5dfa3f2d0bbdfdaff3cd))
* FLUX-598 - vl-pill - aangepaste kleuren ([7fe3880](https://github.com/milieuinfo/flux-web-components/commit/7fe388037b88d3838beec2c4981c273bffd9044d))
* FLUX-602 - vl-properties - no-padding-bottom attribuut toegevoegd, woorden splitsen waar mogelijk, label en data elementen uitfaseren ([60cd5de](https://github.com/milieuinfo/flux-web-components/commit/60cd5debbbf6642cfc79eef49042ca91de7fd16e))
* FLUX-606 - vl-textarea-rich - height attribuut toegevoegd ([33f4fad](https://github.com/milieuinfo/flux-web-components/commit/33f4fad77b04340702a9ac104bfc4a072006de62))
* FLUX-609 - vl-properties - voorkom zichtbare Lit-markers in label/data ([946f71a](https://github.com/milieuinfo/flux-web-components/commit/946f71ad333c54912afd69e07413cea9b91bf58a))
* FLUX-616 - vl-select-rich / vl-textarea-rich - vl-input event bij gebruikersinteractie ([66cc1f9](https://github.com/milieuinfo/flux-web-components/commit/66cc1f9fb1a72277e29b16c5219f23fc68eee58f))
* FLUX-617 - vl-modal - verwijder dialog-polyfill (IE10-only) ([eb5793f](https://github.com/milieuinfo/flux-web-components/commit/eb5793f43eafd27184ae753a882991e590fe0fcf))
* FLUX-619 - vl-link - vl-click event toevoegen ([8efb347](https://github.com/milieuinfo/flux-web-components/commit/8efb34761c9cbee2ff227a4eb855e92a41950cd5))
* FLUX-622 - vl-rich-data-table - cypress componenttesten gemigreerd vanuit storybook E2E ([613d096](https://github.com/milieuinfo/flux-web-components/commit/613d096ab509fe9d458de1633a0a90752657581c))
* FLUX-625 - vl-info-tile - highlight en highlight-left varianten ([394dbac](https://github.com/milieuinfo/flux-web-components/commit/394dbacada9ec9798fc817094b539cd8048e9314))

## [2.12.1](https://github.com/milieuinfo/flux-web-components/compare/v2.12.0...v2.12.1) (2026-03-30)


### Bug Fixes

* FLUX-604 - components build - raw css bestanden toevoegen aan dist ([3097387](https://github.com/milieuinfo/flux-web-components/commit/30973877764ec977640cffb80910188eb7a24dc7))

# [2.12.0](https://github.com/milieuinfo/flux-web-components/compare/v2.11.0...v2.12.0) (2026-03-30)


### Bug Fixes

* FLUX-543 - vl-select-rich - background-color toegevoegd aan inner styling ([a5b8720](https://github.com/milieuinfo/flux-web-components/commit/a5b8720683acf10e969ae2abae12a397d6b92c5a))
* FLUX-551 - storybook - arg-files  verbeterd ([be2b78d](https://github.com/milieuinfo/flux-web-components/commit/be2b78d2c3ffa5b1c2435e66b1cb5e2b9d3a2f4e))
* FLUX-569 - vl-select-rich - native browser × knop overlapt eerste karakter in multiple select ([eb8dae5](https://github.com/milieuinfo/flux-web-components/commit/eb8dae5d89114da978cbbe3c3e1eeb3f76d26b4c))
* FLUX-570 - correctie van 'side navigation met proza message' onder patronen ([51ff7b1](https://github.com/milieuinfo/flux-web-components/commit/51ff7b1c48791ac094e026398d2ea83119dcc445))
* FLUX-570 - referenties naar patronen (ipv ontwerp) ([bdf0ff8](https://github.com/milieuinfo/flux-web-components/commit/bdf0ff824f86396f211d7b4644091f83fa451132))
* FLUX-572 - vl-map-legend - legende reflecteert wijzigingen van kaartlagen ([a204e53](https://github.com/milieuinfo/flux-web-components/commit/a204e537a6e2fc8bf135e70152e316b4b9d3e713))
* FLUX-573 - vl-map-features-layer - vermijden dat er een fout komt bij een lege geometrie ([1998055](https://github.com/milieuinfo/flux-web-components/commit/199805569233aa84eb6c6d4c620c1cf88e9dca65))
* FLUX-585 - flaky testen stabiel gemaakt ([4f33961](https://github.com/milieuinfo/flux-web-components/commit/4f33961bd825dfee49307777379d32f271b43ddb))
* FLUX-588 - vl-textarea - werking enter-knop verbeterd ([bf4b915](https://github.com/milieuinfo/flux-web-components/commit/bf4b91522ed59536763526b339bae11cb4df4630))
* FLUX-592 - vl-spotlight, vl-infotext, vl-doormat - extern icoon inline na titel geplaatst ([8510a7c](https://github.com/milieuinfo/flux-web-components/commit/8510a7ca41ad23b8c85499469abd0a2783de8a40))
* FLUX-600 - vl-rich-data - filter niet sluiten op submit ([97431ab](https://github.com/milieuinfo/flux-web-components/commit/97431ab24e804b46523438f70327990b91efd8b0))
* FLUX-601 - vl-side-navigation-next - focus recovery verbeterd ([bbe7471](https://github.com/milieuinfo/flux-web-components/commit/bbe7471b01f497e2f9fe3eadfcee86c0494a4e78))
* storybook - typo gecorrigeerd in Storybook docs: stories-args → stories-arg ([f8bf848](https://github.com/milieuinfo/flux-web-components/commit/f8bf848f05c5fa6f4062ee4bed0154ef71b6cd1e))


### Features

* de component testen loggen elke minuut dat ze nog bezig zijn ([a86e5c2](https://github.com/milieuinfo/flux-web-components/commit/a86e5c288a61b94984f411961cbd495cd2231ac0))
* FLUX-254 - vl-pager - WCAG verbeteringen ([8ef7f42](https://github.com/milieuinfo/flux-web-components/commit/8ef7f426fbca411048cdc3d92bbba109ffd0fc07))
* FLUX-282 - vl-side-sheet - instelbare "top" voor combinatie met sticky elementen ([224d89d](https://github.com/milieuinfo/flux-web-components/commit/224d89dc3b830e17ada19fc2a8aed67f33258843))
* FLUX-282 - vl-side-sheet - voor WCAG zelfde box-shadow als de vl-modal ([02d6127](https://github.com/milieuinfo/flux-web-components/commit/02d61279f1fdac0eab1fd48d19c3c130c0e6e370))
* FLUX-282 - vl-side-sheet - WCAG verbeteringen ([11f7bca](https://github.com/milieuinfo/flux-web-components/commit/11f7bca5061052ed549964c4ac4bc59f4a4ed24d))
* FLUX-391 - vl-title - extra vl-group modifiers om te combineren met een annotatie ([c187f73](https://github.com/milieuinfo/flux-web-components/commit/c187f739697f196d3834bd6cad4612a3cedcf925))
* FLUX-400 - vl-rich-data-table - gebruik van no-content slot verbeterd ([6995b96](https://github.com/milieuinfo/flux-web-components/commit/6995b96c3159efd962ce0b09ad0b22272f06ee45))
* FLUX-483 - vl-link - type-attribuut toegevoegd aan button-as-link ([1457f5a](https://github.com/milieuinfo/flux-web-components/commit/1457f5a9657e9ad2a74a6781cbd7c98b29a669ad))
* FLUX-493 - storybook - jiraMeta referenties toegevoegd ([a21f538](https://github.com/milieuinfo/flux-web-components/commit/a21f538d014e75830bc7ee85623861bbc2e991d2))
* FLUX-514 - vl-checkbox - ai - legacy css weggewerkt en verbeterd ([991e9cb](https://github.com/milieuinfo/flux-web-components/commit/991e9cbad3bfe9983163d5f7930a6ec26f1a8ab4))
* FLUX-532 - vl-datepicker - ai - legacy css weggewerkt en verbeterd ([7b9696a](https://github.com/milieuinfo/flux-web-components/commit/7b9696a0f273963c9fee9c4be5990bd26956feda))
* FLUX-546 - vlProza directive toegevoegd ([21a542f](https://github.com/milieuinfo/flux-web-components/commit/21a542f27b520ca0d57c2c20e1746045b833781f))
* FLUX-547 - vl-upload - validatie verbeteringen ([ade7011](https://github.com/milieuinfo/flux-web-components/commit/ade70111ca13b8f105720299e243799e3502832a))
* FLUX-548 - vl-proza-message - domeinconfiguratie toegevoegd in FluxConfig ([9947ea1](https://github.com/milieuinfo/flux-web-components/commit/9947ea12ca7417da098375fcf7ca3790900eb608))
* FLUX-551 - web-types - een category is verplicht in de stories-arg ([150566d](https://github.com/milieuinfo/flux-web-components/commit/150566d4870e0f7e7d3df0f6e6ea3bc2fb2534b2))
* FLUX-566 - vl-popover - niet standaard openen op focus ([3767d73](https://github.com/milieuinfo/flux-web-components/commit/3767d73fbe602c30a1fdde64635fa20ebaa43dab))
* FLUX-567 - vl-side-navigation-next - child-spacing attribuut toegevoegd ([1f34af2](https://github.com/milieuinfo/flux-web-components/commit/1f34af240f2808934066b557e2d885f010572c47))
* FLUX-574 - vl-icon - role="img" toevoegen indien aria-label gebruikt wordt ([5a18442](https://github.com/milieuinfo/flux-web-components/commit/5a184423ceb1e0108c5bd07acd5ed14897a7567f))
* FLUX-576 - vl-alert - multiline attribuut toegevoegd ([9a14ce4](https://github.com/milieuinfo/flux-web-components/commit/9a14ce4ecec1739a994bcbc83d6c29ab4988eb3a))
* FLUX-577 - vl-radio & vl-radio-group - ai - legacy css weggewerkt en verbeterd ([96ff7ce](https://github.com/milieuinfo/flux-web-components/commit/96ff7ce4ffb2da10a5af7373a4e59e888bfb6d7a))
* FLUX-578 - vl-textarea - ai - legacy css weggewerkt en verbeterd ([a88b733](https://github.com/milieuinfo/flux-web-components/commit/a88b7330c8f09a72ffda680d122bba07f08b3866))
* FLUX-580 - vl-form-label - ai - legacy css weggewerkt en verbeterd ([d66177b](https://github.com/milieuinfo/flux-web-components/commit/d66177b7166bdac9e56a2ec2f7fef84f20355ce1))
* FLUX-582 - vl-form-message - ai - legacy css weggewerkt en verbeterd ([8686168](https://github.com/milieuinfo/flux-web-components/commit/8686168e3ad9206b6619de1e84098c597f3fc10e))
* FLUX-583 - vl-select - ai - legacy css weggewerkt en verbeterd ([d1ff564](https://github.com/milieuinfo/flux-web-components/commit/d1ff5641a4ffed0e78e7756e646d3f798668d0a9))
* FLUX-584 - vl-select-rich - ai - legacy css weggewerkt en verbeterd ([b26e0df](https://github.com/milieuinfo/flux-web-components/commit/b26e0dfca966fa2bd998a20ee0d983ff235cdf2b))
* FLUX-590 - agents - configuratie en project skills toegevoegd ([1f3cf20](https://github.com/milieuinfo/flux-web-components/commit/1f3cf208e556993c106b43fb710916cf733232e1))
* FLUX-593 - vl-textarea-rich - ai - legacy css weggewerkt en verbeterd ([bfb79f3](https://github.com/milieuinfo/flux-web-components/commit/bfb79f39c76330b4dff5e6166830fe897ee106f3))
* FLUX-594 - vl-upload - ai - legacy css weggewerkt en verbeterd ([2fde092](https://github.com/milieuinfo/flux-web-components/commit/2fde0921e066ebbc377bae30440c6ec6f9fc8628))
* FLUX-596 - vl-link default font size verwijderd ([4b40d70](https://github.com/milieuinfo/flux-web-components/commit/4b40d709502432530f1aed657c337598e02b983a))
* FLUX-599 - storybook theme volgens huisstijl domg ([74ac72a](https://github.com/milieuinfo/flux-web-components/commit/74ac72a304aa09cea2a19c3f8fa4cb9be862ddd6))

# [2.11.0](https://github.com/milieuinfo/flux-web-components/compare/v2.10.1...v2.11.0) (2026-03-11)


### Bug Fixes

* FLUX-475 - vl-map-layer-switcher - alle dynamisch toegevoegde kaartlagen correct tonen ([84ad38c](https://github.com/milieuinfo/flux-web-components/commit/84ad38c098be5315458cfd77da7aa27ac8c3fc04))
* FLUX-512 - vl-upload - opladen van meerdere bestanden ([4c7e229](https://github.com/milieuinfo/flux-web-components/commit/4c7e22958f94f67d3c0acaca2a7131c591c7c1fc))
* FLUX-537 - vl-alert - multiline support verbeterd ([360ce29](https://github.com/milieuinfo/flux-web-components/commit/360ce29564f74783283afdb20a49cb03ae7bde7e))
* FLUX-545 - onderhoud - lit imports en runtime alignment ([b17fb74](https://github.com/milieuinfo/flux-web-components/commit/b17fb74880e9b4842bc6c07b784bfbea80373c42))
* FLUX-552 - vl-side-navigation-next - styling gestroomlijnd ([64e0056](https://github.com/milieuinfo/flux-web-components/commit/64e0056f4808d3878a630f3d693072bc0f77e346))
* FLUX-571 - z-index aangepast voor info-tile menu ([1d487e6](https://github.com/milieuinfo/flux-web-components/commit/1d487e677480f36398038088a3277f5aae400624))


### Features

* FLUX - vl-form-message - storybook verbeterd ([9ad5c2e](https://github.com/milieuinfo/flux-web-components/commit/9ad5c2e90a630d479a2964ca560c59f135cd9238))
* FLUX-238 - vl-info-tile - WCAG verbeteringen ([eb06ece](https://github.com/milieuinfo/flux-web-components/commit/eb06ecedf388b52985379b389c3e1cde77e29f2c))
* FLUX-269 - vl-rich-data - WCAG verbeteringen ([79fd238](https://github.com/milieuinfo/flux-web-components/commit/79fd238dd56748f7876d388f35480044a6c65e4f))
* FLUX-269 - vl-rich-data-table - WCAG verbeteringen ([bf8f065](https://github.com/milieuinfo/flux-web-components/commit/bf8f065dd7817cab76718104ad9993f9e23bde02))
* FLUX-269 - vl-table - expandable - WCAG verbeteringen ([07647bb](https://github.com/milieuinfo/flux-web-components/commit/07647bb7c43953737c2c72b904ce092ab29a418e))
* FLUX-279 - vl-side-navigation-next - WCAG - focus behandeling verbeterd wanneer die verdwijnt tijdens scroll ([ad4eb5f](https://github.com/milieuinfo/flux-web-components/commit/ad4eb5f024adb2df857ce89a81a213646a53fa4e))
* FLUX-306 - z-index attribuut toegevoegd aan VlMapLayer ([f9ecc3c](https://github.com/milieuinfo/flux-web-components/commit/f9ecc3ca461fba66dc0d3d38c3903b7fc8466392))
* FLUX-307 - vl-map - pattern attribuut op de laag en legende ([b9942f2](https://github.com/milieuinfo/flux-web-components/commit/b9942f268b37a3d43edd52b2c294fb6ca76fa628))
* FLUX-317 - vl-rich-data-table - enkel column-gap wanneer filter zichtbaar is ([43b20de](https://github.com/milieuinfo/flux-web-components/commit/43b20dedc3c4063e89ecd0e5c6414fab9f58a7c3))
* FLUX-335 - vl-description-data - size's op het item krijgen voorrang ([991d46a](https://github.com/milieuinfo/flux-web-components/commit/991d46a712c62f20991c0e52b3de779aa228ac47))
* FLUX-390 - vl-spotlight, vl-infotext, vl-doormat - link-label & external toegevoegd ([4709e78](https://github.com/milieuinfo/flux-web-components/commit/4709e780c3c90605a2abaf6213eca02a9ddad000))
* FLUX-391 - titel met annotatie als patroon ([d94d9de](https://github.com/milieuinfo/flux-web-components/commit/d94d9de190457e3577e13919e42f5823d1fb76ac))
* FLUX-476 - vl-rich-data-table - gedrag van "select all" verbeterd ([2f02b6c](https://github.com/milieuinfo/flux-web-components/commit/2f02b6cd828ad80b7d4311e21fa9c0cf9b326e4d))
* FLUX-482 - vl-privacy - genest grid omgezet naar vl-stacked ([bbbacb8](https://github.com/milieuinfo/flux-web-components/commit/bbbacb8b19211ac1ddb8fb63ebc27079f1099b6f))
* FLUX-482 - vl-stacked - introductie van losstaande 'vl-stacked' ([6ff59e3](https://github.com/milieuinfo/flux-web-components/commit/6ff59e3dcc5bdf55bea154f9c60fe6720984b4e9))
* FLUX-490 - vl-info-tile - aanpasbare background-color van het icon ([a3cdd08](https://github.com/milieuinfo/flux-web-components/commit/a3cdd08bb761cc0164612b655933666e3b518cd8))
* FLUX-509 - vl-map-wmts-layer - TileMatrix uit de capabilities halen ([135d415](https://github.com/milieuinfo/flux-web-components/commit/135d41595d998e5bffe5ba2153c41622e23718bd))
* FLUX-521 - vl-upload - getRejectedFiles() toegevoegd ([431d7a4](https://github.com/milieuinfo/flux-web-components/commit/431d7a464553f0eb3c44a7b7fdf6dcbcf6cd8388))
* FLUX-541 - vl-side-navigation-layout-next - vl-side-navigation-layout hernoemd naar vl-side-navigation-layout-next ([b6b75e0](https://github.com/milieuinfo/flux-web-components/commit/b6b75e06cc719f279ce8fe89aee9eae9e01bef8c))
* FLUX-541 - vl-side-navigation-next - ondersteuning proza-message toegevoegd ([071ea59](https://github.com/milieuinfo/flux-web-components/commit/071ea59c77a901a44b3105ba0f7eb8c2949e82a4))
* FLUX-553 - npm package versies verhoogd ([e961cfd](https://github.com/milieuinfo/flux-web-components/commit/e961cfd859624088f04cf479f9aa9c45634940f7))
* FLUX-553 - ongebruikte npm dependencies verwijderd ([e81b13b](https://github.com/milieuinfo/flux-web-components/commit/e81b13b552464c04f69d9a8a8f9899a52be6b7be))
* FLUX-568 - migratie faq uitgebreid ([6329fba](https://github.com/milieuinfo/flux-web-components/commit/6329fba722a252b51d698e87e7667dc85e012dcb))
* FLUX-568 - vl-tooltip - migratie impact gedocumenteerd ([bd255ce](https://github.com/milieuinfo/flux-web-components/commit/bd255ce6fe47c84d0fcad639b382d0bf49654a7a))
* FLUX-570 - patronen ipv ontwerp (Storybook herwerking) ([52c5ff6](https://github.com/milieuinfo/flux-web-components/commit/52c5ff6db53983bd16c9d3b1df778d9e87f0f3f2))

## [2.10.1](https://github.com/milieuinfo/flux-web-components/compare/v2.10.0...v2.10.1) (2026-02-13)


### Bug Fixes

* FLUX-27 - vl-side-navigation-next - storybook verbeterd ([2c3d907](https://github.com/milieuinfo/flux-web-components/commit/2c3d907cf4d8a7f1c0eae4a07557eacf8952f1af))
* FLUX-536 - Bamboo build - in CI/CD Storybook via :build en http-server e2e-testen ipv via 'storybook dev' ([4069f66](https://github.com/milieuinfo/flux-web-components/commit/4069f661a0858866207f8224a63e5036e1ac4eda))

# [2.10.0](https://github.com/milieuinfo/flux-web-components/compare/v2.9.0...v2.10.0) (2026-02-13)


### Features

* build op een Bamboo agent met extra geheugen - om te voorkomen dat die niet meer OOM gaat ([cf459eb](https://github.com/milieuinfo/flux-web-components/commit/cf459eb47571e3bceaa613fb39aa733b536f4fb5))
* FLUX-27 - vl-side-navigation-next - integratie van side-navigation in onze eigen code ([8de71f8](https://github.com/milieuinfo/flux-web-components/commit/8de71f84a16205f3e12f366a3127c2e2d6e0ca55))
* FLUX-27 - vl-side-navigation-next - introductie component ([f382f9b](https://github.com/milieuinfo/flux-web-components/commit/f382f9b1c37feb05b3b37f5a1b75c129934c47b1))

# [2.9.0](https://github.com/milieuinfo/flux-web-components/compare/v2.8.1...v2.9.0) (2026-02-11)


### Bug Fixes

* FLUX - vl-footer, vl-footer-next - life cycle verbeterd ([0debeef](https://github.com/milieuinfo/flux-web-components/commit/0debeef9c884514bf16aa5dca9d9d189137379af))
* FLUX-372 - vl-modal - genest in shadow-dom's opent de modal nu ([2daddbe](https://github.com/milieuinfo/flux-web-components/commit/2daddbe05bf2a8f31243272f323e6dd01365e43f))
* FLUX-465 - vl-infoblock - onnodige tekst verwijderd ([c174309](https://github.com/milieuinfo/flux-web-components/commit/c17430949c088e70f46edf4a913234181d573e8a))
* FLUX-481 - storybook - flux-sidebar verbeteringen ([45317b1](https://github.com/milieuinfo/flux-web-components/commit/45317b138de1b76cf2beb8488c699e011d3f1e80))
* FLUX-487 - vl-autocomplete - z-index verhoogd ([738009a](https://github.com/milieuinfo/flux-web-components/commit/738009a9608c8be1a7beb698b54bb9ee2fc45514))
* FLUX-489 - vl-alert - message-attribuut werking uitgebreid met newline character ondersteuning ([684b782](https://github.com/milieuinfo/flux-web-components/commit/684b78207f634191aa9a2c78c37aad330da9ccd4))
* FLUX-492 - in de gegenereerde web-types ontbrak de omschrijving op component niveau ([b9b784f](https://github.com/milieuinfo/flux-web-components/commit/b9b784f83ec84e631b20f7a3227d641e5ef1c044))
* FLUX-493 - componenten overzicht enkel onder 'Bijdragen', fix voor de component links ([508f573](https://github.com/milieuinfo/flux-web-components/commit/508f573fab5d229a14d2b16572b762df28dfdf9b))


### Features

* FLUX - vl-header-next & vl-footer-next imports aangepast ([a283455](https://github.com/milieuinfo/flux-web-components/commit/a2834559f8db3f7eb352f30e89c8396df5fdadb0))
* FLUX-321 - vl-functional-header - skip-to-content-id attribuut toegevoegd om een skip-link te renderen ([6fc66a6](https://github.com/milieuinfo/flux-web-components/commit/6fc66a6c431606a6f24c72664268c7a620465380))
* FLUX-325 - vl-accordion - mogelijkheid om heading te kiezen (h1-h6) ([e107720](https://github.com/milieuinfo/flux-web-components/commit/e107720b860faad4d131cfa45bda51901730f2ba))
* FLUX-338 - introductie vl-fieldset component ([64cc197](https://github.com/milieuinfo/flux-web-components/commit/64cc19734c39eeee87b1a75b8d6a935725cad31c))
* FLUX-392 - vl-button - cta-link met role="button" verscheen niet in link overzicht van VoiceOver ([d281e64](https://github.com/milieuinfo/flux-web-components/commit/d281e641678dc7a3c95aec601c5e04e227da8f82))
* FLUX-472 - vl-alert - hyphens: auto toegevoegd ([a0158a3](https://github.com/milieuinfo/flux-web-components/commit/a0158a3e33f22ff061bd7cafef0a21d5e1430fc8))
* FLUX-477 - vl-progress-bar: success state toegevoegd ([6bd8b90](https://github.com/milieuinfo/flux-web-components/commit/6bd8b9021ef785f3134186aea4dd9db9c75ea33a))
* FLUX-480 - vl-input-field - geen lege pattern renderen ([0d093bc](https://github.com/milieuinfo/flux-web-components/commit/0d093bc10fa5819c353e8519079b48c02445749f))
* FLUX-482 - geen vl-grid in vl-grid - documentatie ([c735321](https://github.com/milieuinfo/flux-web-components/commit/c7353210ccecd2490761af5c0857bdfb8706aa2d))
* FLUX-484 - vl-info-tile - toestaan van te krimpen ([9d60dd8](https://github.com/milieuinfo/flux-web-components/commit/9d60dd8a0f428b3e07ab36aaa7a6698f39ab78b1))
* FLUX-488 - vl-group - css modifiers voor de justify en align varianten ([1c396b0](https://github.com/milieuinfo/flux-web-components/commit/1c396b0bc79a284a75d2f749ebd154ea76bb223f))
* FLUX-507 - vl-rich-data-table - header uitlijning verbeterd ([06b8def](https://github.com/milieuinfo/flux-web-components/commit/06b8def4e6b945a4caa98e07be229c1f924b63bb))
* FLUX-513, FLUX-252 - vl-modal - optie om de focus op de dialog te leggen, WCAG verbeteringen ([ee82d83](https://github.com/milieuinfo/flux-web-components/commit/ee82d833967df38331081d0b4262769df2c70064))
* FLUX-516 - vl-step - vl-on-toggle event ([e79d5b2](https://github.com/milieuinfo/flux-web-components/commit/e79d5b264e958a6c287ec59a0633525101915249))
* FLUX-518 - vl-step - contentRenderer voor dynamische content ([f9232cc](https://github.com/milieuinfo/flux-web-components/commit/f9232cc9a221e4972d12df0e951a9f46667bee36))
* FLUX-518 - vl-step - documentatie van de slots ([1e7e85a](https://github.com/milieuinfo/flux-web-components/commit/1e7e85adcf38a89d445c76bdfb5008f64bde8323))
* FLUX-519 - vl-grid- vl-column--start-auto & varianten toegevoegd ([8f28ff1](https://github.com/milieuinfo/flux-web-components/commit/8f28ff185a3da4a3e2d269d363f8a8af9f27a6db))
* FLUX-520 - vl-cookie-consent - de hard-gecodeerde (oude) Matomo id's en url's verwijderd ([e8af42d](https://github.com/milieuinfo/flux-web-components/commit/e8af42d147de31b2a3cd0007fa6d4089c06f7a52))
* FLUX-522 - vl-select-location - het searchStrategy attribuut wordt expliciet niet ondersteund ([4f6fe55](https://github.com/milieuinfo/flux-web-components/commit/4f6fe5524337f46452bc310e8c551b84e74283f0))
* FLUX-522 - vl-select-rich - search strategies (default / exact-and / exact-or) ([93cbbdf](https://github.com/milieuinfo/flux-web-components/commit/93cbbdfd92a4c77ec2b874b4a402f9824b4552ec))
* FLUX-523 - vl-grid - vmax bij gap variabelen vervangen door rem waarde ([2ad5fe1](https://github.com/milieuinfo/flux-web-components/commit/2ad5fe14c23a5e783d05793a1468acaaa476bcb7))
* FLUX-530 - vl-cookie-consent - de Matomo integratie is nu CSP compliant ([0d7fd70](https://github.com/milieuinfo/flux-web-components/commit/0d7fd70a51b4409865504e186c7e6d5822729236))

## [2.8.1](https://github.com/milieuinfo/flux-web-components/compare/v2.8.0...v2.8.1) (2026-01-08)


### Bug Fixes

* FLUX-396 - vl-popover - click outside handler verbeterd ([d943d1b](https://github.com/milieuinfo/flux-web-components/commit/d943d1b20c2ac5c1715535ece64968d824346309))

# [2.8.0](https://github.com/milieuinfo/flux-web-components/compare/v2.7.0...v2.8.0) (2025-12-18)


### Bug Fixes

* FLUX-368 - vl-input-field-masked - null checks toegevoegd ([008074d](https://github.com/milieuinfo/flux-web-components/commit/008074de70a461e1b824e226927ae672824dccfc))
* FLUX-371 - vl-link - cursor: pointer ingesteld voor button-as-link ([3954c65](https://github.com/milieuinfo/flux-web-components/commit/3954c6560597e1b74f829e4d78744603137a3b24))
* FLUX-374 - vl-cascader - vlLayoutStyles toegevoegd in shadow DOM ([0b6c0cd](https://github.com/milieuinfo/flux-web-components/commit/0b6c0cd96a3be419ddfc5187115841bbef6e5b65))
* web-types correcties - ze werden niet meer ge-commit in de release ([a1f5648](https://github.com/milieuinfo/flux-web-components/commit/a1f564855b9519fbf1ad461d9c07830cb735d7d5))


### Features

* FLUX-104 - vl-icon - typering en web-types verbeteringen voor de icons ([382d114](https://github.com/milieuinfo/flux-web-components/commit/382d1147550888905662acdaf43fb7684d5fa73c))
* FLUX-312 - component kwaliteit in Storybook ([af2b45a](https://github.com/milieuinfo/flux-web-components/commit/af2b45af298c2ea04bb399dfa8b5f803db81fab1))
* FLUX-316 - vl-document - vl-icon - vl-link - vl-text - WCAG contrast ratio ([189c124](https://github.com/milieuinfo/flux-web-components/commit/189c12473cb46415ef53877bc87e094d066cb1c3))
* FLUX-360 - vl-info-tile - aanklikbaarheid toegevoegd ([cff0915](https://github.com/milieuinfo/flux-web-components/commit/cff0915b0410f3a440a3f149347827558970f63a))
* FLUX-365 - vl-breadcrumb - breadcrumb items als buttons ([ff03a87](https://github.com/milieuinfo/flux-web-components/commit/ff03a8761876f1d4d42b040f0b3d88bbf84be384))
* FLUX-365 - vl-popover - WCAG - button als referentie element ([dcf4449](https://github.com/milieuinfo/flux-web-components/commit/dcf44497b1531d96c88094aff574e3f4baa3de70))
* FLUX-367 - vl-input-field-masked - custom mask toegevoegd ([896b63a](https://github.com/milieuinfo/flux-web-components/commit/896b63a36aab238275e280c6c3f1ee58cca4265d))
* FLUX-369 - vl-progress-bar - introductie component ([ae4a102](https://github.com/milieuinfo/flux-web-components/commit/ae4a102803889531e0db669a7c92c8e8300de88a))
* FLUX-369 - vl-upload-progress - introductie component ([0aa04ac](https://github.com/milieuinfo/flux-web-components/commit/0aa04ac27e1c928a9b637848037bc202c7df44ba))
* FLUX-373 - vl-step - default-open toegevoegd ([ed327d1](https://github.com/milieuinfo/flux-web-components/commit/ed327d1f9d5698e78f6c593f703125efae4582bc))
* FLUX-375 - vl-properties - no-clone attribuut ([6c82b3d](https://github.com/milieuinfo/flux-web-components/commit/6c82b3d1de4629532cf0e9e8f392a4e5cadc56cd))
* FLUX-377 - vl-checkbox - indeterminate state ([f489cf0](https://github.com/milieuinfo/flux-web-components/commit/f489cf0e34571af9bcbffe34324d236614eeb19f))
* FLUX-377 - vl-rich-data-table - selectable rich data table story ([4a8e5f5](https://github.com/milieuinfo/flux-web-components/commit/4a8e5f57b52c48ab5d17fb69e3fa3184a5ec8d1c))
* FLUX-389 - storybook verbeteringen ([f0a5ac6](https://github.com/milieuinfo/flux-web-components/commit/f0a5ac6cc2c30584207b786aa18c388dce89c3fd))
* FLUX-40 - strict mode voor alles, behalve voor de map ([d5b4c89](https://github.com/milieuinfo/flux-web-components/commit/d5b4c89bd65bf56a8820e789f972bbe2febc1d32))

# [2.7.0](https://github.com/milieuinfo/flux-web-components/compare/v2.6.0...v2.7.0) (2025-11-21)


### Bug Fixes

* FLUX-292 - vl-properties - warning verwijderd ([f86b00b](https://github.com/milieuinfo/flux-web-components/commit/f86b00b91d1dc4c8873fc8d2c0cfb261bf443c93))
* FLUX-311 - vl-functional-header - documentatie opgekuist ([0c6a638](https://github.com/milieuinfo/flux-web-components/commit/0c6a638803013575d18ccb00163fd74f5d03073d))
* FLUX-358 - vl-properties - columns layout brak uit zijn parent container ([b5b78c1](https://github.com/milieuinfo/flux-web-components/commit/b5b78c1e2e5bbfe024c85f61b3a2b04e25e3f560))


### Features

* FLUX-171 - opkuis package dependencies mbt tinymce ([9e267f4](https://github.com/milieuinfo/flux-web-components/commit/9e267f492cf40a0441cf1455b85d0b4ab03270c1))
* FLUX-184 - vl-progress-indicator - component update ([81765cf](https://github.com/milieuinfo/flux-web-components/commit/81765cf1441276890a5b013e1434e1a85499572e))
* FLUX-203 - vl-rich-data-table - fixes aan responsive layout ([85fcb5c](https://github.com/milieuinfo/flux-web-components/commit/85fcb5c56232d8936d70bed9a47d2ef16fff22aa))
* FLUX-253 - vl-select-rich - werking events verbeterd ([cd4adcf](https://github.com/milieuinfo/flux-web-components/commit/cd4adcf8abba41ab7e1deaab2ae5a5f45682e809))
* FLUX-260 - vl-progress-indicator - screenreader verbetering ([c5f2727](https://github.com/milieuinfo/flux-web-components/commit/c5f2727a26031a2786b76d5d72ef73cea7403552))
* FLUX-303 - vl-map-layer-switcher - sync layer visibility ([bd6b246](https://github.com/milieuinfo/flux-web-components/commit/bd6b2462128b49b9eab40fead19ae6ae4a3b4c8a))
* FLUX-304 - vl-map - invalid style toegevoegd voor ongeldige geometry, 'allow-invalid-geometry' attribuut en 'hasInvalidGeometries' method toegevoegd op vl-map ([04aa089](https://github.com/milieuinfo/flux-web-components/commit/04aa08976d0b43c1e25e263d6e60198e94ed5998))
* FLUX-305 - indentering aanpassing t.g.v. Storybook v9 ([9841432](https://github.com/milieuinfo/flux-web-components/commit/9841432de62ce30c761cb8d5710b15aef4d26854))
* FLUX-313 - vl-link - label documentatie ([a74c38d](https://github.com/milieuinfo/flux-web-components/commit/a74c38d2e5cfe46d9cd67a3e3d2eb5776bdf92a3))
* FLUX-334 - vl-popover - aanpassingen bij gebruik als tooltip (layout en WCAG correcties) ([e99584c](https://github.com/milieuinfo/flux-web-components/commit/e99584c7616aed741f8a271c3ae3a984df1a4e7e))
* FLUX-334 - vl-tooltip - introductie component ([9c73a9a](https://github.com/milieuinfo/flux-web-components/commit/9c73a9a185fa799eb50b2ec88a33cfc784c0e44e))
* FLUX-348 - vl-functional-header met vl-tabs documentatie uitgebreid ([9cafa0b](https://github.com/milieuinfo/flux-web-components/commit/9cafa0bf21ac36638f669270ea3a716793662518))
* FLUX-362 - fat-js 2.6.0 is beschikbaar via de cdn ([cd63fef](https://github.com/milieuinfo/flux-web-components/commit/cd63fef861bf18529e6dce5ada56f0250fc39ad2))
* FLUX-42 - test-dashboard met ReportPortal ([d4ac35a](https://github.com/milieuinfo/flux-web-components/commit/d4ac35a2c2b5994ed9efa08c20ded4c81c376feb))

# [2.6.0](https://github.com/milieuinfo/flux-web-components/compare/v2.5.0...v2.6.0) (2025-10-22)


### Bug Fixes

* FLUX-190 - vl-select-rich - component lifecycle verbeterd ([4e2317b](https://github.com/milieuinfo/flux-web-components/commit/4e2317b1fad32ee5707c9b26ac7ddf1697cc141d))
* FLUX-195 - vl-upload - drag & drop triggert het vl-input event ([efbb982](https://github.com/milieuinfo/flux-web-components/commit/efbb982d07e0a4fe862207244f103a3d126aebdf))
* FLUX-199 - vl-autocomplete - bij selectie-event wordt volledig item ontsloten ([5e8a200](https://github.com/milieuinfo/flux-web-components/commit/5e8a2007a650a5adf91ad3d7422f77ee50a7acb0))
* FLUX-248 - vl-modal - layout verbeterd ([f78d592](https://github.com/milieuinfo/flux-web-components/commit/f78d5921f70ae71030197af61306a19f74da4ffb))
* FLUX-262 - vl-datepicker - validatie werking verbeterd ([4fff915](https://github.com/milieuinfo/flux-web-components/commit/4fff9151c94c8cbae1d71b28404e719bd70c05b4))
* FLUX-266 - vl-proza-message mocking werkt nu onafhankelijk van het domein waar Storybook staat ([ba3113c](https://github.com/milieuinfo/flux-web-components/commit/ba3113cdfc1c2b7f0b95b4859f67fc4da2695632))
* FLUX-290 - vl-map-wfs-layer - url opbouw aangepast ([9a62eb2](https://github.com/milieuinfo/flux-web-components/commit/9a62eb285e4f1dc5631724e77e3ea71a61296527))
* FLUX-302 - vl-toaster - stories verbeterd voor template gebruik ([a52bd46](https://github.com/milieuinfo/flux-web-components/commit/a52bd46570399b4e2d2f21d851f512473b97cc01))
* FLUX-41 - documentatie voor stories zonder .mdx werken terug ([6ac44eb](https://github.com/milieuinfo/flux-web-components/commit/6ac44eb588b7fae023905e8cf1efba4ca1f40675))


### Features

* FLUX-116 - vlButtonStyles mixin + button layout fixes ([10c51b8](https://github.com/milieuinfo/flux-web-components/commit/10c51b82060c39918bae2588c2443f12a3961bbe))
* FLUX-165 - documentatie kleurenpalet ([5776139](https://github.com/milieuinfo/flux-web-components/commit/57761398b52f8a53eb115f47fea2995f25168014))
* FLUX-173 - prefers-reduced-motion respecteren waar mogelijk ([0ef37cd](https://github.com/milieuinfo/flux-web-components/commit/0ef37cd2611ddfd5191850f4f231d49aba4d3043))
* FLUX-180 - vl-datepicker - min-max validatie na manuele invoer ([309e646](https://github.com/milieuinfo/flux-web-components/commit/309e64626f3db341b9470ea0d46ecb72c757403e))
* FLUX-227 - vl-functional-header - back link als vl-link ([f42127f](https://github.com/milieuinfo/flux-web-components/commit/f42127fd1cc864341e4c33bc32664fd0b5889690))
* FLUX-232 - vl-accessibility - storybook documentatie uitgebreid ([b41c7e6](https://github.com/milieuinfo/flux-web-components/commit/b41c7e6256eb3c2e1f7d1e357c75a48ae31b8854))
* FLUX-275 - vl-button - combinatie ghost, error, disabled, hover blijft nu disabled stijl ([9fa28a2](https://github.com/milieuinfo/flux-web-components/commit/9fa28a25af4ab8c788189b02bd99775029577eed))
* FLUX-291 - vl-functional-header - sticky optie ([527aa44](https://github.com/milieuinfo/flux-web-components/commit/527aa4429d713e987b6a2d3443f2674d9b95a864))
* upgrade van node en semantic-release, checkout-install-and-cache stage geschrapt ([bf9ca9e](https://github.com/milieuinfo/flux-web-components/commit/bf9ca9e574d327e32985be060eabfecdcf429cf2))

# [2.5.0](https://github.com/milieuinfo/flux-web-components/compare/v2.4.0...v2.5.0) (2025-09-30)


### Features

* domg_flux@groepen.vlaanderen.be is het nieuwe email-adres ([5c76e7d](https://github.com/milieuinfo/flux-web-components/commit/5c76e7df649b6246eda76af77575a10ceecfe28a))
* FLUX-106 - vl-map - lambert-2008 opt-in ([d114239](https://github.com/milieuinfo/flux-web-components/commit/d114239c192d2d28830364e9953e91e4c81ec1f7))
* FLUX-118 - vl-visually-hidden documentatie toegevoegd aan Styles/Layout ([9798075](https://github.com/milieuinfo/flux-web-components/commit/9798075c75c37749ba856f1505e27a435f5c4ddf))
* FLUX-121 - vl-select - declaratieve options toegevoegd ([8e5beb5](https://github.com/milieuinfo/flux-web-components/commit/8e5beb54367029fa53f457a3a77cab7c308463af))
* FLUX-123 - events & React documentatie uitgebreid ([f0171be](https://github.com/milieuinfo/flux-web-components/commit/f0171be6334112e57fb3e56cd786e079f3f74d75))
* FLUX-149 - vl-pill - documentatie verbeterd ([487d000](https://github.com/milieuinfo/flux-web-components/commit/487d000a70e8653c6e127087209cb7d40192b827))
* FLUX-152 - vl-link - WCAG verbeteringen doorgevoerd ([80e47a6](https://github.com/milieuinfo/flux-web-components/commit/80e47a6bd29708b46c3b6318969aa39f9b6f6c6f))
* FLUX-153 - vl-icon - toegankelijkheid verbeteringen ([1b10a28](https://github.com/milieuinfo/flux-web-components/commit/1b10a28e7136a92fe5c5f9fa93c85adf9e79d55b))
* FLUX-154 - vl-button - toegankelijkheid verbeteringen ([dc94a7e](https://github.com/milieuinfo/flux-web-components/commit/dc94a7e82e53a91a8eebb574a9990b151257a133))
* FLUX-160 - vl-popover - toegankelijkheid verbeteringen ([9ce319f](https://github.com/milieuinfo/flux-web-components/commit/9ce319f33560f27cf6c64c4362c81520a02b9945))
* FLUX-161 - styling documentatie ([52480af](https://github.com/milieuinfo/flux-web-components/commit/52480af6e9462b7e586108123379588d9ab8721c))
* FLUX-162 - formattering helpers ([16eb1c3](https://github.com/milieuinfo/flux-web-components/commit/16eb1c3f9c377097a283f8e38a1f621b49bfee9d))
* FLUX-163 - vl-header, vl-footer, vl-functional-header richtlijnen ([a2a1b87](https://github.com/milieuinfo/flux-web-components/commit/a2a1b87f1eff1267955ab8e8ca32b95ab566cc56))
* FLUX-169 - vl-toaster - CSS verbeteringen ([e25ca64](https://github.com/milieuinfo/flux-web-components/commit/e25ca64b845c54bc47ce5b8722e53cb7839d77d8))
* FLUX-175 - vl-cookie-consent - ongeldig "owner" attribuut deed screenreader stoppen ([7b5220c](https://github.com/milieuinfo/flux-web-components/commit/7b5220c0d109f5702009168aefc432663e296c3a))
* FLUX-201 - vl-modal - size en position attributes toegevoegd ([e498315](https://github.com/milieuinfo/flux-web-components/commit/e498315c9956c5ce47d90afc562f65169ebcb81a))
* FLUX-41 - Storybook v9 ([1679896](https://github.com/milieuinfo/flux-web-components/commit/1679896e668a1e429cbddccd3c227a6ed14a562d))
* FLUX-72 - WCAG documentatie correcties ([330f6a7](https://github.com/milieuinfo/flux-web-components/commit/330f6a7e5689fe24e471442fc827fd8f9eefd8f7))
* vl-upload - documentatie uitgebreid ([68fe04e](https://github.com/milieuinfo/flux-web-components/commit/68fe04e6e924cea1803244c3ee3ebb976babe2c0))

# [2.4.0](https://github.com/milieuinfo/flux-web-components/compare/v2.3.0...v2.4.0) (2025-09-09)


### Bug Fixes

* FLUX-144 - vl-select-rich - klik wordt niet langer onderdrukt ([811e494](https://github.com/milieuinfo/flux-web-components/commit/811e4947f8e196cd7b523267481c6f66000d8519))


### Features

* aangepast jaarplan 2025 ([926f877](https://github.com/milieuinfo/flux-web-components/commit/926f877cda27540444850313dc70021b07605f98))
* de documentatie staat nu onder 'flux.omgeving.vlaanderen.be' ([72a5194](https://github.com/milieuinfo/flux-web-components/commit/72a51945028d70f25595f7ec1fa322628d1859b6))
* FLUX-126 - vl-side-navigation - hash-sync attribute vervangt has-hash-routing ([4880d3d](https://github.com/milieuinfo/flux-web-components/commit/4880d3d4ffcb5f01e85aabda901f92ad06b9c4e4))
* FLUX-143 - vl-popover - positioneringsdocumentatie uitgebreid en strategy property toegevoegd ([daab8e8](https://github.com/milieuinfo/flux-web-components/commit/daab8e869a61f34c8368604ffa7959f21a165bda))
* FLUX-155 - string literals verbeterd ([231680b](https://github.com/milieuinfo/flux-web-components/commit/231680b7c1cacda5c3c261a7fd669817cbfe07a0))
* FLUX-166 - vl-button - disabled ghost button blijft transparant ([4162cad](https://github.com/milieuinfo/flux-web-components/commit/4162cad9af48d535283dbcacccc78f6d6512dd44))
* FLUX-168 - vl-input-group - WCAG-verbeteringen toegevoegd ([6406cc5](https://github.com/milieuinfo/flux-web-components/commit/6406cc5576975d5c136a596044b13930fd385fb6))
* FLUX-72 - WCAG aanpak en documentatie ([292ee1c](https://github.com/milieuinfo/flux-web-components/commit/292ee1ca3c9092937d886fb6583bb61bfb0e5ed7))
* FLUX-99 - componenten CSP compliant gemaakt ([26e82fa](https://github.com/milieuinfo/flux-web-components/commit/26e82fab68a1204a65e2c04e1f6846a04297a451))
* FLUX-99 - CSP documentatie ([0213e61](https://github.com/milieuinfo/flux-web-components/commit/0213e619b56e65146c8336f2d97b37fdf4325f2e))

# [2.3.0](https://github.com/milieuinfo/flux-web-components/compare/v2.2.0...v2.3.0) (2025-07-30)


### Bug Fixes

* FLUX-122 - vl-toaster - werking verbeterd ([05b2729](https://github.com/milieuinfo/flux-web-components/commit/05b27293864f6fad99db0043daaaebc80a213b94))
* FLUX-125 - vl-stacked - margin-top door row-gap vervangen ([1b65064](https://github.com/milieuinfo/flux-web-components/commit/1b65064b3fe424afba3851c0bf975c44d33ee171))
* FLUX-130 - vl-properties - mix van text & element nodes wordt nu wel ondersteund ([4a81a07](https://github.com/milieuinfo/flux-web-components/commit/4a81a07c60d58b5e38c0af184c88c9ad89eacfc5))


### Features

* FLUX-100 - vl-header, vl-footer - v5 versie geïmplementeerd ([f2ebc5f](https://github.com/milieuinfo/flux-web-components/commit/f2ebc5f1b967b4c24180d55fed5cc3e2feb671fa))
* FLUX-107 - vl-functional-header - voorbeeld met tabs en back button ([1b8b8ca](https://github.com/milieuinfo/flux-web-components/commit/1b8b8ca587da392a97165cf9322c6b5b0184ac39))
* FLUX-107 - vl-info-tile - types toegevoegd: error, success, warning, alt - attribuut toegevoegd: vertical-stretch ([0f19ee2](https://github.com/milieuinfo/flux-web-components/commit/0f19ee21ba9fde08840f4f2bab48b1b3f5fbe749))
* FLUX-112 - vl-header - documentatie uitgebreid, vl-side-navigation - column classes aangepast in voorbeelden ([40c2fe3](https://github.com/milieuinfo/flux-web-components/commit/40c2fe303cb0414d81e07166c09f455ad96d1361))
* FLUX-117 - vl-select-rich - warning over DEFAULT_CLASSNAMES weggewerkt ([faad388](https://github.com/milieuinfo/flux-web-components/commit/faad388d48d0d41ea49bef6e4b0bf701ebffcf20))
* FLUX-124 - vl-table - documentatie verbeterd van de styling mogelijkheden ([72bd94e](https://github.com/milieuinfo/flux-web-components/commit/72bd94ebb529522a60c64c9d12579ef6efbc70a3))
* FLUX-131 - vl-datepicker - initial value werd genegeerd bij type "range" ([10d68d2](https://github.com/milieuinfo/flux-web-components/commit/10d68d2248fbad238f5ce7bb25417cacd82aaa69))
* FLUX-92 - vl-side-navigation - verbeteringen mobiele versie ([ddfb461](https://github.com/milieuinfo/flux-web-components/commit/ddfb461227243638b4bd1219bfd0a62e2bcf99ba))
* FLUX-93 - vl-autocomplete - accessibility en documentatie verbeteringen ([80a854e](https://github.com/milieuinfo/flux-web-components/commit/80a854e48e8055e20312b334f3fa94507eb3959d))
* FLUX-94 - WCAG verbeteringen ([7b42f05](https://github.com/milieuinfo/flux-web-components/commit/7b42f0537ad4da7158b54c02dad77371df3eedbe))

# [2.2.0](https://github.com/milieuinfo/flux-web-components/compare/v2.1.0...v2.2.0) (2025-07-03)


### Bug Fixes

* FLUX-70 - flux ipv uig ([7435b4d](https://github.com/milieuinfo/flux-web-components/commit/7435b4d02a3838af4fffe9f327b885814eadb635))
* FLUX-89 - vl-side-navigation - link tussen content en links hersteld ([008e28e](https://github.com/milieuinfo/flux-web-components/commit/008e28eea17124f6d2064701bdf4f1aa5a2af81a))
* FLUX-91 - vl-content-block - box-sizing gefixt ([b86e28f](https://github.com/milieuinfo/flux-web-components/commit/b86e28f82f0040e04492f2339dbcf86fcb112058))
* FLUX-91 - vl-side-navigation - vlLegacyStyles toegevoegd ([a29f5a2](https://github.com/milieuinfo/flux-web-components/commit/a29f5a21ebd628d7b39150efbdb2ff600e7fcce5))


### Features

* FLUX-76 - vl-info-tile - icon attribuut, icon-as-badge attribuut en badge slot toegevoegd en footer slot gedocumenteerd ([d38faec](https://github.com/milieuinfo/flux-web-components/commit/d38faec33f1d8bb761deb5d6791f34baedd82e87))
* FLUX-77 - vl-select-rich - choices.js bijgewerkt ([b230ad3](https://github.com/milieuinfo/flux-web-components/commit/b230ad36854bbcab2e2b2f367f1c986c3efd4e21))
* FLUX-80 - vl-select - werking van initiële opties verbeterd ([f8314c4](https://github.com/milieuinfo/flux-web-components/commit/f8314c427a9c955cd9aebf21b13b993e919ab40a))
* FLUX-81 - vl-form-next - introductie setFormData() functie om form data in te stellen ([c7405bf](https://github.com/milieuinfo/flux-web-components/commit/c7405bf020fe6c2f12af47b6e504d167c299ba13))
* FLUX-85 - v2 migratie documentatie en FAQs toegevoegd ([5b1724f](https://github.com/milieuinfo/flux-web-components/commit/5b1724f9aa55fadde1702580407060015c0bc853))
* FLUX-90 - vl-cookie-statement - vl-accessibility - geneste vl-content-block verwijderd ([a16461c](https://github.com/milieuinfo/flux-web-components/commit/a16461c1f4e352d0f82d862165163e212200f4c2))

# [2.1.0](https://github.com/milieuinfo/flux-web-components/compare/v2.0.2...v2.1.0) (2025-06-18)


### Bug Fixes

* FLUX-75 - vl-rich-data - escape functionaliteit verbeterd ([3cdd68d](https://github.com/milieuinfo/flux-web-components/commit/3cdd68d01e456a151bb18b4bd623cc8d4fbabd67))


### Features

* FLUX-70 - flux ipv uigov ([da09c25](https://github.com/milieuinfo/flux-web-components/commit/da09c25de18b849e6a82eceffef07b03b6775ed9))
* FLUX-73 - vl-select-rich - oplossing voor keydown broncode in html ([ed87be7](https://github.com/milieuinfo/flux-web-components/commit/ed87be7bc987fce2e7b9bc137c9b1caaea133fdf))
* FLUX-74 - vl-content-block / vl-functional-header - voorbeelden van een volledige breedte layout toegevoegd ([a420643](https://github.com/milieuinfo/flux-web-components/commit/a42064359e68ea6005960353bd5d65a7678da185))
* FLUX-83 - vl-rich-data / vl-rich-data-table - "filter-max-width" attribuut toegevoegd ([b211c93](https://github.com/milieuinfo/flux-web-components/commit/b211c934285b61fdd4cd68a629367d2a48ea3b89))
* FLUX-84 - vl-rich-data-table - "zebra" en "flux-zebra" attributen toegevoegd ([7f217f8](https://github.com/milieuinfo/flux-web-components/commit/7f217f8ce4bdf110b5ac3ff9c1f634ae830d1814))
* readme uitgebreid met Storybook v2 ([aecafbc](https://github.com/milieuinfo/flux-web-components/commit/aecafbc012cd99d032c1f7375cbc2277a2970050))

## [2.0.2](https://github.com/milieuinfo/uigov-web-components/compare/v2.0.1...v2.0.2) (2025-06-12)


### Bug Fixes

* 'next' zat nog op verschillende plaatsen in variabele namen en zo ([39ab693](https://github.com/milieuinfo/uigov-web-components/commit/39ab693d6264cda897569a411cb718b425d2ac3c))
* legacyCore en legacyBreakpoint enkel registreren op legacy componenten ([916d81d](https://github.com/milieuinfo/uigov-web-components/commit/916d81da46c012673b83ce979b027b16d9fc7333))

## [2.0.1](https://github.com/milieuinfo/uigov-web-components/compare/v2.0.0...v2.0.1) (2025-06-12)


### Bug Fixes

* vl.util.each ontbrak at run-time ([d62a433](https://github.com/milieuinfo/uigov-web-components/commit/d62a4330280f66e143b11b454c782ab43eb7c833))

# [2.0.0](https://github.com/milieuinfo/uigov-web-components/compare/v1.48.2...v2.0.0) (2025-06-06)


### Bug Fixes

* UIG-3296 - ontbrekende reset styles toegevoegd ([cbc5bb9](https://github.com/milieuinfo/uigov-web-components/commit/cbc5bb9bc7b5a547c97271a1dde780c698e90d9e))
* UIG-3296 - vl-functional-header - reset styles toegevoegd ([17f09bf](https://github.com/milieuinfo/uigov-web-components/commit/17f09bfc2894d0b10bcd43552097bb58b5ca6bb8))
* UIG-3302 - resterende -next componenten & is-elementen weggewerkt in storybook ([4b162d0](https://github.com/milieuinfo/uigov-web-components/commit/4b162d0ab5e35c5f02528ea6f8bd0aac378bab6d))


### Features

* UIG-2811 - [@ts-ignore](https://github.com/ts-ignore) toegevoegd om fouten bij het opstarten van de component testen te vermijden ([bda3598](https://github.com/milieuinfo/uigov-web-components/commit/bda359853c42a4fb631a78abf142049926baa036))
* UIG-2811 - BaseElementOfType(HTMLElement) vervangen door BaseHTMLElement ([ad96917](https://github.com/milieuinfo/uigov-web-components/commit/ad9691792839ded3a78b35f5c886f39c3b67b102))
* UIG-2811 - define functie is verwijderd ([3e38a30](https://github.com/milieuinfo/uigov-web-components/commit/3e38a3030bbb9ac3b9f8b1a1ca75ed3dab1e058d))
* UIG-3056 - aanpassingen aan de module structuur ([e714edf](https://github.com/milieuinfo/uigov-web-components/commit/e714edf38bd40cf311a9eeb97b78710b5f92c82d))
* UIG-3185 - componenten geschrapt ([4359877](https://github.com/milieuinfo/uigov-web-components/commit/435987787aca103be57f23a7954778618a93b6fe))
* UIG-3230 - data-vl-prefix geschrapt ([004d59c](https://github.com/milieuinfo/uigov-web-components/commit/004d59c9d588cb7f51be096f5acf4b0fdd0f7c72))
* UIG-3231 - vl-grid, vl-section - documentatie verbeterd ([65572f9](https://github.com/milieuinfo/uigov-web-components/commit/65572f9ba7bec0b1d54e359f07a6a2a3507065f2))
* UIG-3232 - elementen geschrapt ([39643f4](https://github.com/milieuinfo/uigov-web-components/commit/39643f4c17dca63474a7ed03990f59c6858954d1))
* UIG-3233 - -next suffix verwijderd ([7740b19](https://github.com/milieuinfo/uigov-web-components/commit/7740b197e3354af66d7b9bdf497c922ade5b83ab))
* UIG-3257 - v2 storybook documentatie aangepast ([2b4d4e5](https://github.com/milieuinfo/uigov-web-components/commit/2b4d4e519b7d1b52348b37a3aa9c8b105db5eeb4))
* UIG-3260 - styles verwijderd uit vl-elements.uig-css.ts ([4e00a17](https://github.com/milieuinfo/uigov-web-components/commit/4e00a17c2f483f999143de672a97202b5fdee4f1))
* UIG-3269 - module verbeteringen ([c97731f](https://github.com/milieuinfo/uigov-web-components/commit/c97731f6b9e200cc8a5684107be5f285b670c5f8))
* UIG-3270 - circulaire dependencies verbeterd ([c9af8f4](https://github.com/milieuinfo/uigov-web-components/commit/c9af8f4fade90fcfdcf2dfe4a183c29ae6c136d4))
* UIG-3271 - DV libraries weggewerkt ([23398db](https://github.com/milieuinfo/uigov-web-components/commit/23398db50417d2381b6c8050ef9f9ab29f0ee00b))
* UIG-3273 - code formattering uitgevoerd op alle .ts, .js, .css en .json bestanden ([c00a70b](https://github.com/milieuinfo/uigov-web-components/commit/c00a70b9332ae5b255f3e7246cc5d72b225eaff6))
* UIG-3274 - ongebruikte npm dependencies verwijderd ([84769f1](https://github.com/milieuinfo/uigov-web-components/commit/84769f1f744a6b8305732fda7a7388afabaeb5f5))
* UIG-3275 - legacy en next global-styles samengevoegd ([9a479bf](https://github.com/milieuinfo/uigov-web-components/commit/9a479bfbdb5f1705bca271263e21a4226ddfa758))
* UIG-3280 - flux ipv uig of vlux ([748e83e](https://github.com/milieuinfo/uigov-web-components/commit/748e83e3bc227bc7618f80b98a258be4f483b374))
* UIG-3281 - nieuwe module en package structuur ([b4da90d](https://github.com/milieuinfo/uigov-web-components/commit/b4da90d982d73a45f040e20eb6a9aec35d681bdf))
* UIG-3283 - vl-form-message ipv vl-error-message ([de95121](https://github.com/milieuinfo/uigov-web-components/commit/de9512178b0dda4092e6bcc026b88bbbdd15d7f1))
* UIG-3285 - correcties om de npm packages en fat-lib af te nemen ([5a0ff75](https://github.com/milieuinfo/uigov-web-components/commit/5a0ff757ab7eb874a446cdacbc41408edf83210b))
* UIG-3285 - package afname via de consumer-app ([c5ebad8](https://github.com/milieuinfo/uigov-web-components/commit/c5ebad8199fd8b72facf9591442e9aa5d768e5dc))
* UIG-3286 - vl-progress-indicator ipv vl-progress-bar ([0e48dcf](https://github.com/milieuinfo/uigov-web-components/commit/0e48dcfb9803970b8ea2a817ebd447be98418cf9))
* UIG-3297 - correctie Storybook documentatie ([a14a6a0](https://github.com/milieuinfo/uigov-web-components/commit/a14a6a0429141d0beaacd933959f393b8eab35d4))
* UIG-3299 - layoutStyles ontsloten ([edd176f](https://github.com/milieuinfo/uigov-web-components/commit/edd176f5f6c7271628a665ed8b20cae67e52c378))
* UIG-3304 - storybook verbeteringen, button-pill verwijderd ([2ddf057](https://github.com/milieuinfo/uigov-web-components/commit/2ddf057a466bf98dd534ae511bf5ff70756eecf8))


### BREAKING CHANGES

* start van v2

## [1.48.2](https://github.com/milieuinfo/uigov-web-components/compare/v1.48.1...v1.48.2) (2025-05-28)


### Bug Fixes

* chunk load error in de Cypress component testen ([bf80bb1](https://github.com/milieuinfo/uigov-web-components/commit/bf80bb1898b8604534cca45f63975c51aabf3501))
* UIG-3301 - vl-properties-next - collapsed-styling in mobile view verbeterd ([5d2026c](https://github.com/milieuinfo/uigov-web-components/commit/5d2026c4507621dbb415f2af04606c92e8f36e0b))

## [1.48.1](https://github.com/milieuinfo/uigov-web-components/compare/v1.48.0...v1.48.1) (2025-05-22)


### Bug Fixes

* UIG-3288 - vl-upload-next - chunking parameter werd genegeerd ([71fd583](https://github.com/milieuinfo/uigov-web-components/commit/71fd58337767b1665483aa7bb3b236c819fd13ce))
* UIG-3290 - vl-properties-next - container query verwijderd ([f0e9da5](https://github.com/milieuinfo/uigov-web-components/commit/f0e9da53fc6abb50755ce9828815b096719e365a))
* UIG-3291 - vl-button-next - "gap" waarde werd niet toegepast op cta-link ([3cc25ab](https://github.com/milieuinfo/uigov-web-components/commit/3cc25abc4b9dcd527e5304c1bfcb925762283d2e))
* UIG-3292 - is="vl-elements" weggewerkt ([594dfca](https://github.com/milieuinfo/uigov-web-components/commit/594dfca1a27b750333df7d087da4bf4a1522fd65))
* UIG-3295 - vl-toaster-next - toaster stories verbeterd ([dcecf50](https://github.com/milieuinfo/uigov-web-components/commit/dcecf5096a932ce2719f0bab2e77b5d9b7f9ec5e))

# [1.48.0](https://github.com/milieuinfo/uigov-web-components/compare/v1.47.0...v1.48.0) (2025-05-15)


### Features

* UIG-3125 - vl-info-tile - fix voor centreren en toevoeging van size ([98980a1](https://github.com/milieuinfo/uigov-web-components/commit/98980a1cdac75360ceb4335563bd1223e2212b50))
* UIG-3210 - vl-map - fix coordinaten definitie registratie en laag volgorde ([3c1fb1b](https://github.com/milieuinfo/uigov-web-components/commit/3c1fb1b2242aa3a0af09bd66aa27418d21613245))
* UIG-3246 - vl-map-action-control - optie toegevoegd om te activeren bij eerste render ([5a5aeb5](https://github.com/milieuinfo/uigov-web-components/commit/5a5aeb5867d635dc8dada813f2550fb980612d4f))
* UIG-3287 - vl-properties-next - collapsed werking verbeterd ([1f95be4](https://github.com/milieuinfo/uigov-web-components/commit/1f95be4f7e002c27049a98c86436392b4f810839))

# [1.47.0](https://github.com/milieuinfo/uigov-web-components/compare/v1.46.1...v1.47.0) (2025-04-30)


### Bug Fixes

* UIG-3248 - vl-textarea-next - enter triggert geen submit meer ([95bd219](https://github.com/milieuinfo/uigov-web-components/commit/95bd219adcafb0dca1e6ec5f1b773076c7b22de6))
* UIG-3272 - vl-table-next - barrel file toegevoegd ([d090c57](https://github.com/milieuinfo/uigov-web-components/commit/d090c57187e3e673030ca0e95fbf7f493d560731))
* UIG-3277 - vl-form-label-next - label overschrijft default slot content ([c99bc13](https://github.com/milieuinfo/uigov-web-components/commit/c99bc133ba2bd52997db92c09ccc39a3e0ca126c))
* UIG-3278 - vl-rich-data - column verhouding van filter en content rechtgezet ([674a89a](https://github.com/milieuinfo/uigov-web-components/commit/674a89a4ad37b34b22beeb2b80fd2c5dd738f09a))
* UIG-3284 - vl-properties-next - column--full-width werking verbeterd ([86295b9](https://github.com/milieuinfo/uigov-web-components/commit/86295b9ff734cfa122cdd896183097dae4662753))


### Features

* UIG-3217 - Foute CSS rendering opgelost voor styles in array ([42bc81f](https://github.com/milieuinfo/uigov-web-components/commit/42bc81fdb5ea8ffcc1a067d139aad00ee754717d))
* UIG-3239 - form layout inconsistenties weggewerkt ([9712def](https://github.com/milieuinfo/uigov-web-components/commit/9712defdb5f1e3e239ffeb127c2e1d5b46499634))
* UIG-3241 - vl-proza-message-preloader - preload() functie publiek gemaakt ([977c9d1](https://github.com/milieuinfo/uigov-web-components/commit/977c9d181f0e1e4dbcc85418c863664f9e36f898))
* UIG-3254 - vl-side-navigation - toggle sub component verbeterd ([218eff7](https://github.com/milieuinfo/uigov-web-components/commit/218eff7cb48ef018adcde5d937936ee4cbfc5224))
* UIG-3265 - overblijvende elementen weggewerkt ([b0eb6ab](https://github.com/milieuinfo/uigov-web-components/commit/b0eb6abb43c97417b2f50da5adf91650e92d93d2))
* UIG-3268 - vl-code-preview - verwijdering gedocumenteerd ([52d8abd](https://github.com/milieuinfo/uigov-web-components/commit/52d8abd4998e8003ead49cd85c159e815beed71a))

## [1.46.1](https://github.com/milieuinfo/uigov-web-components/compare/v1.46.0...v1.46.1) (2025-04-14)


### Bug Fixes

* UIG-3256 - vl-properties - styling verbeteringen ([836d410](https://github.com/milieuinfo/uigov-web-components/commit/836d4101a68c54660b94ec84928514e7ec3e2a01))
* UIG-3261 - vl-http-error-message - afbeelding layout verbeterd ([d960392](https://github.com/milieuinfo/uigov-web-components/commit/d9603921a187e31b88af366f36502dd99c1df85e))
* UIG-3262 - vl-search - icon & input css selectors bijgewerkt ([abde5ff](https://github.com/milieuinfo/uigov-web-components/commit/abde5ffc35b1f0d8d52ca7ba28886d99bb4e4618))
* UIG-3263 - vl-side-sheet - vl-content-block min-width rechtgezet ([1e277ef](https://github.com/milieuinfo/uigov-web-components/commit/1e277ef1e0fda8420ad414040cded79bf704b446))
* UIG-3266 - vl-alert - close-icon zichtbaar gemaakt ([e9f7e32](https://github.com/milieuinfo/uigov-web-components/commit/e9f7e327a7c473cd3c02d43b3936aefa27951abd))

# [1.46.0](https://github.com/milieuinfo/uigov-web-components/compare/v1.45.0...v1.46.0) (2025-04-04)


### Bug Fixes

* UIG-3242 - elementen wegwerken uit vl-side-sheet.component.ts ([00e8295](https://github.com/milieuinfo/uigov-web-components/commit/00e82956f13471a064f4d3de3f0103f636dc3f8c))
* UIG-3244 - vl-side-navigation - scroll testen verbeterd ([b8ed780](https://github.com/milieuinfo/uigov-web-components/commit/b8ed78003264fe7e55f0c43ed3643cc01711bfc9))
* UIG-3245 - vl-side-navigation - selector uitgebreid met `vl-section` in scrollspy.lib ([c002fc3](https://github.com/milieuinfo/uigov-web-components/commit/c002fc3859f50829805ecfab002e0a5be78c1968))
* vl-datepicker - skippen van onstabiele test ([1cce331](https://github.com/milieuinfo/uigov-web-components/commit/1cce33145f198e23303679aa748fc6dc30cead5c))
* vl-functional-header - onderlijning van de link in de titel rechtgezet ([63f5e9b](https://github.com/milieuinfo/uigov-web-components/commit/63f5e9b0221d9b53892bdc594e5f3850642778c6))
* vl-select - value public gemaakt, wordt in testen aangesproken en veroorzaakte console fouten ([ba3b4bf](https://github.com/milieuinfo/uigov-web-components/commit/ba3b4bf07c5be484d94baf27b6a0f274a0039496))


### Features

* UIG-3104 - vl-functional-header - voorbeelden toegevoegd met vl-button en vl-search ([8a38733](https://github.com/milieuinfo/uigov-web-components/commit/8a3873322b01dac5a8a96d95888ce67b6b73d1d5))
* UIG-3191 - aanpassingen in `common`-artifact ivm wegwerken elementen ([3fafca9](https://github.com/milieuinfo/uigov-web-components/commit/3fafca9f6a868732f8916aca3fbc1930ece588bd))
* UIG-3191 - elementen weggewerkt in `components`-artifact ([039bce2](https://github.com/milieuinfo/uigov-web-components/commit/039bce28561f56da2e2be587a200a442eff4029b))
* UIG-3191 - elementen weggewerkt in `form`-artifact ([54c559a](https://github.com/milieuinfo/uigov-web-components/commit/54c559a498fcd546c8f9756bc2990ec64ad14f84))
* UIG-3191 - elementen weggewerkt in apps-folder ([d77e0f6](https://github.com/milieuinfo/uigov-web-components/commit/d77e0f61ec98971a76fa733f100251e866974763))
* UIG-3191 - elementen weggewerkt uit `integration` (vl-popover-menu-accordion) ([b22cf11](https://github.com/milieuinfo/uigov-web-components/commit/b22cf110a74604993a113058d3e485a3080582bb))
* UIG-3191 - elementen wegwerken in `map`-artifact ([71cb72e](https://github.com/milieuinfo/uigov-web-components/commit/71cb72e76a1847de5a1c87371006d55c127258e8))
* UIG-3191 - elementen wegwerken in `sections`-artifact ([b2063ad](https://github.com/milieuinfo/uigov-web-components/commit/b2063adab92392b8b14a842ee00a19945e628eb9))
* UIG-3206 - documentatie updates voor bijdragers ([f202f77](https://github.com/milieuinfo/uigov-web-components/commit/f202f7772ce688d1961a940797b7a5a2a82408f6))
* UIG-3209 - vl-content-block - introductie component ([9f5b55d](https://github.com/milieuinfo/uigov-web-components/commit/9f5b55df0d3db71d082c53c1c2d30eba2a62ff53))
* UIG-3214 - vl-select - placeholder blijft behouden na dynamisch toevoegen van opties ([68fdca7](https://github.com/milieuinfo/uigov-web-components/commit/68fdca768bf8604fc3952237d301acf89776e442))
* UIG-3220 - vl-select-location - introductie component ([6f082ae](https://github.com/milieuinfo/uigov-web-components/commit/6f082aedc51439e433445dabe26e7bd6f6159e4c))
* UIG-3223 - vl-button - consistentere witruimte rond icoon ([6d24aef](https://github.com/milieuinfo/uigov-web-components/commit/6d24aef41ca186fc4be1676bc0eb084d26a356b8))
* UIG-3225 - vl-group - bij `vl-group--baseline` worden links met icoon nu ook op de baseline uitgelijnd ([fc407ee](https://github.com/milieuinfo/uigov-web-components/commit/fc407eeccec9e7a38aa53117ae583ff3a0c8190e))
* UIG-3226 - vl-group - bij vl-group--column verbeteringen ([8ee86b8](https://github.com/milieuinfo/uigov-web-components/commit/8ee86b82879d44b5ab21af21f1a0c9e701fb81ee))
* UIG-3234 - vl-form-label - default slot toegevoegd ([680ba25](https://github.com/milieuinfo/uigov-web-components/commit/680ba254cb62e01a62d94406135da994ce34f172))
* UIG-3236 - vl-properties - is="vl-properties-list" weggewerkt, omgezet naar <vl-properties> ([58e244e](https://github.com/milieuinfo/uigov-web-components/commit/58e244e5e3afb9f0fdd6b8859bc9da9986affb15))
* UIG-3238 - vl-grid - vl-grid vervangt .vl-from-grid en is="vl-form-grid" ([13bcd0b](https://github.com/milieuinfo/uigov-web-components/commit/13bcd0b9f68d1b6f422167969a1dd2f0070679cd))
* UIG-3240 - vl-error-message - documentatie dat vl-http-XXX-message geschrapt wordt in v2 ([9f35f90](https://github.com/milieuinfo/uigov-web-components/commit/9f35f9046ac668a8c5546529403fb97911a5f14e))
* UIG-3243 - vl-table, vl-side-navigation - styles registratie verbeterd ([ecf6b9a](https://github.com/milieuinfo/uigov-web-components/commit/ecf6b9a83ff03bf5ce97f42da9e780e569c90900))
* UIG-3247 - GlobalStyles - voorziening om globaal custom-css te zetten ([a86c3a9](https://github.com/milieuinfo/uigov-web-components/commit/a86c3a95263e843af6dc64b5ec9ba1638e3cf5d8))
* UIG-3249 - vl-reset.css.ts - introductie ([238689c](https://github.com/milieuinfo/uigov-web-components/commit/238689ce6cb724cb3fc06fdb2d764eb694c2224a))
* UIG-3253 - vl-tab-section - grid-dependency weggewerkt ([e11dbbc](https://github.com/milieuinfo/uigov-web-components/commit/e11dbbc054f949e1a752ec47f8738564307aa41c))

# [1.45.0](https://github.com/milieuinfo/uigov-web-components/compare/v1.44.0...v1.45.0) (2025-03-14)


### Bug Fixes

* UIG-2929 - vl-search-filter - footer styling rechtgezet ([ed99ee7](https://github.com/milieuinfo/uigov-web-components/commit/ed99ee7de5c22c12b19a3372dd0069dc12f6fe54))
* UIG-3218 - Storybook - 'Show Code' was gebroken door onnodige package upgrades ([746b5ac](https://github.com/milieuinfo/uigov-web-components/commit/746b5ac0e36b5884e94612ee6c77c454e306f5cc))
* UIG-3222 - vl-error-message - pre-line wordt nu enkel met attribuut gestuurd ([00c2847](https://github.com/milieuinfo/uigov-web-components/commit/00c2847d30a3493550ca893d6b5c2e5a965eeee2))


### Features

* UIG-2868 - form - form-validation documentatie bijgewerkt ([3521905](https://github.com/milieuinfo/uigov-web-components/commit/352190567eb1778345b8c9a13f3aa647d5da144c))
* UIG-2868 - vl-form-demo - WCAG verbeteringen doorgevoerd ([b256c95](https://github.com/milieuinfo/uigov-web-components/commit/b256c953528a06f42422aa9a546482fa2dbd9fb7))
* UIG-3074 - vl-checkbox - WCAG verbeteringen doorgevoerd ([4cbeb4c](https://github.com/milieuinfo/uigov-web-components/commit/4cbeb4c33a9d786c2ba0dbd5cb87fb8a32c55107))
* UIG-3075 - vl-form-control - aria-description van de form-control wordt nu aangepast op basis van de foutboodschap ([d0757d6](https://github.com/milieuinfo/uigov-web-components/commit/d0757d6487a5059481421123becee170da20393d))
* UIG-3077, UIG-3076 - vl-input-field, vl-input-field-masked - WCAG verbeteringen doorgevoerd ([2591f81](https://github.com/milieuinfo/uigov-web-components/commit/2591f811676d19fcffe9a82bcd4d3408a4d0123b))
* UIG-3078 - vl-radio-group - WCAG verbeteringen doorgevoerd ([83fdfe3](https://github.com/milieuinfo/uigov-web-components/commit/83fdfe3d86db2d3b6efad79b03d1cfb8092f0056))
* UIG-3080 - vl-select, vl-select-rich - WCAG verbeteringen doorgevoerd ([7b0b779](https://github.com/milieuinfo/uigov-web-components/commit/7b0b779b3b9ef62e6880fbe7d3e6feec66cb4650))
* UIG-3081 - vl-textarea - WCAG verbeteringen doorgevoerd ([c22d331](https://github.com/milieuinfo/uigov-web-components/commit/c22d3311c0166f86eb347b65030a4d68bc7acf2f))
* UIG-3082 - vl-upload - WCAG verbeteringen doorgevoerd ([0db92bb](https://github.com/milieuinfo/uigov-web-components/commit/0db92bb8637d3ae84eccb9a5257cf5e59aadf873))
* UIG-3084 - vl-datepicker - WCAG verbeteringen doorgevoerd ([f2a6926](https://github.com/milieuinfo/uigov-web-components/commit/f2a692684089a7da67bde7db941a76cfd9189240))
* UIG-3097 - vl-textarea-rich - WCAG verbeteringen doorgevoerd ([9fac920](https://github.com/milieuinfo/uigov-web-components/commit/9fac920c8dc1acab62ef79a453759a1d4fb9840a))
* UIG-3141 - vl-map - het selectiekader is terug zichtbaar bij de delete action ([6aa526d](https://github.com/milieuinfo/uigov-web-components/commit/6aa526d3879d3aa6bed7607b797f30127d4b91a7))
* UIG-3150 - vl-info-tile - extra slot toegevoegd voor menu ([a823d08](https://github.com/milieuinfo/uigov-web-components/commit/a823d0896a4735743e409206d32de0f0e200ea48))
* UIG-3151 - vl-select - ellipsis toegevoegd bij lange opties ([12a9ce8](https://github.com/milieuinfo/uigov-web-components/commit/12a9ce827b29d70b123ffd67b1b3b1b996cd986c))
* UIG-3164 - vl-upload - upload progress event & callback voorzien ([3c6f13b](https://github.com/milieuinfo/uigov-web-components/commit/3c6f13b931f86e36f7d4d566ec1fb4d525174548))
* UIG-3184 - vl-datepicker - automatische positionering hersteld en extra attributen "position" en "static" ([f4b6c03](https://github.com/milieuinfo/uigov-web-components/commit/f4b6c03433edff4b7aa7b5adeaaeb9c4eea2003f))
* UIG-3208 - vl-search-filter - Escape functionaliteit verplaatst naar vl-rich-data ([f3c2914](https://github.com/milieuinfo/uigov-web-components/commit/f3c29147f9faa72189fdb34ac771a55307b63ca9))
* UIG-3211 - vl-tab - introductie naïeve next component (wegwerken elementen) ([14b3573](https://github.com/milieuinfo/uigov-web-components/commit/14b35737336faf8a7fb2b93b000f45f30a5ff7ff))
* UIG-3212 - vl-button - ghost variant aangemaakt ([dc05789](https://github.com/milieuinfo/uigov-web-components/commit/dc057899feb80d03f9dcdc7ad3d11da504a7945d))
* UIG-3219 - vl-pill - is="vl-button-pill" is nu <vl-pill clickable> ([73348d8](https://github.com/milieuinfo/uigov-web-components/commit/73348d8e0d845f23f2c09ce3ac1b2c410e286695))

# [1.44.0](https://github.com/milieuinfo/uigov-web-components/compare/v1.43.1...v1.44.0) (2025-02-19)


### Bug Fixes

* .only vergetelheid verwijderd in test bestanden ([bdf422b](https://github.com/milieuinfo/uigov-web-components/commit/bdf422baca30786bbb7d008627bc24a847989a1b))


### Features

* UIG-3142 - vl-select-richt - pijltjestoetsen veroorzaakten een tab-wissel bij integratie in de vl-tabs ([43787e6](https://github.com/milieuinfo/uigov-web-components/commit/43787e65a0160490e7b353c88ddd04a4babe8007))
* UIG-3144 - vl-map - map disposen in disconnectedCallback ([85bbd07](https://github.com/milieuinfo/uigov-web-components/commit/85bbd077353c4f0c993d2db11590d85e3c434981))
* UIG-3147 - vl-group - `.vl-group--baseline` uitlijning toegevoegd ([43fe6c1](https://github.com/milieuinfo/uigov-web-components/commit/43fe6c116bc8053afc1f00aec662bb686c8d89d3))
* UIG-3148 - vl-popover - styling volgens DV, ondersteuning voor action-list dividers ([c2f3d6c](https://github.com/milieuinfo/uigov-web-components/commit/c2f3d6c433778c946bab287f4a05683bc9e004f6))
* UIG-3156 - vl-modal - sluiten adhv 'Escape' key verbeterd ([d9d5790](https://github.com/milieuinfo/uigov-web-components/commit/d9d5790f9780d131f05fe16906fcca0c65ba8da3))
* UIG-3168 - vl-button - loading state hoogte verbeterd ([323b2a3](https://github.com/milieuinfo/uigov-web-components/commit/323b2a32acfe8af11ab1df68153ac504df18b66b))
* UIG-3178 - vl-toaster - gebruikt nu z-index waarde uit DV ([aa11513](https://github.com/milieuinfo/uigov-web-components/commit/aa11513097c14fb307af300236ae6758fb3a43d4))
* UIG-3179 - vl-modal - vl-action-group vervangen door vl-group ([84ac67b](https://github.com/milieuinfo/uigov-web-components/commit/84ac67b46cba82f123dabd71b35a858b17863955))
* UIG-3190 - vl-tabs - vl-click event bij tab klik ([aeafe92](https://github.com/milieuinfo/uigov-web-components/commit/aeafe92be32388ec9b0515a51bdb6194f10f0894))
* UIG-3192 - vl-button - gebruik van vl-toggle-button vervangen door vl-button ([99657f6](https://github.com/milieuinfo/uigov-web-components/commit/99657f6172da09201e4395dcce2f9a9dbc105363))
* UIG-3196 - vl-accessibility - vl-visually-hidden css introductie ([6708990](https://github.com/milieuinfo/uigov-web-components/commit/670899000ba68d5447d6fafeebf5ad73f452f98f))
* UIG-3198 - vl-color-raw - consistente kleur variabelen ([2d31d67](https://github.com/milieuinfo/uigov-web-components/commit/2d31d67acb88c4a0efa98c3ec05f39664e936c77))
* UIG-3199 - vl-button, vl-link - icon-placement verbeteringen doorgevoerd ([df607b6](https://github.com/milieuinfo/uigov-web-components/commit/df607b6d38d318e97b7d46fd0347794ccbc873d4))
* UIG-3201 - vl-error-message - mogelijkheid meerdere lijnen toegevoegd ([ece7bc1](https://github.com/milieuinfo/uigov-web-components/commit/ece7bc1072691ea8678880b74b314e0404dfdd94))
* UIG-3204 - qlik componenten volledig verwijderd ([2329ff6](https://github.com/milieuinfo/uigov-web-components/commit/2329ff63b3bb5e9a9eb5844cb917392d49720245))

## [1.43.1](https://github.com/milieuinfo/uigov-web-components/compare/v1.43.0...v1.43.1) (2025-01-27)


### Bug Fixes

* UIG-3195 - vl-upload - vl-initialised event timing verbeterd ([b174420](https://github.com/milieuinfo/uigov-web-components/commit/b174420a53aedfd50a7a1e11fa643c9e6999c114))
* UIG-3197 - vl-rich-data - body scroll probleem opgelost in context van search-filter ([344449c](https://github.com/milieuinfo/uigov-web-components/commit/344449cb9164f150f2b19d17562e28d54f95628b))

# [1.43.0](https://github.com/milieuinfo/uigov-web-components/compare/v1.42.0...v1.43.0) (2025-01-24)


### Bug Fixes

* er faalde een Jest test door raw-loader ([c8d5023](https://github.com/milieuinfo/uigov-web-components/commit/c8d50230f441c340628fcf5417bdf290cd8c860b))
* UIG-3120 - vl-select - placeholder werking verbeterd ([48c75fb](https://github.com/milieuinfo/uigov-web-components/commit/48c75fbf9de2f016747c6ea2e6f8f6d2fbd4afd5))
* UIG-3183 - vl-upload - name attribuut stelt nu ook paramName in ([606b425](https://github.com/milieuinfo/uigov-web-components/commit/606b425183ee095a0450a2d39ee488e946418b34))
* vl-map-search - test faalde door bounding box wijziging van Antwerpen (gemeente fusie) ([574ac20](https://github.com/milieuinfo/uigov-web-components/commit/574ac202d3852342ffbd5fc96dd7fa56efcc721d))


### Features

* UIG-2910 - vl-table - introductie component ([318c6b9](https://github.com/milieuinfo/uigov-web-components/commit/318c6b9cd760c10b046f4bf3c3307b7703ab2a0c))
* UIG-2929 - vl-search-filter - introductie component ([fc9e541](https://github.com/milieuinfo/uigov-web-components/commit/fc9e5416d99045c7d607afe1da2dd6986150536e))
* UIG-2930 - search-result - introductie component ([35ceae6](https://github.com/milieuinfo/uigov-web-components/commit/35ceae6ca4b1e2a4eea362c724d3e596faca57ec))
* UIG-2932 - vl-side-navigation - introductie component ([42551d7](https://github.com/milieuinfo/uigov-web-components/commit/42551d764ad746af033262e3ee98fd47f11c6aba))
* UIG-3071 - vl-toaster - introductie component ([8ffc145](https://github.com/milieuinfo/uigov-web-components/commit/8ffc1451392ae7af4f3e1363ca621ecefb59f8a7))
* UIG-3123 - vl-title, vl-form-label - styling stuurbaar gemaakt ([abeaf1c](https://github.com/milieuinfo/uigov-web-components/commit/abeaf1c3c2d0bfb7cfffb8c9f61a928af83f3af3))
* UIG-3139 - annotation - uitbreidingen aan vl-text ([b21e829](https://github.com/milieuinfo/uigov-web-components/commit/b21e8295c1e229b4db4f0e3601da326ba652b5be))
* UIG-3154 - vl-rich-data - storybook verbeterd ([a6efd3f](https://github.com/milieuinfo/uigov-web-components/commit/a6efd3f7309a38305d36f77a354446757e1398ae))
* UIG-3163 - layout uitbreiding met vl-separator, vl-spacer en vl-stacked ([3748713](https://github.com/milieuinfo/uigov-web-components/commit/3748713e8dfedafb43cdb2a475b6fb292a239c47))
* UIG-3172 - input-group / input-field - met block attribuut de volledige breedte innemen ([0b39ac2](https://github.com/milieuinfo/uigov-web-components/commit/0b39ac27f4d8828fa320ad146769a748f41e8660))
* UIG-3175 - global-styles - registratie van global styles verbeterd ([2cb14eb](https://github.com/milieuinfo/uigov-web-components/commit/2cb14eb8dec1a31df97ff4a066bf5941921d627a))
* UIG-3180 - privacy / accessibility / cookie-statement uitbreiden met hide-back-link ([55c06a4](https://github.com/milieuinfo/uigov-web-components/commit/55c06a4b4f70305dd0e8bbadf512ff8f2b97abb4))
* UIG-3181 - vl-upload - dropzone event handling uitgebreid ([9b1c924](https://github.com/milieuinfo/uigov-web-components/commit/9b1c9248c1e389b76d699234837d6d92f07c2ab2))
* UIG-3182 - form-control - resetFormControl methode verder toegelicht ([1bf3bde](https://github.com/milieuinfo/uigov-web-components/commit/1bf3bde48579222639ceb1fccb2764b60b1ce325))
* UIG-3188 - vl-error-message - validator message wordt nu fallback foutboodschap ([516a4fa](https://github.com/milieuinfo/uigov-web-components/commit/516a4fa54e6b2e66c3f0a44ebdb3e1f9f2493db5))
* UIG-3189 - vl-upload - parallel-uploads attribuut toegevoegd ([fd74f4b](https://github.com/milieuinfo/uigov-web-components/commit/fd74f4b55983c1b8d71c1e9b1473547bcec8a176))
* UIG-3192 - vl-toggle-button - wordt vervangen door vl-button ([644d537](https://github.com/milieuinfo/uigov-web-components/commit/644d53730884794c2c2b5287cefbb5376f99255e))

# [1.42.0](https://github.com/milieuinfo/uigov-web-components/compare/v1.41.0...v1.42.0) (2024-12-19)


### Bug Fixes

* Storybook logo Vlaamse Overheid ([0528481](https://github.com/milieuinfo/uigov-web-components/commit/052848192ff267e6133bc814567f93cd22537f1e))
* UIG-3128 - vl-checkbox - switch variant verbeterd ([5c0d497](https://github.com/milieuinfo/uigov-web-components/commit/5c0d49719545ac87229ba8c9d18b978766853503))
* UIG-3169 - vl-icon - icon font aangepast ([3ab46d2](https://github.com/milieuinfo/uigov-web-components/commit/3ab46d2474cacca3a1f310b02ae1e108e3a15a90))
* UIG-3170 - vl-button - native click event wordt ontsloten ([28e0d39](https://github.com/milieuinfo/uigov-web-components/commit/28e0d39d4dd38dd11de3b994f5dc411a4200cfa4))
* UIG-3171 - vl-icon - icon margins verbeterd ([f1ddbdd](https://github.com/milieuinfo/uigov-web-components/commit/f1ddbdd608635fe3fff60c4ae0aecbf1a439e012))


### Features

* UIG-2922 - input-group ([fadd357](https://github.com/milieuinfo/uigov-web-components/commit/fadd35721e36dd9f026e19d62d4af8e4f4082730))
* UIG-2923 - vl-paragraph ([ff8d0a6](https://github.com/milieuinfo/uigov-web-components/commit/ff8d0a609facdb88858cb22b4a2f4979fcb25bc1))
* UIG-2933 - vl-text - introductie component ([ca83351](https://github.com/milieuinfo/uigov-web-components/commit/ca8335117cad7b4acc99e154a1eea02db10e916d))
* UIG-3122 - het font 'Flanders Art Serif' wordt nergens gebruikt ([6bf3873](https://github.com/milieuinfo/uigov-web-components/commit/6bf387301ab6aed73ed76588babea510ac4fbdae))
* UIG-3138 - vl-link - optie toegevoegd die een button als link stileert ([112980e](https://github.com/milieuinfo/uigov-web-components/commit/112980e396f44030cf8ee613d8845bbea449b2b8))
* UIG-3161 - webpack upgrade en component-test fix ([1058181](https://github.com/milieuinfo/uigov-web-components/commit/1058181ce2cedc82c758f6985c06b5ed3a37b0f2))

# [1.41.0](https://github.com/milieuinfo/uigov-web-components/compare/v1.40.0...v1.41.0) (2024-12-06)


### Features

* UIG-3022 - planning update ([7c37a8b](https://github.com/milieuinfo/uigov-web-components/commit/7c37a8b7c8774f346831a01afd988146b04bcc37))
* UIG-3166 - qlik - dependencies bijgewerkt ([e070c99](https://github.com/milieuinfo/uigov-web-components/commit/e070c991be845b07514e1194ee673c4eff4ec913))

# [1.40.0](https://github.com/milieuinfo/uigov-web-components/compare/v1.39.1...v1.40.0) (2024-12-03)


### Bug Fixes

* UIG-3129 - vl-link - onnodige witruimte verwijderd wanneer er geen icon is ingesteld ([ca006a0](https://github.com/milieuinfo/uigov-web-components/commit/ca006a00057d62bd5a6efd334af468e71137cf84))
* UIG-3137 - vl-upload - upload timeout uitgeschakeld ([375bd0e](https://github.com/milieuinfo/uigov-web-components/commit/375bd0e7dd93fceb3939e76f9dc33ca045ccf194))
* UIG-3155 - vl-button - tertiary styling on hover ([1144378](https://github.com/milieuinfo/uigov-web-components/commit/1144378147709b583cd47a4063b0ff5e1e013954))
* UIG-3162 - vl-datepicker - datum selectie in testen verbeterd ([324113c](https://github.com/milieuinfo/uigov-web-components/commit/324113c2bcb329af3b697333f9b9a72674913a25))


### Features

* UIG-2907 / UIG-2908 / UIG-2913 / UIG-2916 / UIG-2917 / UIG-2924 / UIG-2925 / UIG-2934 / UIG-3122 / UIG-3124 / UIG-3132 / UIG-3133 - nieuwe next / v2 'styles' opzet ([927e5fb](https://github.com/milieuinfo/uigov-web-components/commit/927e5fb5d40e63559ac2017e90041cf150bb7022))
* UIG-2908 - vl-body wordt geschrapt in v2 ([187ec29](https://github.com/milieuinfo/uigov-web-components/commit/187ec29c4fec661b15917ecf4b1ad6bf5e9ba62b))
* UIG-2918 - vl-image wordt geschrapt in v2 ([a4285b4](https://github.com/milieuinfo/uigov-web-components/commit/a4285b458a51ec4dd41a8f0371029692704b4236))
* UIG-3022 - planning update ([67a6a12](https://github.com/milieuinfo/uigov-web-components/commit/67a6a12f3e09c8c434f3b6dad96ab95abab36c1f))
* UIG-3136 - storybook - documentatie verbeterd ([a92dc62](https://github.com/milieuinfo/uigov-web-components/commit/a92dc6294d17f3e4e4fbb07b4af11a6b5e57d187))
* UIG-3143 - vl-upload - default voor url toegevoegd ([3c78413](https://github.com/milieuinfo/uigov-web-components/commit/3c78413a4d53799899f919f712013672bc443174))
* UIG-3145 - technische (console) fouten opgelost bij het uitvoeren van component testen ([eadcc35](https://github.com/milieuinfo/uigov-web-components/commit/eadcc3545033ba3ccfe00d4db1c5e20b586bb7a6))
* UIG-3146 - component en Storybook testen voor de styles ([3362485](https://github.com/milieuinfo/uigov-web-components/commit/33624859d04c1207de908aeeba9205d318e58192))
* UIG-3159 - vl-toaster - storybook verbeterd ([14bc8ce](https://github.com/milieuinfo/uigov-web-components/commit/14bc8cec97c3b39650ee8474489c3791daf0e0db))
* UIG-3161 - Cypress update ([24aaf34](https://github.com/milieuinfo/uigov-web-components/commit/24aaf34b9a43b15fb9cd34c8fb728684d2760a85))

## [1.39.1](https://github.com/milieuinfo/uigov-web-components/compare/v1.39.0...v1.39.1) (2024-11-05)


### Bug Fixes

* UIG-3113 - web-types build verbeteringen ([5a0ee1e](https://github.com/milieuinfo/uigov-web-components/commit/5a0ee1e37054001ec5b2e85223041498c0afee2b))

# [1.39.0](https://github.com/milieuinfo/uigov-web-components/compare/v1.38.1...v1.39.0) (2024-11-05)


### Features

* UIG-2062 - vl-accessibility, vl-cookie-statement, vl-privacy - adres van Departement Omgeving bijgewerkt ([c630bf9](https://github.com/milieuinfo/uigov-web-components/commit/c630bf974f38cf9168f4f08982247f73dd4e03a8))
* UIG-2062 - vl-privacy-section - privacy verklaring slots toegevoegd ([aed1439](https://github.com/milieuinfo/uigov-web-components/commit/aed1439f0986922caf70007b853d4d8061389490))
* UIG-3103 - storybook - documentatie verbetering voor next-componenten ([fe4df0f](https://github.com/milieuinfo/uigov-web-components/commit/fe4df0febbf94c5e12595c44c82d998b998d9853))
* UIG-3113 - web-types build verbeteringen ([1c57e49](https://github.com/milieuinfo/uigov-web-components/commit/1c57e4945af57182f5ce93aa4d2b465682336995))
* UIG-3116 - vl-button - cta-link attribuut toegevoegd ([d59207f](https://github.com/milieuinfo/uigov-web-components/commit/d59207f1d26aeea5822723b94d979804bd23cb37))
* UIG-3126 - vl-typography - gekende beperking gedocumenteerd in verband met event handling ([3784efa](https://github.com/milieuinfo/uigov-web-components/commit/3784efaf6fe0e15709db67686a7b5b1e22b0afe6))

## [1.38.1](https://github.com/milieuinfo/uigov-web-components/compare/v1.38.0...v1.38.1) (2024-10-08)


### Bug Fixes

* UIG-3090 - tinymce alias dependency gecorrigeerd ([44ae67f](https://github.com/milieuinfo/uigov-web-components/commit/44ae67f8605eeae3135f6011ba6e825027c56622))

# [1.38.0](https://github.com/milieuinfo/uigov-web-components/compare/v1.37.2...v1.38.0) (2024-10-07)


### Features

* UIG-2935 - vl-video-player - introductie component ([317a66c](https://github.com/milieuinfo/uigov-web-components/commit/317a66c46d2ec6ad6a20194ed2f469baf7fa3deb))
* UIG-3022 - documentatie aanvulling mbt next, v1 en v2 ([a8922f7](https://github.com/milieuinfo/uigov-web-components/commit/a8922f7b4b20ff076ea62f4ab55dcbd2e8200f9d))
* UIG-3103 - planning toegevoegd aan de documentatie ([c902ffb](https://github.com/milieuinfo/uigov-web-components/commit/c902ffbfbcfc6f423e511a5c975c1e71b899d4b5))
* UIG-3106 - form componenten - backwards incompatibele event wijziging: vl-checked, vl-input en vl-select vervangen door vl-change + vl-input ([e35b841](https://github.com/milieuinfo/uigov-web-components/commit/e35b8417bc4e4fa11fdef8e2c52657796d90f0d8))
* UIG-3108 - IDE issues ([b59ccb4](https://github.com/milieuinfo/uigov-web-components/commit/b59ccb4d1b8ad86716036c0b6fc7a2af7beeee8d))

## [1.37.2](https://github.com/milieuinfo/uigov-web-components/compare/v1.37.1...v1.37.2) (2024-09-13)


### Bug Fixes

* UIG-3090 - dependencies toegevoegd aan de package.json van de libraries ([0a5a486](https://github.com/milieuinfo/uigov-web-components/commit/0a5a4868c07b42029e10d5adf9aa8fbe8cb466fe))

## [1.37.1](https://github.com/milieuinfo/uigov-web-components/compare/v1.37.0...v1.37.1) (2024-09-11)


### Bug Fixes

* Storybook toonde de oude changelog ([433bf33](https://github.com/milieuinfo/uigov-web-components/commit/433bf3394a49678f93b492efd95a607f2fbfb0c2))

# [1.37.0](https://github.com/milieuinfo/uigov-web-components/compare/v1.36.1...v1.37.0) (2024-09-11)


### Features

* UIG-2938 - JSDoc klasse beschrijvingen verwijderd ([347fc5d](https://github.com/milieuinfo/uigov-web-components/commit/347fc5d02b428b2bbb67fd3ca207e17193ef8b03))
* UIG-2944 - web-types generator ([6337e64](https://github.com/milieuinfo/uigov-web-components/commit/6337e6441b2d4bc4cae606715696375b4bd23f0e))
* UIG-2945 - web-types build aanpassingen ([d9b5b27](https://github.com/milieuinfo/uigov-web-components/commit/d9b5b27c9174b8f20af2cd39630576e09f797917))
* UIG-3053 - vl-functional-header - attribuut toegevoegd om sub-header te verbergen ([35526d2](https://github.com/milieuinfo/uigov-web-components/commit/35526d22c47eadae7eb899f2a9a65f72967c2da3))
* UIG-3088 - wegwerken CHILD_SLOTS en CHILD_ATTRIBUTES ([7d54fc2](https://github.com/milieuinfo/uigov-web-components/commit/7d54fc2646e8822644cf94b72914ab11dc40fd6b))
* UIG-3089 - verifiëren van de gegenereerde x.web-types.json bestanden ([85f8595](https://github.com/milieuinfo/uigov-web-components/commit/85f8595db094012fb553e185c2c1ea2739f565c5))
* UIG-3090 - monorepo bis ([92307d3](https://github.com/milieuinfo/uigov-web-components/commit/92307d3b5564c75d70dc9fd920d4db478770c881))
* UIG-3091 - vl-wizard - name attribuut reactief gemaakt ([d2af500](https://github.com/milieuinfo/uigov-web-components/commit/d2af5001f2805d13c5cca3dc4e9b7a2d33af22c4))

## [1.36.1](https://github.com/milieuinfo/uigov-web-components/compare/v1.36.0...v1.36.1) (2024-08-09)


### Bug Fixes

* UIG-3073 - vl-alert - de actions worden terug correct gerenderd; indien er geen actions zijn neemt het slot geen plaats in ([fce4340](https://github.com/milieuinfo/uigov-web-components/commit/fce4340df38c94bf175c4498da6a2ea7c5dd3a08))
* UIG-3079 - vl-description-data - correctie van de bordered omschrijving ([62f5a7e](https://github.com/milieuinfo/uigov-web-components/commit/62f5a7e5a0687922b373e68644fb47262b470e80))

# [1.36.0](https://github.com/milieuinfo/uigov-web-components/compare/v1.35.0...v1.36.0) (2024-08-08)


### Bug Fixes

* build scripts gaven bij een fout op sommige plaatsen een 'exit 0' ([d99391f](https://github.com/milieuinfo/uigov-web-components/commit/d99391fc391a465f2f870dcc0071684e0f276d21))
* UIG-3024 - vl-map-side-sheet - werking toggle-button icoon verbeterd ([efcdb30](https://github.com/milieuinfo/uigov-web-components/commit/efcdb303c186ddb6ff7f25b3a96ab1df15d48be3))
* UIG-3062 - vl-alert - content breedte aangepast bij medium grote parent ([ec8a61a](https://github.com/milieuinfo/uigov-web-components/commit/ec8a61ac6cabc038f8d8edc22907d8632a9bc01d))
* UIG-3063 - vl-autocomplete - API-story bijgewerkt met huidige url ([9d669c9](https://github.com/milieuinfo/uigov-web-components/commit/9d669c92bece07f493482649403cc09d34c19c4b))
* UIG-3073 - vl-alert - actions slot rendering verbeterd ([4dc5b01](https://github.com/milieuinfo/uigov-web-components/commit/4dc5b013b299e3c92c18479b5f49e93cc5eb4344))


### Features

* UIG-3026 - vl-popover-action - selected attribuut toegevoegd ([9dfa0e7](https://github.com/milieuinfo/uigov-web-components/commit/9dfa0e729fe0264966a43caffc4987479482aa56))
* UIG-3055 - defaults ontdubbeld ([7368015](https://github.com/milieuinfo/uigov-web-components/commit/7368015b3698e27bb7bc20f148f449f767ca1129))
* UIG-3057 - vl-wizard - numeric attribuut toegevoegd ([a4a6225](https://github.com/milieuinfo/uigov-web-components/commit/a4a6225ec9cfc4c374595355f7edb6391b8564b5))
* UIG-3079 - vl-description-data - bordered attribuut toegevoegd ([26b0c1a](https://github.com/milieuinfo/uigov-web-components/commit/26b0c1ad4b3e61f474c3edffa37c76ecb1061eca))

# [1.35.0](https://github.com/milieuinfo/uigov-web-components/compare/v1.34.0...v1.35.0) (2024-07-08)


### Bug Fixes

* UIG-3021 - vl-textarea-rich - tinymce editor afbraak verbeterd ([e6cc0a9](https://github.com/milieuinfo/uigov-web-components/commit/e6cc0a920edfdc2ce028bfec46cbcd355aa6d62b))
* UIG-3023 - vl-spotlight - link styling toegevoegd ([8d96152](https://github.com/milieuinfo/uigov-web-components/commit/8d96152c9a0664461bd9ffe4ed40881125ac817d))
* UIG-3024 - vl-side-sheet - werking open-attribuut gestroomlijnd ([3fc0dd9](https://github.com/milieuinfo/uigov-web-components/commit/3fc0dd9db5466650370a106be9beaf7f4f476cd0))
* UIG-3041 - vl-datepicker - lege value wordt nu correct ingesteld ([51931e7](https://github.com/milieuinfo/uigov-web-components/commit/51931e764095998a44c639d8c29858520afe18ad))


### Features

* UIG-3058 - vl-textarea-rich - documentatie in verband met plugins & toolbar uitgebreid ([a73c586](https://github.com/milieuinfo/uigov-web-components/commit/a73c586a0e76c82a08b42fdd2ffe62c2a920989f))

# [1.34.0](https://github.com/milieuinfo/uigov-web-components/compare/v1.33.0...v1.34.0) (2024-06-21)


### Bug Fixes

* UIG-2807 - vl-functional-header - tabs styling ([5ed0042](https://github.com/milieuinfo/uigov-web-components/commit/5ed004252f70de8572f2bf4a87041d875060c234))
* UIG-3004 - vl-textarea-rich link popup in vl-side-sheet ([d84a3b3](https://github.com/milieuinfo/uigov-web-components/commit/d84a3b3628ef7c46fc6e77db38c6debb748cb13b))
* UIG-3008 - storybook - list style verwijderd in canvas tab ([623b17d](https://github.com/milieuinfo/uigov-web-components/commit/623b17dcd4e81f9935b828b92e32eb2c80d7cded))


### Features

* UIG-2842 - storybook - form documentatie uitgebreid ([a8d1de3](https://github.com/milieuinfo/uigov-web-components/commit/a8d1de3eec3047e353e8f8673210bf76beb6a15e))
* UIG-2911 - vl-doormat - introductie component ([50051e1](https://github.com/milieuinfo/uigov-web-components/commit/50051e16dae7d1e4dc5bf5e8dbbb6577cfdcb275))
* UIG-2917 - vl-icon - introductie component ([6d26f68](https://github.com/milieuinfo/uigov-web-components/commit/6d26f683b3f0e8a20990d438916d6988fd1c3786))
* UIG-3016 - vl-select-rich - verberg delete knop bij disabled ([51b5501](https://github.com/milieuinfo/uigov-web-components/commit/51b5501e797de15e4d2467b79ae8515a86f2805b))
* UIG-3018 - form-control - null als default value ingesteld waar relevant ([07297fc](https://github.com/milieuinfo/uigov-web-components/commit/07297fce3270ae3b3b17abd8e183025759ceb273))
* UIG-3020 - open-wc testen omgezet naar Cypress component testen ([bc28487](https://github.com/milieuinfo/uigov-web-components/commit/bc28487b386209b6b64bd6aa84d92cf87082f025))
* UIG-3036 - vl-spotlight - external-link en no-border attributen toegevoegd ([56c4228](https://github.com/milieuinfo/uigov-web-components/commit/56c422806c7c492f67019f04b51b17a34e2b9b39))

# [1.33.0](https://github.com/milieuinfo/uigov-web-components/compare/v1.32.0...v1.33.0) (2024-05-30)


### Bug Fixes

* UIG-3000 - vl-map-legend - version attribute toegevoegd (voor opvragen van de legende) ([85e0ebc](https://github.com/milieuinfo/uigov-web-components/commit/85e0ebc12a504d9000a99a510a8ec554254d56d4))
* UIG-3008 - storybook list style ([ad2e222](https://github.com/milieuinfo/uigov-web-components/commit/ad2e222af8ccc8bdff5ea49fecc5c723ed00c006))
* UIG-3009 - vl-textarea-rich - null checks toegevoegd ([618b774](https://github.com/milieuinfo/uigov-web-components/commit/618b774a3711f97f19e02eb50a4021e909448a38))
* UIG-3011 - Jest testen onder libs/common/utilities en libs/components lopen nu correct ([a7f82bb](https://github.com/milieuinfo/uigov-web-components/commit/a7f82bb3c918213de66cc7c27ad7deca48498a40))
* UIG-3014 - vl-modal - allow-overflow attribute werking rechtgezet ([85ef27e](https://github.com/milieuinfo/uigov-web-components/commit/85ef27e2c9f2350b8e9e167086f0d68a3bf1a1db))


### Features

* UIG-2749 - vl-header - logout request ([13254d8](https://github.com/milieuinfo/uigov-web-components/commit/13254d88492d2ea7878dac0b97c8595916c81bf1))
* UIG-2815 - vl-cascader - event uitsturing toegevoegd bij het klikken van breadcrumb ([205f7ca](https://github.com/milieuinfo/uigov-web-components/commit/205f7ca4bb06a95d5ff625b41b3e58e89677de86))
* UIG-2909 - vl-button - introductie component ([700618e](https://github.com/milieuinfo/uigov-web-components/commit/700618e33a0677feaa553cd921009e9ab9a19eef))
* UIG-2919 - vl-infotext - introductie component ([88e286c](https://github.com/milieuinfo/uigov-web-components/commit/88e286cd7e1dd61393d4a22eb6458a8db3b89d67))
* UIG-2928 - vl-properties - introductie component ([66171f5](https://github.com/milieuinfo/uigov-web-components/commit/66171f51a0c41d8a27ec47545d24dd0dfdc27b10))
* UIG-2934 - vl-title - introductie component ([37522a3](https://github.com/milieuinfo/uigov-web-components/commit/37522a3f15ef94f86cd254950407decec2e5d5b9))
* UIG-3013 - starter-app documentatie ([7bbcf99](https://github.com/milieuinfo/uigov-web-components/commit/7bbcf996daaf143bc5421e131b6ea9469a8544e4))

# [1.32.0](https://github.com/milieuinfo/uigov-web-components/compare/v1.31.0...v1.32.0) (2024-05-13)


### Bug Fixes

* UIG-3006 - vl-info-file - null checks toegevoegd ([4cc536c](https://github.com/milieuinfo/uigov-web-components/commit/4cc536ca02f6766acad3867bbe036b594a875cf2))
* UIG-3007 - vl-upload - Dropzone initialisatie aangepast ([19627a0](https://github.com/milieuinfo/uigov-web-components/commit/19627a08070a9fe552fddde3498b790366d15245))


### Features

* UIG-2797 - vl-modal - uitlijning van de knoppen verbeterd ([f9daff0](https://github.com/milieuinfo/uigov-web-components/commit/f9daff06e6998a86586360108287186b3ed9cdbc))
* UIG-2924 - vl-link - introductie component ([0c01edc](https://github.com/milieuinfo/uigov-web-components/commit/0c01edcb4a22d6642813b6940a0f7f7a54f35c81))
* UIG-2993 - vl-select - not-deletable attribuut, deletable is de default ([26a7ef7](https://github.com/milieuinfo/uigov-web-components/commit/26a7ef707c28a645b099a62bc914cec312484314))
* UIG-2999 - vl-popover - waarschuwing aangepast wanneer referentie-element niet wordt gevonden ([3b196f1](https://github.com/milieuinfo/uigov-web-components/commit/3b196f1d843711f4449ed025b160a915474b9797))
* UIG-3003 - vl-select-rich - result-limit attribuut reactief gemaakt ([d0181c5](https://github.com/milieuinfo/uigov-web-components/commit/d0181c5fcea58d8257fadef80ba1843b611ca6eb))

# [1.31.0](https://github.com/milieuinfo/uigov-web-components/compare/v1.30.0...v1.31.0) (2024-04-24)


### Bug Fixes

* UIG-2987 - vl-upload - Dropzone import verbeterd ([fbc689b](https://github.com/milieuinfo/uigov-web-components/commit/fbc689b982e24382366e959f5ee215855542f046))
* UIG-3001 - Storybook - bold font en lijsten in mdx files ([e53a3e4](https://github.com/milieuinfo/uigov-web-components/commit/e53a3e4111191243f794cedd5d505e65389653da))


### Features

* UIG-2846 - vl-datepicker - standaard waarde veranderd naar ISO-8601 formaat ([43f0306](https://github.com/milieuinfo/uigov-web-components/commit/43f0306d94fb081cfa5c39843db5142b170f4306))
* UIG-2957 - storybook aanpassingen conform recente beslissingen ([c83bb06](https://github.com/milieuinfo/uigov-web-components/commit/c83bb0626a18530af830e509a34a64ec39c3f2cf))
* UIG-3002 - vl-text - kleur attributen toegevoegd ([08bb90c](https://github.com/milieuinfo/uigov-web-components/commit/08bb90c3eb8432da5765a1266c42ef7ada7e5bea))

# [1.30.0](https://github.com/milieuinfo/uigov-web-components/compare/v1.29.1...v1.30.0) (2024-04-19)


### Bug Fixes

* UIG-2982 - vl-data-table - responsive layout regressie gestroomlijnd ([839612d](https://github.com/milieuinfo/uigov-web-components/commit/839612d4ade262d1cd811ad064ea4a305610d83c))
* UIG-2983 - storybook - form-demo link correct ingesteld ([e81717e](https://github.com/milieuinfo/uigov-web-components/commit/e81717e282e9d77d30dccd4adbe856140f4c434a))
* UIG-2991 - vl-rich-data - falsy checks verbeterd ([0ecc8b8](https://github.com/milieuinfo/uigov-web-components/commit/0ecc8b86c0ffafdbc682898dad7160ac6ff04036))
* UIG-2997 - vl-textarea - null check bij readonly verandering uitgebreid ([748e76f](https://github.com/milieuinfo/uigov-web-components/commit/748e76f5654aee8519829aa509ee21eda0946078))


### Features

* UIG-2845 - select - extra uitleg voor options property ([92b7213](https://github.com/milieuinfo/uigov-web-components/commit/92b721364f0c5380e2d49cc0e58d716f948ca7de))
* UIG-2899 - vl-datepicker - mask validatie toegevoegd ([d9012c5](https://github.com/milieuinfo/uigov-web-components/commit/d9012c585003e50d9c9f135dc026243802e73a96))
* UIG-2974 - native vl-select - introductie component ([1851c16](https://github.com/milieuinfo/uigov-web-components/commit/1851c1678e06f5a689e365cd6e363b0296660490))

## [1.29.1](https://github.com/milieuinfo/uigov-web-components/compare/v1.29.0...v1.29.1) (2024-03-29)


### Bug Fixes

* de lib.js bestanden zaten niet meer in de artifacts ([3067e8b](https://github.com/milieuinfo/uigov-web-components/commit/3067e8b6aa641b45890ccf05ed4b032cc262ed22))

# [1.29.0](https://github.com/milieuinfo/uigov-web-components/compare/v1.28.0...v1.29.0) (2024-03-28)


### Bug Fixes

* build was kapot door een fout in playground-lit, wat niet gezien werd door een bug in de build scripts ([b239940](https://github.com/milieuinfo/uigov-web-components/commit/b239940f695dd5ed50ca95c6102b0e5da8eeaf58))
* UIG-2897 - side-navigation - proza messages ([1dcd668](https://github.com/milieuinfo/uigov-web-components/commit/1dcd668fce57306cb55a64d2b7ef14f0c6e8c7d3))
* UIG-2959 - vl-cascader - null check toegevoegd bij het instellen van children ([0196a14](https://github.com/milieuinfo/uigov-web-components/commit/0196a140541cd9ace05e853a7af0f8aa0714fcc9))
* UIG-2961 - storybook - ontwerp docs ([5bcb746](https://github.com/milieuinfo/uigov-web-components/commit/5bcb746af220b83649f75c3620b8c1914b735959))
* UIG-2962 - form - de import voor parseFormData is gewijzigd door de hernoeming van de utils folder ([19a3f6d](https://github.com/milieuinfo/uigov-web-components/commit/19a3f6d34ed85c55ef301d244ad2e6a9bcdb0618))


### Features

* UIG-2900 - storybook - focus beperking van Safari gedocumenteerd ([513a554](https://github.com/milieuinfo/uigov-web-components/commit/513a55420ad66a839a217189f14e11265148dd9a))
* UIG-2939 - integration lib - componenten ([dcd0777](https://github.com/milieuinfo/uigov-web-components/commit/dcd077713a8450b99dc0daa6040cdaca63af07d0))
* UIG-2941 - integrator - csp test form-demo ([44144f9](https://github.com/milieuinfo/uigov-web-components/commit/44144f9e9b006a7792fac14768aec2d11c1786c8))
* UIG-2958 - Cypress videos uitgezet ([a965194](https://github.com/milieuinfo/uigov-web-components/commit/a9651940efe726b5df03377b0b1f2725a5f065fd))
* UIG-2963 - consumer-app - applicatie om te verifiëren dat de gereleasde artifacts afneembaar zijn ([1158b63](https://github.com/milieuinfo/uigov-web-components/commit/1158b63c822deb7dd061949a7eb8838c65198e16))

# [1.28.0](https://github.com/milieuinfo/uigov-web-components/compare/v1.27.0...v1.28.0) (2024-03-13)


### Bug Fixes

* UIG-2905 - vl-map-legend - verwijder dubbele custom items ([9b2d6c3](https://github.com/milieuinfo/uigov-web-components/commit/9b2d6c3d94b8af168d5564158d1a8c771df16f39))


### Features

* storybook - documentatie structuur aangepast ([99841b0](https://github.com/milieuinfo/uigov-web-components/commit/99841b06cc9aca762ae9a68f3b17afd163e7b4d7))
* UIG-2428 - vl-autocomplete - witruimte voor clear button verbeterd ([849022a](https://github.com/milieuinfo/uigov-web-components/commit/849022a777904f3a11a53013c2363b0ec1968faf))
* UIG-2758 - vl-textarea-rich - introductie component ([3fa3dc7](https://github.com/milieuinfo/uigov-web-components/commit/3fa3dc78e318323e60fc4cd0b60895a9a2dd5ae0))
* UIG-2824 - raw-loader ([b902cf4](https://github.com/milieuinfo/uigov-web-components/commit/b902cf4588b5b63d4d7af28e3f7a593bfa29de9e))
* UIG-2836 - vl-form-label - introductie component ([7c7c8e2](https://github.com/milieuinfo/uigov-web-components/commit/7c7c8e255da153eb88695bcb2e7d67607340bfee))
* UIG-2840 - vl-select - multiple form values ondersteuning toegevoegd ([e22a295](https://github.com/milieuinfo/uigov-web-components/commit/e22a295adfe52919d6b1a4f54ee3dac49b1c01b2))
* UIG-2870 - vl-header - applicatieve links ([faa5f00](https://github.com/milieuinfo/uigov-web-components/commit/faa5f00cb13c14c51144cb36dc4e9eb25e4e554d))
* UIG-2894 - 'type: module' behouden in de package.json van de npm packages ([9115b31](https://github.com/milieuinfo/uigov-web-components/commit/9115b3189efe27e1af20e2ee7fbe385135b39722))
* UIG-2901 - vl-select - submit form niet op enter ([6c65576](https://github.com/milieuinfo/uigov-web-components/commit/6c65576d22035edf87eaa746900cd689050b89c8))
* UIG-2902 - integration-lib en integrator-app ([bb5673f](https://github.com/milieuinfo/uigov-web-components/commit/bb5673f7cafc7a1a8126e9b6704f60dec466175a))

# [1.27.0](https://github.com/milieuinfo/uigov-web-components/compare/v1.26.0...v1.27.0) (2024-02-23)


### Bug Fixes

* UIG-2784 - storybook - dropdown controls in storybook hersteld ([002fa65](https://github.com/milieuinfo/uigov-web-components/commit/002fa65dcc56d9f6a361e9dbffdb7f866110729d))
* UIG-2888 - vl-cascader-item - typfout in render methode rechtgezet ([3771055](https://github.com/milieuinfo/uigov-web-components/commit/37710559d28a33357de603d5549fc2e136f97f9c))


### Features

* UIG-2664 - vl-search - visualisatie zoekveld aangepast ([5d59b8a](https://github.com/milieuinfo/uigov-web-components/commit/5d59b8a0b0ed1a00b46a7ef2e74791926b7fec61))
* UIG-2809 - form - validatie verbeteringen ([76452c4](https://github.com/milieuinfo/uigov-web-components/commit/76452c41993dbd7d7d1a7575a43b31193870a89b))
* UIG-2825 - vl-data-table - werking uitklapbare rijen verbeterd ([3c16243](https://github.com/milieuinfo/uigov-web-components/commit/3c1624387e79b53508e4b920b60d21046ad0850a))
* UIG-2830 - vl-tabs - weergave gedrag verbeterd ([58307b2](https://github.com/milieuinfo/uigov-web-components/commit/58307b28c61aee6b716d2ebab2e18b90a8d6b6fa))
* UIG-2839 - vl-map-legend-item - icon-text attribuut toegevoegd ([0352858](https://github.com/milieuinfo/uigov-web-components/commit/03528588395c1eb27021eeac9a36f3ef1767779d))
* UIG-2841 - vl-map-legend - data-vl-hide-title toegevoegd ([39c10d2](https://github.com/milieuinfo/uigov-web-components/commit/39c10d24d47c5b288a4a8619c9c283ee118b20d5))
* UIG-2843 - vl-map-legend - layout-vertical attribuut toegevoegd ([46b9b97](https://github.com/milieuinfo/uigov-web-components/commit/46b9b97662401a551fab300010f443ac6a0f59d0))
* UIG-2892 - vl-ui-search@3.12.33 verwijderd ([109151b](https://github.com/milieuinfo/uigov-web-components/commit/109151b840ac9592bc504de405e99c7b5759cbb6))

# [1.26.0](https://github.com/milieuinfo/uigov-web-components/compare/v1.25.0...v1.26.0) (2024-02-08)


### Bug Fixes

* .only vergetelheid verwijderd in test bestanden ([1fdffc4](https://github.com/milieuinfo/uigov-web-components/commit/1fdffc4eda781207ea47504750d363a452ebce29))
* UIG-2828 - vl-qlik-dashboard - multiselect attributen verwijderd ([8d39f68](https://github.com/milieuinfo/uigov-web-components/commit/8d39f689a3aa172bd89dca75b902cf9aaf5c190b))
* UIG-2831 - vl-select - web-dev-server (rollup) fout met choices import ([10810c2](https://github.com/milieuinfo/uigov-web-components/commit/10810c23541cae6672d9c91179172ec9c94d0cfe))


### Features

* exporteer VlMapDrawActionStyle uit map/index.ts ([4d12688](https://github.com/milieuinfo/uigov-web-components/commit/4d12688f97b0c31e105e86db0fcaf7de3bfd99c4))
* UIG-2710 - vl-upload - introductie component ([70ac442](https://github.com/milieuinfo/uigov-web-components/commit/70ac442773887bf529833c0274a7ae45ee758e4b))
* UIG-2808 - vl-select - verbeteringen ([15ea070](https://github.com/milieuinfo/uigov-web-components/commit/15ea070ea8811fbee799374aa7139c1ad865617d))
* UIG-2810 - form - algemene verbeteringen ([cbd210d](https://github.com/milieuinfo/uigov-web-components/commit/cbd210de61656bab94f714653054d2fd5f20d8ce))
* UIG-2827 - vl-document - target attribuut toegevoegd ([072c404](https://github.com/milieuinfo/uigov-web-components/commit/072c404713fdb7fafba197a02c8357e9f7d5d485))
* UIG-2832 - build verbeteringen ([1e51576](https://github.com/milieuinfo/uigov-web-components/commit/1e515761e99d8ec876f06474bbd354bbd48c387e))

# [1.25.0](https://github.com/milieuinfo/uigov-web-components/compare/v1.24.0...v1.25.0) (2024-01-29)


### Bug Fixes

* UIG-2216 - vl-tabs-pane - native id en title attribute getters behouden ([7be163a](https://github.com/milieuinfo/uigov-web-components/commit/7be163a708aed270007b1c28db436ebbae9c41c1))
* UIG-2788 - vl-select - dropdown z-index fix ([ab44e58](https://github.com/milieuinfo/uigov-web-components/commit/ab44e58e78f0efb9f99d2474100e0051fc9beb74))
* UIG-2812 - vl-select - foutieve iconen ([9e89922](https://github.com/milieuinfo/uigov-web-components/commit/9e89922de5cefe9563b730661692e7437632f607))
* UIG-2816 - vermijden dat registerWebComponents door rollup ge-treeshaked wordt ([952edf0](https://github.com/milieuinfo/uigov-web-components/commit/952edf00b8f6c8c6c800506c58a4ca4162a8c24e))


### Features

* UIG-2218 - vl-tabs - tabListStyle attribuut toegevoegd ([695e31a](https://github.com/milieuinfo/uigov-web-components/commit/695e31a96fc1cab36cc9aea95c67090a0c905e31))
* UIG-2432 - vl-map-draw-action-style - zet de style van vl-map-draw-action ([0e91492](https://github.com/milieuinfo/uigov-web-components/commit/0e91492d46815c0639c32b3b6ec05b33f2854e83))
* UIG-2706 - vl-input-field - introductie component ([669b659](https://github.com/milieuinfo/uigov-web-components/commit/669b659f0cc0bdc33ab263f219c9aacd766cf3cc))
* UIG-2707 - vl-select - introductie component ([a32cd9b](https://github.com/milieuinfo/uigov-web-components/commit/a32cd9b3767004620e0755f605666966fd0f0b34))
* UIG-2708 - vl-textarea - introductie component ([2c7eafb](https://github.com/milieuinfo/uigov-web-components/commit/2c7eafba49aa8047e59518a33a89cf9b4c11d954))
* UIG-2709 - vl-datepicker - introductie component ([7e78e7f](https://github.com/milieuinfo/uigov-web-components/commit/7e78e7f9de85a6eec59462f952201230d0d53c57))
* UIG-2711 - vl-radio, vl-radio-group - introductie componenten ([d3c82a5](https://github.com/milieuinfo/uigov-web-components/commit/d3c82a54e12a3c1528d30cd81877d428efb35c57))
* UIG-2713 - vl-checkbox - introductie component ([881cf1c](https://github.com/milieuinfo/uigov-web-components/commit/881cf1c5b12d49e67c99e679255cb3a1fe0dc936))
* UIG-2734 - FormControl base class ([9cd3672](https://github.com/milieuinfo/uigov-web-components/commit/9cd3672990e66c4a9ec2e26479434facf90c95e4))
* UIG-2735 - vl-tabs - navigatie met pijltjestoetsen opgelost ([823196d](https://github.com/milieuinfo/uigov-web-components/commit/823196d2bbb72bf5d8f6846e468280e70e370f22))
* UIG-2739 - sections testen gemigreerd ([0a3dfa3](https://github.com/milieuinfo/uigov-web-components/commit/0a3dfa3865967fb41baa97a06abcb65a61a665d3))
* UIG-2740 - vl-accessibility, vl-cookie-consent - import problemen opgelost ([e92ed35](https://github.com/milieuinfo/uigov-web-components/commit/e92ed35b446b22a6f9fcc54353f2f50ae0d85396))
* UIG-2744 - form demo voorbeeld ([331e71f](https://github.com/milieuinfo/uigov-web-components/commit/331e71fd1e8f19e3b7e3526eeecf25ecbf8f0936))
* UIG-2750 - Form CSP validatie ([f41ad69](https://github.com/milieuinfo/uigov-web-components/commit/f41ad6982ff76269b165b1cce79ccf4daac4598a))
* UIG-2775 - vl-cascader-item - annotation attribuut toegevoegd ([2b48c34](https://github.com/milieuinfo/uigov-web-components/commit/2b48c3496c4923010d53fe8ed3a691271377bc68))
* UIG-2776 - vl-cascader - header toegevoegd ([3f5b3ff](https://github.com/milieuinfo/uigov-web-components/commit/3f5b3ff9b56b27858ccd5257e4c1e7c7c56fad30))
* UIG-2779 - Custom validators ([3033aa9](https://github.com/milieuinfo/uigov-web-components/commit/3033aa9cb59eaad9b845c354dce8d9eb9d21db88))
* UIG-2781 - vl-input-field-masked - introductie component ([52d2f47](https://github.com/milieuinfo/uigov-web-components/commit/52d2f4723c2e4c8feca4410fa469c1c382346b8b))
* UIG-2790 - vl-progress-bar - vl-popover vervangt de deprecated vl-tooltip ([b0c8530](https://github.com/milieuinfo/uigov-web-components/commit/b0c85306df8e7d883611877b9d8b761054da23c2))
* UIG-2796 - vl-wizard - hideLabels attribuut toegevoegd ([8fe6934](https://github.com/milieuinfo/uigov-web-components/commit/8fe6934ecb645dbc78ab377dd131cdf53571acf6))
* UIG-2801 - form module voor de nieuwe formulier componenten ([9e6adec](https://github.com/milieuinfo/uigov-web-components/commit/9e6adec98bd88d0bd114b31b65ea2f89d9f044c1))
* UIG-2820 - vl-progress-bar - showLabels attribuut ipv showSteps ([56c1827](https://github.com/milieuinfo/uigov-web-components/commit/56c18276ca21dc3d2e724062e5b0d9d39d2ffd8d))

# [1.24.0](https://github.com/milieuinfo/uigov-web-components/compare/v1.23.0...v1.24.0) (2024-01-17)


### Features

* UIG-2212 - vl-select - disable bug opgelost ([4f4f32f](https://github.com/milieuinfo/uigov-web-components/commit/4f4f32f88afba8b736153b82b47198d452441882))
* UIG-2674 - vl-http-error-message - extra informatie / generiek gemaakt ([5a9fb25](https://github.com/milieuinfo/uigov-web-components/commit/5a9fb25caa002608b12dc9765a77294d51292251))
* UIG-2717 - vl-tooltip - deprecated, gebruik de vl-popover component ([f6c9a73](https://github.com/milieuinfo/uigov-web-components/commit/f6c9a73d5ebb172424f3b1b61971864cf8675eb8))
* UIG-2742 - OpenLayers upgrade naar v8.2.0 ([94d3f06](https://github.com/milieuinfo/uigov-web-components/commit/94d3f06cff7654e4dc88dbfc04c921fff7f25b1b))
* UIG-2745 - vl-map-multiselect-actions - selecteren van overlappende features ([fc749d9](https://github.com/milieuinfo/uigov-web-components/commit/fc749d9aefb3e1c5b0eb31442934d19f20d55a47))
* UIG-2757 - debounce voorbeeld / herstructurering van de voorbeelden ([63882e3](https://github.com/milieuinfo/uigov-web-components/commit/63882e34e4fb4575f8472a6d14cd0b01a50a1f95))
* UIG-2770 - configuratie opzet om voorkeuren te wijzigen ([52a6d8d](https://github.com/milieuinfo/uigov-web-components/commit/52a6d8dbf88d8f10e7f0f234415d5267c36aa5e0))
* UIG-2787 - vl-progress-bar - storybook testen omgezet naar component testen ([e8632cc](https://github.com/milieuinfo/uigov-web-components/commit/e8632cce4519c7efc32bd3e11b22305b3c34b17a))
* UIG-2806 - vl-select - search event ([95bdfed](https://github.com/milieuinfo/uigov-web-components/commit/95bdfedc0d0282ce878f2ed92d995399b532ddad))
* UIG-2813 - herintroductie van define ([663845e](https://github.com/milieuinfo/uigov-web-components/commit/663845ecf7b4729dfe537183f66553de33f8322d))

# [1.23.0](https://github.com/milieuinfo/uigov-web-components/compare/v1.22.0...v1.23.0) (2023-12-22)


### Bug Fixes

* 'defineWebComponent' methode die de oude 'define' herintroduceert ([e53b907](https://github.com/milieuinfo/uigov-web-components/commit/e53b907bb1e206cc01b30dec4369635612d08d15))
* TSSS-154 - qlik styling ([75521ab](https://github.com/milieuinfo/uigov-web-components/commit/75521ab3aef3f8d68800bf08de71d260930587c1))


### Features

* UIG-2406 - upgrade DV packages naar v21.0.2 ([7e3e794](https://github.com/milieuinfo/uigov-web-components/commit/7e3e79498fbcd8d93395ba4d2f1d4af7124bb33a))
* UIG-2675 - vl-map-legend-item voor custom map legende ([dffef12](https://github.com/milieuinfo/uigov-web-components/commit/dffef123143a8ecaf3c505686232ad1d65485059))
* UIG-2733 - vl-modal sluitknop cursor ([9dc1765](https://github.com/milieuinfo/uigov-web-components/commit/9dc1765112c071044c7d6bcf7be2d348399f753c))
* UIG-2765 - vl-wizard - altijd de stappen tonen ([a72d021](https://github.com/milieuinfo/uigov-web-components/commit/a72d02143595d5946cd3c33e6913bf77975bee83))
* UIG-2782 - vl-map-click-action - testen versimpeld ([b8925a3](https://github.com/milieuinfo/uigov-web-components/commit/b8925a3cf76e52070327c31851cb851442484bb1))
* UIG-2785 - opkuis console.log statements ([d163ba3](https://github.com/milieuinfo/uigov-web-components/commit/d163ba3e4246d23ad9e5d81febab2a38ff7a1cd9))

# [1.22.0](https://github.com/milieuinfo/uigov-web-components/compare/v1.21.0...v1.22.0) (2023-12-15)


### Features

* TSSS-154 - qlik components ([e9994c2](https://github.com/milieuinfo/uigov-web-components/commit/e9994c219c3c311251f243162781fe2d1b341fd6))

# [1.21.0](https://github.com/milieuinfo/uigov-web-components/compare/v1.20.0...v1.21.0) (2023-12-13)


### Bug Fixes

* configuratie correctie mbt de build van het qlik artifact ([f2cf86a](https://github.com/milieuinfo/uigov-web-components/commit/f2cf86aaa674582ba373f5312095aa7feb251a13))
* de sideEffects van de map waren verloren gegaan bij introductie van de qlik module ([036c8a5](https://github.com/milieuinfo/uigov-web-components/commit/036c8a5b8e503e287d6b8133c4401d8a5c125abb))
* in de promise afhandeling van webComponentPromised verifiëren dat de component nog niet geregistreerd werd ([d2eecce](https://github.com/milieuinfo/uigov-web-components/commit/d2eecceb1c8c2c5aaed1caf005c51d02d00423da))
* package-lock.json was outdated ([f23ae9d](https://github.com/milieuinfo/uigov-web-components/commit/f23ae9db063937750258fac7fae1ecdd844c84d7))
* UIG-2642 - vl-accordion toggle ([a5d3b12](https://github.com/milieuinfo/uigov-web-components/commit/a5d3b12c23ab912976ab0d5d7dfe14496ad6e30c))
* vl-wizard - het wizard-pane verscheen niet (was al stuk sinds v1.0.0) ([020d90e](https://github.com/milieuinfo/uigov-web-components/commit/020d90e491cad6467f6acfc7abd5d2781979b528))


### Features

* UIG-2437 - vl-autocomplete - wcag compliance ([6d4c2c9](https://github.com/milieuinfo/uigov-web-components/commit/6d4c2c9353d63d305f67433ef8cf34a14cf37822))
* UIG-2495 - accessibility expandable componenten ([429509c](https://github.com/milieuinfo/uigov-web-components/commit/429509c3b2c8a220ca8cc558db293c84b968e228))
* UIG-2536 - vl-map-tiled-wms - request params uitbreiding ([d3976de](https://github.com/milieuinfo/uigov-web-components/commit/d3976de2db90e4edb43ea1d4887eb2e97ada9fbe))
* UIG-2642 - vl-accordion - subtitleslot en menuslot toegevoegd ([b1d06be](https://github.com/milieuinfo/uigov-web-components/commit/b1d06becc0f8277d662aaa9accf7be1f7442140b))
* UIG-2700 - vl-map-search - koppel- en plusteken ondersteuning ([e447599](https://github.com/milieuinfo/uigov-web-components/commit/e4475990c28edfc1866151c272923d1a129a5f59))
* UIG-2728 - vl-map-click-action - nullpointer opgelost ([600cb5e](https://github.com/milieuinfo/uigov-web-components/commit/600cb5ebc518211d6a10c7bda1d457cf8c958c81))
* UIG-2741 - Lit upgrade ([97ca795](https://github.com/milieuinfo/uigov-web-components/commit/97ca79581f1991f4a75761fa1962b69a5861ec49))
* UIG-2751 - attribuut om de document styles niet automatisch toe te voegen ([3906264](https://github.com/milieuinfo/uigov-web-components/commit/390626423b0506916251f2b77904b1c91171ebf8))
* UIG-2754 - vl-header - skeleton toegevoegd ([2232f5c](https://github.com/milieuinfo/uigov-web-components/commit/2232f5cd1f2b51d1ea562120c92acaf82a192f55))
* UIG-2760 - voorbeelden popover menu ([a4b423f](https://github.com/milieuinfo/uigov-web-components/commit/a4b423f9a381bd5752e511d4222622579a07b817))
* UIG-2761 - build script aanpassingen ([17a0a4e](https://github.com/milieuinfo/uigov-web-components/commit/17a0a4e0cb1443dea8d683ee924dadc042f27843))
* UIG-2764 - vl-wizard - testen toegevoegd ([37abe1e](https://github.com/milieuinfo/uigov-web-components/commit/37abe1edc40483b80c15f2f8c91a3b6241466fd6))

# [1.20.0](https://github.com/milieuinfo/uigov-web-components/compare/v1.19.0...v1.20.0) (2023-11-24)


### Bug Fixes

* "type"="module" expliciet verwijderd uit de package.json's ([b6b3dff](https://github.com/milieuinfo/uigov-web-components/commit/b6b3dff760a278a6b653d2cdb9fb01ce186ff9bf))
* correctie 'ol' versie - onduidelijk waarom nx niet de juiste versie overneemt ([3b8d215](https://github.com/milieuinfo/uigov-web-components/commit/3b8d215701cf4077f0e52c5768f9afa3edcd4cd8))
* UIG-2639 - vl-infoblock - title verwerking verbeterd ([7ed814f](https://github.com/milieuinfo/uigov-web-components/commit/7ed814f8814f82de082ad5cd7eb9dd6c26546cd8))
* UIG-2732 - vl-cascader - native & react specifieke verbeteringen toegevoegd ([197b43f](https://github.com/milieuinfo/uigov-web-components/commit/197b43f1b8ee1f8d202d0e965e56be2c387b97d9))


### Features

* UIG-2659 - vl-map-legend wms ondersteuning ([4071954](https://github.com/milieuinfo/uigov-web-components/commit/407195439752e2ab5561a8db87548d8c80d52444))
* UIG-2731 - vl-info-tile - center attribuut toegevoegd ([98e89b7](https://github.com/milieuinfo/uigov-web-components/commit/98e89b71536aba013f92bad5190e72b988a59429))
* UIG-2743 - upgrade naar Storybook v7 ([0393a5c](https://github.com/milieuinfo/uigov-web-components/commit/0393a5cf021092d516bfa698b6cb5159f6f797b9))
* UIG-2746 - nieuwe 'qlik' module ([3630410](https://github.com/milieuinfo/uigov-web-components/commit/363041008536f575a44539f7fc6b6def00531019))
* UIG-2748 - vl-popover - testen verbeterd ([2cad525](https://github.com/milieuinfo/uigov-web-components/commit/2cad5251bf51405bbd9206e221306f15c96b1358))

# [1.19.0](https://github.com/milieuinfo/uigov-web-components/compare/v1.18.0...v1.19.0) (2023-10-31)


### Bug Fixes

* UIG-2672 - curl installeren in de cypress docker-image ([053b872](https://github.com/milieuinfo/uigov-web-components/commit/053b87270177e7527d0198085ab80c699d941152))
* UIG-2696 - adoptedStyleSheets polyfill toegevoegd ([fa00fdf](https://github.com/milieuinfo/uigov-web-components/commit/fa00fdf3f7a618c0d09036985ae3c28521379bd6))
* UIG-2712 - vl-side-navigation - window resize ([ea2d5c3](https://github.com/milieuinfo/uigov-web-components/commit/ea2d5c384989a1d9ac24e054eac86dbfcd4199c0))
* UIG-2724 - vl-search-result - null checks toegevoegd ([ce9b4cf](https://github.com/milieuinfo/uigov-web-components/commit/ce9b4cfb9d171df2cd5f725622bb7ced176b86c3))
* UIG-2729 - vl-breadcrumb - breadcrumb styling aangepast conform DV ([5785551](https://github.com/milieuinfo/uigov-web-components/commit/5785551f50c92a6e38f1cbe9744a585e37f79b5e))


### Features

* UIG-2539 - customCSS - `custom-css`-attribuut toegevoegd ([446796c](https://github.com/milieuinfo/uigov-web-components/commit/446796c3f7895081dbffb2743543807ec9f10aa6))
* UIG-2639 - vl-cascader - introductie component ([aa23d06](https://github.com/milieuinfo/uigov-web-components/commit/aa23d062b47dcf672c25d7d7793e398a1fcaedfa))
* UIG-2644 - vl-alert - naked variant ([e48af3f](https://github.com/milieuinfo/uigov-web-components/commit/e48af3f29159be9d96d715b5ee140122197782b0))
* UIG-2672 - technische upgrades fase 1 ([cd16462](https://github.com/milieuinfo/uigov-web-components/commit/cd16462cc6d5a96d95f17c4dec71e7a1cce3ebf2))

# [1.18.0](https://github.com/milieuinfo/uigov-web-components/compare/v1.17.0...v1.18.0) (2023-10-11)


### Bug Fixes

* UIG-2663 - vl-map-search - features niet klikbaar dichtbij search ([b5c6a3b](https://github.com/milieuinfo/uigov-web-components/commit/b5c6a3b5dd1b2314293e4d6ccffe3daf57a69065))
* UIG-2685 - vl-side-navigation - mobile werkt niet correct ([48f694b](https://github.com/milieuinfo/uigov-web-components/commit/48f694b2e7846a84e513d28704ed102f48a5337e))
* UIG-2695 - vl-modal, vl-select - nullchecks toegevoegd ([67538e1](https://github.com/milieuinfo/uigov-web-components/commit/67538e1000352211bf80cb909b945b68ce3106e1))
* UIG-2699 - vl-popover - verbeteringen ([62f7192](https://github.com/milieuinfo/uigov-web-components/commit/62f71929078aaca4f5046864af49971ca56b3f13))


### Features

* UIG-2591 - aanpassingen en verbeteringen aan de Storybook documentatie en stories ([67dd676](https://github.com/milieuinfo/uigov-web-components/commit/67dd676f8ea578d5bf7baa7426d0479b4a3ece18))
* UIG-2607 - alle domg-wc web-componenten (elements, components, sections en map) aanbieden via fat-js ([aaa814d](https://github.com/milieuinfo/uigov-web-components/commit/aaa814d2df5077ce37ee57600c4f62a948f682a7))
* UIG-2607 - de fat-js publiceren op artifactory ([cbe08c4](https://github.com/milieuinfo/uigov-web-components/commit/cbe08c4ec20ed2c843b1cd2fcbe6bbef461ed60b))
* UIG-2625 - vl-data-table - responsiveness for expanded rows verbeterd ([0dee02f](https://github.com/milieuinfo/uigov-web-components/commit/0dee02f29e755a3154b4c8a2dc9a27191d9b1d6d))
* UIG-2632 - playground applicaties ([eda63a2](https://github.com/milieuinfo/uigov-web-components/commit/eda63a27042d574f4b9a904bd30f7c2b19ad07ce))
* UIG-2640 - vl-popover - introductie component ([4bead6a](https://github.com/milieuinfo/uigov-web-components/commit/4bead6aac9d20ffca9fa5126daa7b97893fc260d))
* UIG-2643 - vl-radio - radio met afbeelding voorbeeld toegevoegd ([d4d3bf9](https://github.com/milieuinfo/uigov-web-components/commit/d4d3bf9da9bc0dfc8bbfd0a8387511bfd17eeb78))
* UIG-2665 - vl-map-search - select position bottom ([b7b87fe](https://github.com/milieuinfo/uigov-web-components/commit/b7b87fe071e86c2ac1932f6444727e3af52a2f69))
* UIG-2689 - cypress component testing ([e8f1c83](https://github.com/milieuinfo/uigov-web-components/commit/e8f1c832d4d3338ebb147c71e2dead3611eb2d06))
* UIG-2698 - vl-accordion - attribuut om default te openen ([1923f12](https://github.com/milieuinfo/uigov-web-components/commit/1923f12d49283e29056c5f5dcdca54d7119744a7))

# [1.17.0](https://github.com/milieuinfo/uigov-web-components/compare/v1.16.0...v1.17.0) (2023-09-20)


### Features

* UIG-2628 - simpeler import path; /src/lib tussenpath verwijderen ([8a30dfa](https://github.com/milieuinfo/uigov-web-components/commit/8a30dfa58d01474bf68d6660b8ae7fc4adfc9186))
* UIG-2629 - side-effects voor alles behalve voor de root barrel file ([fbcbd65](https://github.com/milieuinfo/uigov-web-components/commit/fbcbd65447a045871e55074565eebf82bd0964da))
* UIG-2634 - element styling automatisch registreren in het document ([e94d1cb](https://github.com/milieuinfo/uigov-web-components/commit/e94d1cbb7b21533103d136a7984ac234ae41b002))
* UIG-2655 - storybook documentatie mbt imports en tree-shaking ([b4e6081](https://github.com/milieuinfo/uigov-web-components/commit/b4e60815f28732c4d6782d3dbdb7b50e564c8797))
* UIG-2669 - registerWebComponents in static blok ([2c76bb6](https://github.com/milieuinfo/uigov-web-components/commit/2c76bb6ef5fe0dda02319febadaa3d23f8644842))

# [1.16.0](https://github.com/milieuinfo/uigov-web-components/compare/v1.15.0...v1.16.0) (2023-09-14)


### Bug Fixes

* UIG-2649 - vl-form - requestValidation - config wordt nu correct doorgegeven ([c8e2691](https://github.com/milieuinfo/uigov-web-components/commit/c8e26919d9ebc52921e029f8a209d134760c8dd1))


### Features

* UIG-2549 - vl-map - OpenLayers bijgewerkt tot v6.15.1 ([0a48632](https://github.com/milieuinfo/uigov-web-components/commit/0a48632ceb81bb649ae4bc69ffe21f0d1ad8d5e0))
* UIG-2553 - vl-map-circle-style - cluster-multiplier toegevoegd zodat verhouding tegenover single feature kan bepaald worden ([f1c220c](https://github.com/milieuinfo/uigov-web-components/commit/f1c220c3708fe846aa390db28334db4a7113d622))
* UIG-2590 - vl-steps - introductie component ([2231b72](https://github.com/milieuinfo/uigov-web-components/commit/2231b72b40d0249bd352fce250988dffac0cce15))
* UIG-2601 - vl-cookie-consent - close event ([4295437](https://github.com/milieuinfo/uigov-web-components/commit/4295437181fea4b525b8d9c7c60a60911e655bf8))
* UIG-2603 - vl-column - push attributen per size ([b6d8c57](https://github.com/milieuinfo/uigov-web-components/commit/b6d8c57de176abc2c72b7c067b157d54eba0f6ec))
* UIG-2614 - beta artifacts naar snapshot-npm publiceren ([c5c11d1](https://github.com/milieuinfo/uigov-web-components/commit/c5c11d1362db2459e94b371ee2a3a335da4713b2))
* UIG-2676 - snapshot releases bouwen vanuit 'develop-*' branches ([533247f](https://github.com/milieuinfo/uigov-web-components/commit/533247fb329243c51bec02518405ddd78bd49f3c))

# [1.15.0](https://github.com/milieuinfo/uigov-web-components/compare/v1.14.0...v1.15.0) (2023-08-30)


### Bug Fixes

* UIG-2538 - vl-document - ontbrekende styling voor title toegevoegd ([1047885](https://github.com/milieuinfo/uigov-web-components/commit/1047885a4b6c4518883ec6df34550591e02e97fe))
* UIG-2550 - vl-form-validation - dot in name attribute ([c421c16](https://github.com/milieuinfo/uigov-web-components/commit/c421c1644e5f4fa3ba6c96e6a2bdbf73db1084f5))
* UIG-2636 - vl-cookie-consent - waarschuwing wordt nu enkel getoond zonder de matomo parameters ([8c6ef66](https://github.com/milieuinfo/uigov-web-components/commit/8c6ef66061254f84af455c0d646905ccbb6882f3))


### Features

* UIG-2635 - vl-cookie-consent - analytics: naamswijziging KBOMG ([09fe6a4](https://github.com/milieuinfo/uigov-web-components/commit/09fe6a4a40dd7a90d7e003a133261a564495a66c))
* UIG-2649 - vl-form - requestValidation methode toegevoegd die kan gebruikt worden zonder submit ([5fc9643](https://github.com/milieuinfo/uigov-web-components/commit/5fc964334d842ec996c1a5c01e8f94797dfcfa0b))

# [1.14.0](https://github.com/milieuinfo/uigov-web-components/compare/v1.13.0...v1.14.0) (2023-08-04)


### Bug Fixes

* UIG-2539 - custom styles in React ([abdd349](https://github.com/milieuinfo/uigov-web-components/commit/abdd3490473134bcb9e8143f0c625dd840d508a0))
* UIG-2551 - vl-modal - werking open attribuut verbeterd ([5e29402](https://github.com/milieuinfo/uigov-web-components/commit/5e29402daac4ffb2ff5a5f62574dc48aaf43d235))
* UIG-2556 - vl-map-select-actions - custom style ([1e26d36](https://github.com/milieuinfo/uigov-web-components/commit/1e26d36306dd05d1593937248f18ceaf68f326c7))
* UIG-2610 - vl-textarea - disabled activeren na initialisatie ([9f0e3e0](https://github.com/milieuinfo/uigov-web-components/commit/9f0e3e099e618f1563822469456f3bf1cbd1e642))
* UIG-2612 - vl-alert - in storybook tonen van de closeable content ([6151b27](https://github.com/milieuinfo/uigov-web-components/commit/6151b279ab6172f1b29322684c10bf80ace7f602))
* UIG-2615 - vl-upload - verbetering van de geldigheid reset ([0830dc5](https://github.com/milieuinfo/uigov-web-components/commit/0830dc56b6d07c3c44b4851b780846548f112166))
* UIG-2627 - de artifacts die in een extra folder zitten kregen niet de juiste versie ([6c0cfa7](https://github.com/milieuinfo/uigov-web-components/commit/6c0cfa7b1fa420539000539e359324b75e0b1b8d))


### Features

* UIG-2529 - herwerking en uitbreiding van de Storybook documentatie ([d980c5b](https://github.com/milieuinfo/uigov-web-components/commit/d980c5b59c9afa8da2c7bddac93b8a6f647ee677))
* UIG-2540 - vl-functional-header - breadcrumb ([78c8d08](https://github.com/milieuinfo/uigov-web-components/commit/78c8d0858fb1a7a15433364eb69f964c78f2bcab))
* UIG-2627 - de monorepo peerDependencies in de [@dom-wc](https://github.com/dom-wc) artifacts het juiste versie nummer geven ([37ca514](https://github.com/milieuinfo/uigov-web-components/commit/37ca514cee26b3227fc751a1dd8e38451c4a805b))

# [1.13.0](https://github.com/milieuinfo/uigov-web-components/compare/v1.12.0...v1.13.0) (2023-07-24)


### Bug Fixes

* stories in de build verwijderen (stories excluden in tsconfig.lib.json geeft IDE problemen) ([245a74b](https://github.com/milieuinfo/uigov-web-components/commit/245a74b37e0287d90877635dd630a6ef7f54ea80))
* UIG-2543 - vl-cookie-consent - Matomo compatibility ([30db0b8](https://github.com/milieuinfo/uigov-web-components/commit/30db0b896467fb4119898565d423f35bed6cb4d9))
* UIG-2560 - vl-map - storybook tests voor GRB lagen ([a1383d9](https://github.com/milieuinfo/uigov-web-components/commit/a1383d91535b0cfd75fecf8d771c48883070a627))
* UIG-2597 - vl-upload - file hashes vergelijking vereenvoudigd ([516ec2b](https://github.com/milieuinfo/uigov-web-components/commit/516ec2b21e7d9cba4de0de92efa993ff90cb120e))
* UIG-2604 - vl-tabs - storybook documentatie ([bdc50cc](https://github.com/milieuinfo/uigov-web-components/commit/bdc50cce2c753d016b5080a1fb0c1d5940bbd5a6))


### Features

* HLPD-64265 - wijziging van de Legacy Storybook referenties ([4f6cd37](https://github.com/milieuinfo/uigov-web-components/commit/4f6cd3720f5b0d47def1a271139352b4a3898b6c))
* KBOMG-259 - vl-spotlight - uitgebreid met subtitles in combinatie met images ([d4f61f1](https://github.com/milieuinfo/uigov-web-components/commit/d4f61f1091ababab692628015a75d35adc0891b2))
* KBOMG-261 - vl-alert-closed event ([2ef08b5](https://github.com/milieuinfo/uigov-web-components/commit/2ef08b5a45760506922404610ee996ff344daad5))
* UIG-2521 - vl-header - configureer sessie bij aanpassing endpoint ([456a9e6](https://github.com/milieuinfo/uigov-web-components/commit/456a9e6c29707f11ad7dda225010ba8c34396d9b))
* UIG-2539 - customCSS property voor components en map ([cf52a10](https://github.com/milieuinfo/uigov-web-components/commit/cf52a106a189db37220cd09bb5437c0ae55edba8))
* UIG-2557 - vl-map-wmts-layer - WMTS request gecorrigeerd voor GeoServers ([2f44acd](https://github.com/milieuinfo/uigov-web-components/commit/2f44acd4f16a67d4fe434ef53ee0b1b98f6f3f63))
* UIG-2577 - nx common-storybook module ([b93791b](https://github.com/milieuinfo/uigov-web-components/commit/b93791bd15288edeeef620526de9d58f2b7551c7))
* UIG-2582 - storybook build in release-and-publish ([dc14bc6](https://github.com/milieuinfo/uigov-web-components/commit/dc14bc6df44a13fcc288aad8fa04ca6d113f5505))
* UIG-2589 - vl-map-vector-layer - pas als layer ingesteld, styles instellen ([30fc455](https://github.com/milieuinfo/uigov-web-components/commit/30fc45555eb31cbdcc7b018b45238621e007510b))
* UIG-2592 - CODEOWNERS toegevoegd ([988aeaf](https://github.com/milieuinfo/uigov-web-components/commit/988aeaf4a837384c56b7249bf7261dc3b566c89b))

# [1.12.0](https://github.com/milieuinfo/uigov-web-components/compare/v1.11.0...v1.12.0) (2023-07-14)


### Features

* UIG-2324 - fat-js van sections ([0673da9](https://github.com/milieuinfo/uigov-web-components/commit/0673da901e4008a1a2d809f7710c7727d631a274))

# [1.11.0](https://github.com/milieuinfo/uigov-web-components/compare/v1.10.0...v1.11.0) (2023-07-13)


### Bug Fixes

* UIG-2525 - vl-side-navigation - niet langer onnodig rerenderen ([7608a46](https://github.com/milieuinfo/uigov-web-components/commit/7608a46d14d2d1e10f83d88f834c0dec9fb2e728))
* UIG-2547 - vl-side-navigation - zoek doorheen shadowroot van elementen tijdens scrollen en wanneer je op een item klikt ([3796534](https://github.com/milieuinfo/uigov-web-components/commit/3796534be659d0b7a7388750dd9b78e4d4c42532))
* UIG-2555 - vl-steps - timeline was gebroken, maar nu niet meer ([a1e4412](https://github.com/milieuinfo/uigov-web-components/commit/a1e4412933afc553c3abb17cecb125fb1402d674))
* UIG-2569 - vl-map-layer-switcher - beschouw enkel HTMLElement nodes om vlMapLayers te bepalen ([cc026a2](https://github.com/milieuinfo/uigov-web-components/commit/cc026a2fc56f53ab2a08552ad35b8e5662b8c0f7))


### Features

* UIG-2488 - vl-map-layer-style - revert cache feature styles ([aad4e85](https://github.com/milieuinfo/uigov-web-components/commit/aad4e85ec024cad48d2ede3fb32b0d6487580512))
* UIG-2520 - vl-upload - uitgebreid met duplicaat detectie op basis van bestandsinhoud ([3b604f3](https://github.com/milieuinfo/uigov-web-components/commit/3b604f38f8b537ec6c43cbb728f1bb4bb9d78abc))

# [1.10.0](https://github.com/milieuinfo/uigov-web-components/compare/v1.9.0...v1.10.0) (2023-07-05)


### Bug Fixes

* UIG-2454 - vl-proza-message - absolute path ([82f83d9](https://github.com/milieuinfo/uigov-web-components/commit/82f83d9044c581a3225c70ab762e9ee8aa183fd8))
* UIG-2486 - vl-map-select-action - typing issue ([4ca1aab](https://github.com/milieuinfo/uigov-web-components/commit/4ca1aabb042bd14468ae53dba91df18764049f21))
* UIG-2523 - vl-textarea - add null checks ([7c0c1b9](https://github.com/milieuinfo/uigov-web-components/commit/7c0c1b915e00f247e7a33e25666d7e30034ddf99))
* UIG-2534 - vl-form-validation - validatie reset toegevoegd ([9880c01](https://github.com/milieuinfo/uigov-web-components/commit/9880c019d0188c9e9a2225f110a68ab6e1ce938a))


### Features

* UIG-2488 - vl-map-layer-style - cache feature styles ([ab658ea](https://github.com/milieuinfo/uigov-web-components/commit/ab658eac5cb12c600373f7951c0cda2d90cd3eb9))
* UIG-2502 - vl-map-layer - voorkom duplicate styling op VlMapLayer element ([b630b0a](https://github.com/milieuinfo/uigov-web-components/commit/b630b0aec9acfd6d92b921740a3a29609bb466c1))
* UIG-2506 - vl-select - disable search ([0f794cd](https://github.com/milieuinfo/uigov-web-components/commit/0f794cd0ff59b56c1406982be346ffb103cea3ac))
* UIG-2508 - vl-map-wms-layer - reactieve attributen ([54fe8f4](https://github.com/milieuinfo/uigov-web-components/commit/54fe8f4916b83bcaf538ca191d2a869ffd80849a))
* UIG-2509 - vl-map-layer-switcher - dynamic layers ([7191796](https://github.com/milieuinfo/uigov-web-components/commit/7191796d7643505a5b118219429d16e43f67c686))
* UIG-2527 - de meest recente Storybook terug aanbieden via GitHub-pages ([9d9887b](https://github.com/milieuinfo/uigov-web-components/commit/9d9887b044213d0a9683ae490808ab78ce684f63))
* UIG-2544 - build aanpassing, max. 3 parallelle jobs ([f5961c0](https://github.com/milieuinfo/uigov-web-components/commit/f5961c0d11416a6e29a2390228ee435bebc9e40c))

# [1.9.0](https://github.com/milieuinfo/uigov-web-components/compare/v1.8.0...v1.9.0) (2023-06-20)


### Bug Fixes

* UIG-2489 - vl-textarea - readonly mode ([9a1aedc](https://github.com/milieuinfo/uigov-web-components/commit/9a1aedccd1902d2992cccad77c8b8862460ed484))
* UIG-2496 - css - achtergrond kleuren voorzien ([1b86bba](https://github.com/milieuinfo/uigov-web-components/commit/1b86bba96f327ee22c748edc9eb1fd3c70db03a4))
* UIG-2503 - vl-form-validation - data-vl-required werkt nu zoals verwacht ([f68be79](https://github.com/milieuinfo/uigov-web-components/commit/f68be79fd36b8ad8b58e0f0d3d09c9c55214ee2f))
* UIG-2510 - vl-map - wacht tussen move en click in vl-map-draw-line-action.tester en vl-map-draw-polygon-action.tester ([7bf60d1](https://github.com/milieuinfo/uigov-web-components/commit/7bf60d1e5b078a5407334e03b17d4aa54cd2b617))


### Features

* UIG-2187 - vl-cookie-consent - uitgebreid met externe configuratie voor matomo ([4475e82](https://github.com/milieuinfo/uigov-web-components/commit/4475e8245ef1ae7bfe377163652fce48f5044ba5))
* UIG-2466 - bamboo build ([616397b](https://github.com/milieuinfo/uigov-web-components/commit/616397b6418bde560dbd294c6b323f123be358b1))
* UIG-2486 - vl-map-select-actions - selecteren over meerdere lagen ([eaa7744](https://github.com/milieuinfo/uigov-web-components/commit/eaa7744aa50320d22405380c359f9aa5bbe5749e))
* UIG-2504 - vl-form - validatie voor dynamische toegevoegde form-elementen ([7964e75](https://github.com/milieuinfo/uigov-web-components/commit/7964e75487d78ab7e652e2de0e017486cf49354c))
* UIG-2505 - vl-form - native-validation attribuut toegevoegd ([4cc736d](https://github.com/milieuinfo/uigov-web-components/commit/4cc736d2ea0bf208cfd66f56a061b2a5f0dc279f))

# [1.8.0](https://github.com/milieuinfo/uigov-web-components/compare/v1.7.0...v1.8.0) (2023-06-02)


### Bug Fixes

* UIG-2477 - vl-functional-header - back link extra spatie ([dfb5dfd](https://github.com/milieuinfo/uigov-web-components/commit/dfb5dfd68f2e7020e5cb8d433841fae649094dbe))
* UIG-2483 - vl-functional-header - gedrag tabs ([8085cd9](https://github.com/milieuinfo/uigov-web-components/commit/8085cd910f046196aa9f18ac98a9ce65cbed8cab))
* UIG-2487 - vl-info-tile - positie pijltje ([78dc37d](https://github.com/milieuinfo/uigov-web-components/commit/78dc37d120969806978631ea28d10c8ec17d6792))
* UIG-2490 - vl-side-navigation - terug werkbaar gemaakt in shadow dom ([2771c7b](https://github.com/milieuinfo/uigov-web-components/commit/2771c7b7f28c720f51b60f6a5ba5ce3bb52b2855))


### Features

* UIG-2478 - vl-accessibility, vl-cookie-statement, vl-privacy - uitgebreid met headerSlot ([c5aecf3](https://github.com/milieuinfo/uigov-web-components/commit/c5aecf30abfe4065d9770cda5fd01893430b2b53))
* UIG-2484 - vl-tabs - tab styling ([5b35427](https://github.com/milieuinfo/uigov-web-components/commit/5b354272e7d1b69ac5e4c267625f1059ff7402c5))
* UIG-2489 - vl-textarea - uitbreiden met readonly attribuut ([465cdec](https://github.com/milieuinfo/uigov-web-components/commit/465cdec12fc46c8b67a2c5c405d3f2b311e702cc))
* UIG-2497 - vl-tabs - tabpanel outline verwijderd ([fd2061a](https://github.com/milieuinfo/uigov-web-components/commit/fd2061aaae5eb3d7f129dd49653fcc9e3f7cfd3b))

# [1.7.0](https://github.com/milieuinfo/uigov-web-components/compare/v1.6.0...v1.7.0) (2023-05-24)


### Bug Fixes

* UIG-2492 - vl-side-navigation - window.vl fix toevoegen in scrollspy.js ([7cbd9e0](https://github.com/milieuinfo/uigov-web-components/commit/7cbd9e05840200272bd64698b50df97748f3c6e1))


### Features

* UIG-2314 - vl-map - storybook verbeteringen ([668667f](https://github.com/milieuinfo/uigov-web-components/commit/668667f80756e376dded41b6cfc92aadd4ff3c47))
* UIG-2316 - scss preprocessing ([6cd8066](https://github.com/milieuinfo/uigov-web-components/commit/6cd80662bbbd752dd95d07b0fc232447c9941926))
* UIG-2393 - vl-textarea - stylen van de inhoud in rich-text mode ([0a9cadb](https://github.com/milieuinfo/uigov-web-components/commit/0a9cadba2361cde1dce11b1a7b9394d11259fda4))
* UIG-2418 - vl-autocomplete - loading animatie optioneel maken ([8a6b20d](https://github.com/milieuinfo/uigov-web-components/commit/8a6b20d6c3d63c1879a65e19af5a644ff93f5e59))
* UIG-2421 - vl-accordion - icoon ([ac6bf19](https://github.com/milieuinfo/uigov-web-components/commit/ac6bf19fd5a02fb86a02af88fdf5f8cf2ca4311c))
* UIG-2431 - vl-select - removeActiveItems methode ([bb5b4ff](https://github.com/milieuinfo/uigov-web-components/commit/bb5b4ffc81a4ffda1c75bcf2fb1f9d77612425d6))
* UIG-2433 - vl-breadcrumb - style item anders indien geen href ([c5a32dc](https://github.com/milieuinfo/uigov-web-components/commit/c5a32dc73d73d39f9c9eda878d2d58a6bbbdda1b))
* UIG-2434 - vl-tabs - verwijder href als links uitgeschakeld zijn ([9184374](https://github.com/milieuinfo/uigov-web-components/commit/91843743c651870fe16d4607ce163e031d8809de))
* UIG-2436 - vl-side-sheet - uitbreiden mogelijkheden om breedte aan te passen ([76303f3](https://github.com/milieuinfo/uigov-web-components/commit/76303f31b1bf6c2f1437be6b1529777a2109abbb))
* UIG-2438 - vl-tabs - tabs pane observeer title ([7b20b21](https://github.com/milieuinfo/uigov-web-components/commit/7b20b218700c0d1afbd18ab9900dc29ad0ab3f42))
* UIG-2454 - vl-proza-message - baseUrl attribuut ([d5e451f](https://github.com/milieuinfo/uigov-web-components/commit/d5e451f01fae0639ffbe0befaa4e5264853793b8))
* UIG-2458 - vl-input-field - vl-data-disabled voegt ook native disabled attribuut toe ([bcbe8fb](https://github.com/milieuinfo/uigov-web-components/commit/bcbe8fbf3b72471b5cea1f5ab26c9bdb773d8797))

# [1.6.0](https://github.com/milieuinfo/uigov-web-components/compare/v1.5.0...v1.6.0) (2023-05-05)


### Bug Fixes

* UIG-2419 - vl-toggle-button - kan nu ook error status tonen zonder actief te zijn ([aaeafb0](https://github.com/milieuinfo/uigov-web-components/commit/aaeafb0da81f73e0b83b6e6a29ecfa790fb40938))
* UIG-2424 - vl-functional-header - tabs niet gedeactiveerd ([8f7a586](https://github.com/milieuinfo/uigov-web-components/commit/8f7a586ad6873003048021f205c0c0d827149504))
* UIG-2425 - vl-multiselect foutief icoon ([1194d38](https://github.com/milieuinfo/uigov-web-components/commit/1194d387a93c226a204743bc3debeb74438d0f1c))
* UIG-2450 - vl-radio foutieve styling disabled ([a9a5fbe](https://github.com/milieuinfo/uigov-web-components/commit/a9a5fbe5a81fe77d6e3f90db13ddf522b1ffe627))
* vl-upload - in Storybook stond er een 0 te veel bij de upload grootte - 2000000 = 2MB ([8d7e956](https://github.com/milieuinfo/uigov-web-components/commit/8d7e956cdda9fabb2e1036d3eaca69048a281051))


### Features

* UIG-2286 - vl-side-navigation - uitbreiden met responsiveness ([1bf211a](https://github.com/milieuinfo/uigov-web-components/commit/1bf211a4894e20feceb44d33d3fb064247b5e6a8))
* UIG-2358 - introductie vl-map-loading-indicator component ([43bf8c9](https://github.com/milieuinfo/uigov-web-components/commit/43bf8c9ae75361a748c31f11b0bd5965b17b2371))
* UIG-2429 - vl-data-table - collapsed view styling ([cc3fbd2](https://github.com/milieuinfo/uigov-web-components/commit/cc3fbd22c96cd1703b0362d53c55a3cc05d0aa32))
* UIG-2440 - vl-data-table - lege cellen ([87c94c3](https://github.com/milieuinfo/uigov-web-components/commit/87c94c39bdb894c859cc3a15e362870c7e406922))
* UIG-2446 - vl-cookie-consent analytics uitbreiden voor Kruispuntbank Omgeving ([f0e65ac](https://github.com/milieuinfo/uigov-web-components/commit/f0e65ac5d5edebd1b4c834b846a3c1da05bc6724))

# [1.5.0](https://github.com/milieuinfo/uigov-web-components/compare/v1.4.0...v1.5.0) (2023-04-21)


### Bug Fixes

* OMGVN-9313 - init vl-map-features-layer vanuit connectedCallback ([cbfb966](https://github.com/milieuinfo/uigov-web-components/commit/cbfb966130f855df578bbe7ea2d9289c1445962f))
* UIG-2386 - vl-accordion nested accordions fix ([e9048b8](https://github.com/milieuinfo/uigov-web-components/commit/e9048b8e7c2e82abc9525440fe33be949bb01232))
* UIG-2423 - vl-map playground Cypress test ([2c475f7](https://github.com/milieuinfo/uigov-web-components/commit/2c475f770220abef4fdf11c0fd691b26a7a0f9e7))


### Features

* UIG-2294 - vl-map-baselayer - uitbreiden met optionele achtergrondlaag ([68176a6](https://github.com/milieuinfo/uigov-web-components/commit/68176a60b0097fca2895e7b964334d2fbad3367a))
* UIG-2359 - uitbreiden functionaliteit van toggle-knop in de side-sheet ([6bd489e](https://github.com/milieuinfo/uigov-web-components/commit/6bd489ee40f56dda8d789855e48296ca4f01120a))
* UIG-2410 - vl-map-layer opacity ([5be32c8](https://github.com/milieuinfo/uigov-web-components/commit/5be32c839c82a6f662d45c9b3ff5903ca110f084))
* UIG-2411 - vl-input-slider verbeteringen ([da80e6a](https://github.com/milieuinfo/uigov-web-components/commit/da80e6ae1def0dbfb7d42a12a0698006c725c013))
* UIG-2416 - vl-checkbox storybook verbeteringen ([668fe28](https://github.com/milieuinfo/uigov-web-components/commit/668fe28494276bc74bf8d6692ef57c49e87460a2))
* UIG-2423 - fix layer-switcher tests & cypress tests voor map inschakelen voor CI / GitHub Actions ([0eabe92](https://github.com/milieuinfo/uigov-web-components/commit/0eabe9254a0c0c178e5df9a256212126694e403d))

# [1.4.0](https://github.com/milieuinfo/uigov-web-components/compare/v1.3.0...v1.4.0) (2023-03-29)


### Bug Fixes

* 1.3.0 hotfix - prettier dependency + kleine verbeteringen ([0210aa9](https://github.com/milieuinfo/uigov-web-components/commit/0210aa9618353c33ebf983df9e37696f783984d4))
* correctie git branching strategie - bij de cherry-pick van de hotfix de tag en de changelog niet meenemen ([fb38411](https://github.com/milieuinfo/uigov-web-components/commit/fb384117d54ee83e30ca419f5193c68d2c06bba8))
* de build stoppen als de meest recente commit '[skip ci]' bevat ([30430d0](https://github.com/milieuinfo/uigov-web-components/commit/30430d06492814b44dde8fdb64fd830a0e8f7ed6))
* UIG-2307 - upgrade naar Node v18 van de build docker image ([6f47c42](https://github.com/milieuinfo/uigov-web-components/commit/6f47c429c3aff4dcda2f6e66cabf3b3ec94cf277))
* UIG-2394 - vl-textarea Storybook correctie ([8ad4f3a](https://github.com/milieuinfo/uigov-web-components/commit/8ad4f3a39094e79fd4a4ffb7cc42b9e9133e552d))


### Features

* UIG-2307 - technische package upgrades ([13b040d](https://github.com/milieuinfo/uigov-web-components/commit/13b040d95e810c2b35aa067192a4d17311032ba8))
* UIG-2326 - vl-upload - nieuw reset-form-on-clear attribuut ([781f19f](https://github.com/milieuinfo/uigov-web-components/commit/781f19f8d1f94b75591dffe336e86d592d440d37))
* UIG-2352 - vl-map - re-render na toevoegen en verwijderen van map-layers uit vl-map ([04bf968](https://github.com/milieuinfo/uigov-web-components/commit/04bf96879fba53ecb7014eedca264f7514c0637a))
* UIG-2380 - vl-accordion bold, disabled en padding ([67b4275](https://github.com/milieuinfo/uigov-web-components/commit/67b42754ea817c132614371d9b25e44993d06ec9))
* UIG-2388 - vl-map zonder border ([5e95189](https://github.com/milieuinfo/uigov-web-components/commit/5e95189202a2f17d2a081585bf068837478969ab))
* UIG-2389 - vl-map full height ([e7aa06c](https://github.com/milieuinfo/uigov-web-components/commit/e7aa06c9aaed618f3aba56f730b033bbfaa07e76))
* UIG-2390 - vl-tabs storybook en cypress verbeteringen ([1306808](https://github.com/milieuinfo/uigov-web-components/commit/130680827e19988ce952d12b491790ec43c9f74d))
* vl-map-action-control toegevoegd ([ec5ef1a](https://github.com/milieuinfo/uigov-web-components/commit/ec5ef1afcc95afc633b1a821f68b2d3ff27aaee1))

# [1.3.0](https://github.com/milieuinfo/uigov-web-components/compare/v1.2.0...v1.3.0) (2023-03-10)


### Bug Fixes

* OMGVN-9147 - in een responsive layout moet het clear icoon dezelfde grootte behouden ([f23e912](https://github.com/milieuinfo/uigov-web-components/commit/f23e91257d7f441788f30666a2b339fd14157145))
* OMGVN-9149 - featureZIndex property om te voorkomen dat feature text op de kaart door elkaar komt te staan ([bb8378c](https://github.com/milieuinfo/uigov-web-components/commit/bb8378cdd1430930ffacc956ee67074c90c0d1d0))


### Features

* KBOMG-81 - nieuwe vl-accordion-list component ([b917acc](https://github.com/milieuinfo/uigov-web-components/commit/b917acc7c190941ebf53c1ef382406eaf25fc1d4))
* UIG-2135 - vl-tabs disable-links attribuut ([5e88a4f](https://github.com/milieuinfo/uigov-web-components/commit/5e88a4f182c46740f6e2304ba3bb8550aeb9ebf1))
* UIG-2179 - releases via Bamboo uitvoeren ([c67c85b](https://github.com/milieuinfo/uigov-web-components/commit/c67c85bd436d38b80196c4d4b97f2f8add17e863))
* UIG-2305 - voor textarea baseUrl updaten naar CDN link ([47254ce](https://github.com/milieuinfo/uigov-web-components/commit/47254ce6e69347390365d15fbea9b1151164f228))
* UIG-2335 - z-index op 0 gezet in de VlMap ([99b3f27](https://github.com/milieuinfo/uigov-web-components/commit/99b3f27c03bcf6cf5742596cbbfe2a0d88514f53))
* UIG-2342 - vl-input-slider ([01f312a](https://github.com/milieuinfo/uigov-web-components/commit/01f312a1c3f5b642a724f5d522fe90f887af50f6))
* UIG-2343 - vl-functional-header ondersteuning voor tabs ([4ccb4ff](https://github.com/milieuinfo/uigov-web-components/commit/4ccb4ff1229b862891cf7ba70333e4679387fc2f))
* UIG-2351 - map search side sheet ([5bc5d08](https://github.com/milieuinfo/uigov-web-components/commit/5bc5d08c922cec8720025b96d9ad08c97c8103e4))
* UIG-2387 - vl-functional-header configureerbare margin en breedte ([28329b9](https://github.com/milieuinfo/uigov-web-components/commit/28329b9508bc9b41e5189e893d1420b855bea70f))

# [1.2.0](https://github.com/milieuinfo/uigov-web-components/compare/v1.1.0...v1.2.0) (2023-02-27)


### Features

* UIG-2255 - rich-data-table verbeteringen ([6d9b090](https://github.com/milieuinfo/uigov-web-components/commit/6d9b090ce9fa6962d71404ee09955d55032ee40f))
* UIG-2264 - onnodige console.log's verwijderen ([f97d5bc](https://github.com/milieuinfo/uigov-web-components/commit/f97d5bcc4e8efebd2d062b2dcc93435a480f5dc9))
* UIG-2292 - properties collapsed ([b6e28c3](https://github.com/milieuinfo/uigov-web-components/commit/b6e28c3125ee3f7b6efe1a54712a384ece938a58))
* UIG-2303 - accordion on toggle event ([5678ae6](https://github.com/milieuinfo/uigov-web-components/commit/5678ae6c95ee0a5240aab442dfc59726e31bbeef))
* UIG-2308 - basis + ontwikkeling documentatie in Storybook ([4e22ffe](https://github.com/milieuinfo/uigov-web-components/commit/4e22ffeb1f6de6cb4f5027ee22a01752772bb9b2))
* UIG-2313 - data-table verbeteringen ([788e350](https://github.com/milieuinfo/uigov-web-components/commit/788e35078387f5910086c1e348dfe8298df89577))
* UIG-2315 - side navigation verbeteringen ([94cb10c](https://github.com/milieuinfo/uigov-web-components/commit/94cb10c4bdf710028b78d7e972177e939ac33d35))
* UIG-2329 - properties verbeteringen ([52709dc](https://github.com/milieuinfo/uigov-web-components/commit/52709dc870586b25b105ab2a85103ceb141847fb))
* UIG-2338 - vl-map-side-sheet right ([12801fe](https://github.com/milieuinfo/uigov-web-components/commit/12801feef5a87ff716a282b47e7cf8fc5f550fae))

# [1.1.0](https://github.com/milieuinfo/uigov-web-components/compare/v1.0.1...v1.1.0) (2023-02-08)


### Bug Fixes

* in de TinyMCE configuratie van vl-textarea de referentie naar vl-elements.scss verwijderd ([48c8783](https://github.com/milieuinfo/uigov-web-components/commit/48c8783aa541a3c4ebd9ab176cf4b31883f240d2))
* UIG-2297 - fix webComponent decorator voor VlPropertiesComponent ([11acbff](https://github.com/milieuinfo/uigov-web-components/commit/11acbffdd3d54c7d34c998087ba136d379f0cffa))
* UIG-2302 - vl-map met meerdere WMS layers wordt niet goed gerendered ([6b6cbad](https://github.com/milieuinfo/uigov-web-components/commit/6b6cbadee0f5c9423f92f705bedf218254668e1e))


### Features

* KBOMG-27 - vl-map-click-action component ([0a1f9e4](https://github.com/milieuinfo/uigov-web-components/commit/0a1f9e4e09f8b6cfd758424a11c2327c92c91725))
* optimalisatie mbt github-actions caching ([064a73a](https://github.com/milieuinfo/uigov-web-components/commit/064a73a047e4a9d77e8eed9276e5c041374e60c7))
* UIG-1497 - functional header verbeteringen ([8610928](https://github.com/milieuinfo/uigov-web-components/commit/861092844105cff96cd918f14a51c62560f9e928))
* UIG-2178 / UIG-2260 - header en footer ([6dc84f0](https://github.com/milieuinfo/uigov-web-components/commit/6dc84f0778fa78459d0fff55006f9bdff4709695))
* UIG-2263 - vervangen van Gegevensbeschermingsautoriteit door Vlaamse Toezichtscommissie ([c7ccdfe](https://github.com/milieuinfo/uigov-web-components/commit/c7ccdfe8a0ce7f5397c4a5de8dcb3eadf2c90190))
* UIG-2280 - toevoegen van inzage cookie consent configuratie aan analytics.utils.ts (37, 38, 27, 28, 62) ([0c97421](https://github.com/milieuinfo/uigov-web-components/commit/0c9742180bbbfc5ce02f192be224b6aeb57ebefb))
* UIG-2287 - richtlijn Storybook en Cypress  ([31fba0c](https://github.com/milieuinfo/uigov-web-components/commit/31fba0c7ac638748c2a97c429640d78dbe21de5c))
* UIG-2301 - vl-header uitgebreid met simple mode ([fbdbf02](https://github.com/milieuinfo/uigov-web-components/commit/fbdbf02905e3392581c5840a95add2b65cd7f48c))

## [1.0.1](https://github.com/milieuinfo/uigov-web-components/compare/v1.0.0...v1.0.1) (2023-01-31)


### Bug Fixes

* aanmaak van map files vermijden bij scss omzetting ([0b3084c](https://github.com/milieuinfo/uigov-web-components/commit/0b3084c99c171e910604cfa78736d7e2747c6beb))

# 1.0.0 (2023-01-31)


### Bug Fixes

* aanpassingen mbt release v1.0.0 ([16aea5d](https://github.com/milieuinfo/uigov-web-components/commit/16aea5ddf5ee94b22ed3624115ba7ee1c578716b))
* ci-applications mag enkel publiceren naar github-pages voor een build van de main of 1 van de beta branches ([3e07136](https://github.com/milieuinfo/uigov-web-components/commit/3e0713602695563a81e40cac3d8d39d49879af9d))
* de .js.map bestanden zijn ongeldig (refereren naar .ts bestanden die niet in de artefact zitten) - verwijderd (moet opgelost worden in de webpack build) ([a98632b](https://github.com/milieuinfo/uigov-web-components/commit/a98632b9f05e260bf91f47be3f3d7334e066ec9e))
* geen source-map's meer genereren ([8274d4c](https://github.com/milieuinfo/uigov-web-components/commit/8274d4c09c3135080313ca122c9420ddd77b43bc))
* lit als een expliciete dependency opgenomen voor components / map / sections ([5077134](https://github.com/milieuinfo/uigov-web-components/commit/5077134a3bd34c7d77a3ddfba7a219c296888bb1))
* onder Safari werkten build-in custom elements niet ([bcbc622](https://github.com/milieuinfo/uigov-web-components/commit/bcbc622fa6a534becc9b05d67007c7233da1b7a2))
* ook de .css.map bestanden zijn ongeldig ([b3f2949](https://github.com/milieuinfo/uigov-web-components/commit/b3f29499dbac2167f6ba267187a4c160827e0853))
* UIG-1287 - toelaten om keyboard te disablen voor vl-map component ([81b6035](https://github.com/milieuinfo/uigov-web-components/commit/81b6035076e3453cf718f7c3354e5ed29cd6aa39))
* UIG-2133 - vl-pill checkable state is nog aanpasbaar indien disabled ([37cb7a6](https://github.com/milieuinfo/uigov-web-components/commit/37cb7a6ed540b74c2eb261bad1a4edd85b697b97))
* UIG-2248 - value objects in een apart model.ts bestand ([1f5ef3d](https://github.com/milieuinfo/uigov-web-components/commit/1f5ef3dba3c96dde0e859c41d97cc4c1eddad6aa))
* UIG-2249 - TYPE van vl-pill ([6a82a0c](https://github.com/milieuinfo/uigov-web-components/commit/6a82a0ce8d4c9b2b7b10b1d20726f5faf1b235d8))
* UIG-2251 - missende attributen toegevoegd ([c0308e8](https://github.com/milieuinfo/uigov-web-components/commit/c0308e8d7d2a0acd9e5b48647345c57e4ff53f94))
* UIG-2278 - vl-side-navigation.lib.js ([105d726](https://github.com/milieuinfo/uigov-web-components/commit/105d726ac88a233ae30adb85cbaa9e14deedede4))
* UIG-2283 - pill icon is fout ([16f3220](https://github.com/milieuinfo/uigov-web-components/commit/16f32208604d0447b96e4865652036b4811052d7))
* UIG-2288 - vl-side-navigation-reference voegt extra blanco pagina's toe tijdens printen in Chrome ([3667d78](https://github.com/milieuinfo/uigov-web-components/commit/3667d7810035a7a5e90b43173de3f9e78b9242e2))
* vl-proza-message-preloader.component toegevoegd in de barrel file van de components ([18b9556](https://github.com/milieuinfo/uigov-web-components/commit/18b95562259f0e5b1d776c57c4d0f6902836e9e0))


### Features

* [@domg-wc](https://github.com/domg-wc) als scope voor de web-component packages ipv [@domg-lib](https://github.com/domg-lib) ([e6a8485](https://github.com/milieuinfo/uigov-web-components/commit/e6a84852022cb6bf4bcb5df0a61b536a0562da6c))
* @semantic-release/github configuratie ([7d9f3ce](https://github.com/milieuinfo/uigov-web-components/commit/7d9f3ce94b23b4e65c58edfafc9f6477844a6f6a))
* algemene scss aanbieden vanuit common-utilities ([f663f13](https://github.com/milieuinfo/uigov-web-components/commit/f663f13e14d175ad6e16a7889f2e2784cb8d5197))
* algemene verbeteringen ([e4a7a88](https://github.com/milieuinfo/uigov-web-components/commit/e4a7a88b9f5eb9b006671420a2478ffdfdf63a1a))
* consistente prettier regels ([31891c5](https://github.com/milieuinfo/uigov-web-components/commit/31891c58cffcbb641b873e760d882dc328fcedec))
* in de artefact '@dom-lib/elements' naast 'vl-elements.css' ook een 'vl-elements.css.js' aanbieden ([2b36041](https://github.com/milieuinfo/uigov-web-components/commit/2b360411daee03845132b1590cb3644e119bd5a0))
* nieuwe opzet ([b72c045](https://github.com/milieuinfo/uigov-web-components/commit/b72c04521625a64f19fd120409dc8da8dff1dff3))
* starten met een beta versie ([af43e0b](https://github.com/milieuinfo/uigov-web-components/commit/af43e0bae787013bd48fc65af0c4d6bad31658d9))
* UIG-2251 - storybook docs verbetering - vl-progress-bar voorbeeld ([03a2594](https://github.com/milieuinfo/uigov-web-components/commit/03a259448b6b49bc3cae88d988cda9be08385b75))
* UIG-2265 - map omgezet naar typescript ([66e8fc6](https://github.com/milieuinfo/uigov-web-components/commit/66e8fc6c0c48ded1783bea0cd1c6f998ed228964))
* UIG-2275 / UIG-2276 - aanpassingen aan de testers ([a32cb04](https://github.com/milieuinfo/uigov-web-components/commit/a32cb042bebff8ff9c29811c1be4bfb626e9cf30))
* UIG-2284 - ondersteuning voor named imports ([1e56ef8](https://github.com/milieuinfo/uigov-web-components/commit/1e56ef81279e77528db908831d9bcabd195e6c8e))
* UIG-2295 - develop branches ipv beta branches - de beta suffix blijft behouden ([09e1794](https://github.com/milieuinfo/uigov-web-components/commit/09e17945422f5be3da9080404fbe06a0860f7ad4))
* UIG-2295 - opsplitsen monorepo - aanpassingen ([18d9e18](https://github.com/milieuinfo/uigov-web-components/commit/18d9e182f9eda2bbb11ae19c94994a2e1e8b067b))
* UIG-2295 - opsplitsen monorepo - opkuis en hernoeming ([636dc67](https://github.com/milieuinfo/uigov-web-components/commit/636dc67b1063e41eeb6939eb745d23226997c36d))
* UIG-2295 - opsplitsen monorepo - web-components subfolder verwijderd ([b707f8b](https://github.com/milieuinfo/uigov-web-components/commit/b707f8b5d99383a92ec457f09adbad04b5eb4016))
* vl-map verbeteringen ([41e16f1](https://github.com/milieuinfo/uigov-web-components/commit/41e16f1eb69c1866a2f1d55bcac42b01cb998981))
