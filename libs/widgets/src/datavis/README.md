# Datavis: hoe het werkt

`@domg-wc/widgets/datavis` bouwt een grafiek op met webcomponenten, volgens het patroon **bron → panel → visual**.
De grafieken tekenen we met [Plotly](https://plotly.com/javascript/): hover, assen en export zijn ingebouwd. Wat
Plotly niet goed doet (tooltip, labels, kleuren), doen we zelf.

Dit bestand is voor wie aan de bibliotheek werkt. Hoe je ze gebruikt, staat in Storybook onder
_Widgets - Datavis/Overzicht_.

```html
<vl-datavis src="/api/elf/sensors/ELF_L_0004" period="24h">
    <vl-datavis-panel heading="Magnetische fluxdichtheid" subheading="Temse, laatste 24 uur">
        <vl-datavis-time-range></vl-datavis-time-range>
        <vl-chart-line>
            <vl-chart-reference value="0.4" label="Vlaamse streefwaarde"></vl-chart-reference>
        </vl-chart-line>
        <vl-datavis-reading-guide><vl-paragraph>Elke lijn is een meetpunt.</vl-paragraph></vl-datavis-reading-guide>
    </vl-datavis-panel>
</vl-datavis>
```

## Bouwstenen

| Laag      | Elementen                                                                                                                                                                           | Wat het doet                                                                      |
| --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| **Data**  | `vl-datavis`, `vl-datavis-select-measuring-point`                                                                                                                                   | Haalt de data op voor een periode en deelt ze met alles erin. Tekent zelf niets.  |
| **Panel** | `vl-datavis-panel`, `vl-datavis-time-range`, `vl-datavis-key-figures`, `vl-datavis-reading-guide`, `vl-datavis-about`, `vl-datavis-download-button`, `vl-datavis-fullscreen-button` | Vertelt het verhaal rond één grafiek: kop, periode, kerncijfers, tabel en uitleg. |
| **Chart** | `vl-chart-line`, `vl-chart-reference`                                                                                                                                               | Tekent de data, met eenheid en bron eronder.                                      |

Het panel toont altijd een tabel met de cijfers (`vl-table`), en standaard een rij controls (PNG, schermvullend) en
"Over deze data". Zet je zelf een onderdeel in het panel, dan vervangt het alleen dát standaardonderdeel.

## Mappen

| Map            | Wat                                                                                                  |
| -------------- | ---------------------------------------------------------------------------------------------------- |
| `vl-datavis.*` | De root, bovenaan de map: haalt de data op en houdt de periode bij. Deelt ze via `sourceContext`.    |
| `source/`      | Hoe de root een bron leest: SensorThings en de metadatacatalogus. Geen component.                    |
| `panel/`       | `vl-datavis-panel` (met `panelContext`) en zijn onderdelen, elk in een map. Gedeeld: `panel/utils/`. |
| `chart/`       | `chart-base/` met `VlChart`, Plotly-layout, kleuren en PNG-export; de grafiektypes elk in een map.   |
| `layouts/`     | Rekent uit hoe de data getekend wordt: assen, traces, labels, hover, opmaak van getallen en tijd.    |
| `models/`      | Enkel types: het datacontract (`ChartModel`), de toestand (`DataState`) en de periode.               |
| `utils/`       | Wat meer dan één domein gebruikt: toestand, validatie, reeksen, bronnen, periodes, `consumeContext`. |
| `stories/`     | Het _Overzicht_, de stories van de root, gedeelde story-hulp en `data/sample-data/`.                 |

Elk component heeft een eigen map met zijn code, Cypress-test (`*.cy.ts`), `stories/` en `index.ts`, zoals in
`libs/components`. Een bestand staat in de laagste map die al zijn gebruikers bevat: naast zijn component als enkel
dat component het gebruikt, anders in `utils/` van het domein of van de root. Een context staat naast het component
dat hem geeft (`vl-datavis.context.ts`, `vl-datavis-panel.context.ts`); een event in het component dat het verstuurt
(`CHART_CHANGE_EVENT` in `vl-chart.component.ts`), zoals in `libs/structures`. `source/` is een bewuste uitzondering: de
map groepeert hoe data gelezen wordt, ook al gebruikt `chart` de metadatacatalogus.

De imports gaan één richting uit: `panel` en `chart` → de root-bestanden (`vl-datavis.context.ts`), `layouts`, `models`
en `utils`. Verder leest de root uit `source` en luistert naar het event van `panel/time-range`; het panel luistert naar
het event van `chart`; `chart` leest uit `source` voor de metadatacatalogus.

## Zo tekent een grafiek

`VlChart` (abstract) doet alles wat voor elk grafiektype gelijk is. `#draw()` volgt altijd dezelfde volgorde
(Template Method):

1. Het thema lezen: kleuren en font uit de Flux-tokens (`readChartTheme`).
2. `beforeLayout`: het type beslist wat de layout nodig heeft.
3. `buildTraces`: wat het type tekent.
4. De referentielijnen plaatsen en de waarde-as bepalen.
5. De layout bouwen (`buildPlotLayout`) met `buildMargin` en `buildChartLayout`.
6. `Plotly.react` tekent; daarna koppelt `ChartInteractionController` de hover.
7. `buildRelayout`: wat het type pas kan schikken als Plotly de assen geplaatst heeft (`Plotly.relayout`).

Een grafiektype vult deze hooks in:

| Hook                                  | Standaard              | `VlChartLineComponent`                |
| ------------------------------------- | ---------------------- | ------------------------------------- |
| `buildTraces(model, theme)`           | verplicht              | één lijn per reeks                    |
| `beforeLayout(model, theme)`          | niets                  | kiest directe labels of een legende   |
| `buildMargin(model, theme)`           | `chartDefaults.margin` | rechts ruimte voor de directe labels  |
| `buildChartLayout(model, theme)`      | `{}`                   | de directe labels als annotaties      |
| `renderLegend()`                      | niets                  | de legende, als de labels niet passen |
| `buildRelayout(model, theme, pixels)` | `{}`                   | labels die elkaar raken uit elkaar    |

Alleen `beforeLayout` verandert state. De `build…`-hooks lezen die beslissing en veranderen zelf niets.

Twee controllers helpen `VlChart`:

- `ChartInteractionController`: waarden lezen met muis, toetsenbord of tik. Beslist wat in de tooltip staat en wat
  de schermlezer voorleest; `VlChart` tekent de tooltip.
- `ReferenceTagsController`: houdt de `vl-chart-reference`-tags in de grafiek bij en tekent opnieuw als ze veranderen.

## Hoe data stroomt

- Een visual krijgt een model via `.model`, of leest de dichtstbijzijnde `vl-datavis` (`sourceContext`). Met `.model`
  wint dat.
- De visual bepaalt de toestand met `classifyDataState`: `loading`, `data` (een onderbreking zit in het model zelf),
  `empty` of `error`. Zonder `src` deelt `vl-datavis` de toestand `idle`: er is nog niets te laden.
- Elke nieuwe toestand meldt de visual met het event `vl-chart-change`.
- `vl-datavis-panel` vangt dat event op en deelt de toestand via `panelContext`. Tabel, controls en uitleg lezen die
  context; ze kennen elkaar en de visual niet. Van de visual kent het panel enkel `buildPng()` (`PanelVisual`).
- `vl-datavis-time-range` vraagt een andere periode met `vl-datavis-time-range-request`. De bron haalt dan nieuwe data op; een nieuwe
  vraag breekt de vorige af.
- De bron vraagt elke kalendermaand apart en alles tegelijk (`splitByMonth`). Per maand leest ze de rijen als
  `ObservationRows` (twee `Float64Array`s); een voorbije maand bewaart `observationCache` voor de hele pagina. Pas na
  het samenvoegen van de maanden maakt `readSensorThings` de reeks, zodat een onderbreking op een maandgrens ook telt.
- Elke consumer leest zijn context met `consumeContext`. Wordt de bron of het panel pas na hem geregistreerd, dan
  vraagt hij opnieuw zodra die er is.

## Afspraken

**Data**

- Bij een onderbreking (`NaN`) stopt de lijn. We tekenen er nooit overheen.
- Een lijn tekent enkel de metingen die op die breedte nog te zien zijn: per pixel de eerste, laagste, hoogste en
  laatste (M4, `m4-points.ts`). Het zijn echte metingen, niets wordt gemiddeld; elke piek blijft. Een jaar
  minuutdata wordt zo enkele duizenden punten. De kolommen zijn die van het tekenvlak (`PixelColumns`, bepaald in
  `vl-chart` bij elke tekening: de breedte zonder de marges, maal `devicePixelRatio`, over het bereik van de x-as):
  enkel dan is het beeld gelijk aan dat van alle data. De PNG heeft haar eigen kolommen (maal `PNG_SCALE`) en krijgt
  daarom eigen traces. De data zelf blijft volledig: tabel, CSV en kerncijfers gebruiken
  alles. De tooltip valt enkel op getekende punten.
- Meer dan zes reeksen (`MAX_SERIES`) is een fout: de grafiek toont de fouttoestand.
- Een periode is een reeks volle kalenderdagen in lokale tijd, nooit voorbij vandaag.
- Datums en tijden staan overal in één nl-BE-stijl ("1 dec 2025, 14:35"), in de tijdzone van de lezer. De tooltip en
  de tabel noemen die tijdzone; de CSV schrijft ISO 8601 met het verschil met UTC (`2025-12-01T14:35:00+01:00`).
- Titel, eigenaar, licentie en open data van een bron komen uit het ISO 19139-record in de metadatacatalogus. Het
  JSON-LD-formaat van de catalogus volstaat niet: het mist de INSPIRE-code voor publieke toegang.

**Uitzicht**

- De waarde-as bevat altijd 0 en rondt af naar een ronde stap (1, 2 of 5), met hoogstens zes stappen.
- Reekskleuren komen uit het omgevingspalet v6.1 (`vl-chart.palette.tokens.json`), in een vaste volgorde. Nooit
  statuskleuren.
- Neutrale kleuren en font komen uit Flux-tokens (`vl-chart.css.ts`). Plotly kent geen `var()`, daarom lezen
  we de berekende waarden.
- Directe labels in plaats van een legende. Passen ze niet, dan komt er een legende boven de grafiek.
- De eenheid staat boven de grafiek. De bron staat eronder, met het open-datakenmerk als dat van toepassing is.
- Getallen in het Nederlands (`1.250,5`), voluit (geen `125k`).
- Alle teksten (perioden, meldingen, tabel en download) zijn Nederlands; een andere taal kiezen kan nog niet.
- Een referentielijn buiten de waarde-as wordt een notitie boven de grafiek. Met `extend-axis` rekt de as uit.

**Toegankelijkheid**

- De tabel is verplicht (WCAG 1.1.1). Het panel rendert ze altijd zelf, met `vl-table`.
- De tooltip is HTML, niet van Plotly: we lijnen hem zelf uit en hij werkt ook met het toetsenbord.
- De kop staat in de `<figcaption>`, dus ze geeft het panel zijn naam. De auteur kiest het niveau met `heading-level`,
  zodat de kop past in de koppenstructuur van de pagina.

**Code**

- `models/` bevat enkel types. Rekenwerk in `layouts/` en `utils/` heeft geen DOM nodig en krijgt een Jest-spec.
- Ontbrekende Plotly-types vullen we aan in `plotly-augment.d.ts`, niet met `as any`.
- Plotly zet zijn CSS in `document.head`. Wat de grafiek daarvan nodig heeft, staat in `vl-chart.css.ts`.
- Een onderdeel van het panel zet zichzelf in zijn zone (`joinPanelZone`). De auteur hoeft geen `slot` te schrijven.

## Een andere bron toevoegen

Vandaag leest `vl-datavis` enkel SensorThings, in twee stappen in `vl-datavis.component.ts`:

1. **Beschrijven**, één keer per `src`: welke meetreeksen er zijn, met naam en eenheid (`fetchDescription`).
2. **Lezen**, per periode: de metingen van de getoonde reeksen ophalen en er een `ChartModel` van maken
   (`readSensorThings`).

Een ander formaat, bv. een eigen REST-API of CSV, vraagt diezelfde twee stappen. Haal ze dan eerst uit de component
naar een lezer per formaat in `source/`, en laat `vl-datavis` de lezer kiezen. Panel en grafiek veranderen niet: zij
kennen enkel het `ChartModel`. Tot dan geeft een toepassing met andere data de grafiek zelf een model.

## Verder bouwen

Een eigen onderdeel voor in het panel, bv. een extra knop, leest de toestand uit een context:

- `panelContext`: de toestand van de grafiek in het panel (`dataState`) en `buildPng()` van de visual.
- `sourceContext`: de periode, de meetreeksen en het meetpunt van `vl-datavis`.

Lees ze met `ContextConsumer` uit `@lit/context`, met `subscribe: true`. De events zijn `vl-chart-change` (de
grafiek heeft een nieuwe toestand) en `vl-datavis-time-range-request` (vraag een andere periode). Ook
`classifyDataState` en `validateChartModel` zijn te importeren.

## Een nieuw grafiektype toevoegen

1. Maak `chart/chart-{type}/vl-chart-{type}.component.ts` en laat de klasse `VlChart` uit `chart/chart-base/`
   uitbreiden.
2. Vul `buildTraces` in. Vul de andere hooks alleen in als het type ze nodig heeft.
3. Zet rekenwerk in `layouts/`, met een Jest-spec.
4. Voeg een Cypress-test, `stories/`, een `index.ts` en metadata toe, zoals bij `chart-line/`.
5. Exporteer het type in `chart/index.ts` en `index.ts`.
