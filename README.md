# GDPR manuál Univerzity Komenského

Interaktívny manuál odporúčaných postupov pri ochrane osobných údajov (GDPR) pre **študentov**, **vyučujúcich** a **výskumníkov** Univerzity Komenského v Bratislave.

Web je postavený na open‑source generátore statických stránok [Zensical](https://zensical.org/) a nasadzuje sa cez GitHub Pages.

> **Upozornenie:** Manuál slúži na orientáciu a vzdelávanie, nie je právnym stanoviskom. Pri konkrétnych situáciách kontaktujte zodpovednú osobu UK.

> **Testovacia verzia:** Tieto stránky nie sú oficiálnymi stránkami Univerzity Komenského. Slúžia len na výskum v oblasti informačného dizajnu, UX/UI a informačnej vedy. Overuje sa na nich štruktúra obsahu, navigácia, rozhodovací sprievodcovia a zrozumiteľnosť textov. Obsah zatiaľ nebol odborne overený a nie je oficiálnym dokumentom univerzity.

## Obsah

Manuál je usporiadaný podľa toho, čo človek ide robiť (*Robím dotazník*, *Nahrávam prednášku*, *Chcem použiť AI*…), nie podľa právnych pojmov. Zdôvodnenie je na stránke [Ako je manuál postavený](docs/o-manuali/ako-je-postaveny.md).

- `docs/` – stránky manuálu v Markdowne
- `docs/situacie/` – stránky činností („Čo idem robiť“) a „Niečo sa pokazilo“
- `docs/sprievodcovia/` – rýchle otázky s interaktívnymi sprievodcami (*Musím od ľudí pýtať súhlas?*, *Je môj projekt rizikový?*, *Kto za údaje zodpovedá?*)
- `docs/roly/` – stránky pre študentov, vyučujúcich, výskumníkov a administratívu s časťou „Kde to máte inak“ (v navigácii pod Úvodom, na úvode ako filter `docs/javascripts/uvod.js`)
- `docs/javascripts/rola.js` – zvolená rola čitateľa: záložky rolí, štítky „Ak učíte“ a pamätanie roly v lokálnom úložisku prehliadača
- `docs/prilohy/` – vzory a pomôcky: generátor informácie pre účastníkov, kontrolné zoznamy, postup pri incidente, lehoty
- `docs/zaklady/` – „Pomoc a predpisy“: predpisy UK a zákony, slovník pojmov, zásady, právne základy
- `includes/` – jeden zdroj opakovaných textov: `skratky.md` (vysvetlenia skratiek, pripájajú sa ku každej stránke), `incident-teraz.md`, `predpisy/*.md` (často citované predpisy), `roly/*.md` (rovnaké rozdiely podľa roly na viacerých stránkach); vkladajú sa riadkom `--8<-- "súbor.md"`
- `docs/javascripts/wizard.js` – rozhodovacie stromy a ich vykresľovanie (bez závislostí, beží len v prehliadači)
- `docs/javascripts/generator.js` – generátor informácie pre účastníkov (beží len v prehliadači, nič neodosiela)
- `zensical.toml` – konfigurácia webu a navigácia
- `.github/workflows/` – nasadenie na GitHub Pages a kontrola buildu v pull requestoch

## Lokálne spustenie

```bash
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
zensical serve                   # http://localhost:8000
```

Statický web vytvoríte príkazom `zensical build` (výstup v adresári `site/`).

## Nasadenie

Každý push do vetvy `main` spustí workflow `.github/workflows/docs.yml`, ktorý web zostaví a nasadí na GitHub Pages. V nastaveniach repozitára je potrebné raz zapnúť **Settings → Pages → Source: GitHub Actions**.

## Ako prispieť

Upravte Markdown v `docs/`, overte `zensical build --strict` a otvorte pull request. Text, ktorý sa opakuje na viacerých stránkach, upravujte v `includes/`. Po porovnaní obsahu s aktuálnym znením predpisov zmeňte dátum `extra.overene` v `zensical.toml`; zobrazuje sa pod každou stránkou. Pri tvrdeniach uvádzajte článok GDPR alebo zdroj a nič neformulujte ako záväzné právne stanovisko.

### Rozdiely podľa roly

Roly sú štyri a ich názvy sa nemenia: *Som študent/ka*, *Učím*, *Robím výskum*, *Pracujem v administratíve*. Pravidlá a zdôvodnenie sú na stránke [Ako je manuál postavený](docs/o-manuali/ako-je-postaveny.md#ako-pisat-rozdiely-podla-roly). Stručne:

- Čo platí pre všetkých, píšte raz a bez označenia.
- Jednotlivý krok len pre jednu rolu označte štítkom na začiatku kroku:

    ```html
    <span class="gdpr-rola" data-rola="vyucujuci">Ak učíte</span>
    ```

    Hodnoty `data-rola`: `studenti` („Ak študujete“), `vyucujuci` („Ak učíte“), `vyskumnici` („Ak robíte výskum“), `administrativa` („Ak pracujete v administratíve“).
- Celý odlišný postup dajte do záložiek, ktorých názvy sú presne názvy rolí (`=== "Učím"`). Prvá záložka je rola, pre ktorú je stránka napísaná predovšetkým. Nič nekopírujte do dvoch záložiek.
- Kotvu vnútri záložky urobte nadpisom s `{ #kotva }` alebo prázdnym `<span id="kotva"></span>`; odkaz na ňu záložku otvorí.
- V sprievodcovi otázka „Kto ste?“ dostane `rola: true` a možnosti `rola: "studenti"` atď. (preskočí sa, ak je rola známa); poznámka vo výsledku môže mať `ifRole: ["vyucujuci"]`.
- Novú rozdielnu vec doplňte aj na stránku roly do časti „Kde to máte inak“.

### Sprievodcovia a generátor

Rozhodovacie stromy sú v `docs/javascripts/wizard.js` (objekt `WIZARDS`, uzly `question`, `checklist`, `result`) a na stránku sa vkladajú cez `<div class="gdpr-wizard" data-wizard="suhlas"></div>`. Generátor informácie pre účastníkov je v `docs/javascripts/generator.js`.

### Nástroj na začiernenie údajov

Nástroj je v `docs/anonymizator/` (`detekcia.mjs` vzory a slovník, `mena.mjs` krstné mená, `formaty.mjs` Word/PDF/text, `model.mjs` jazykový model, `app.mjs` rozhranie) a na stránku sa vkladá cez `<div class="gdpr-anonymizator"></div>`. Knižnice PDF.js, JSZip a Tokenizers.js sú v `docs/anonymizator/lib/`, nič sa nenačítava z iných serverov.

Voliteľný jazykový model (SlovakBERT NER, ~130 MB) a ONNX Runtime Web nie sú v repozitári. Pri nasadení ich pripraví `skripty/priprav-model.sh` (prevod do ONNX a 8‑bitová kompresia cez `skripty/model_onnx.py`, nástroje v `skripty/requirements-model.txt`). Bez neho funguje základ bez modelu a tlačidlo modelu sa nezobrazí.

Po zostavení `skripty/csp.py site` doplní do všetkých stránok bezpečnostnú politiku obsahu, ktorá zakazuje načítať alebo odoslať čokoľvek mimo adresy webu.

## Licencia

- Obsah manuálu: [CC BY 4.0](LICENSE-CONTENT.md)
- Kód: [MIT](LICENSE)
