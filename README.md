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
- `docs/roly/` – stránky pre študentov, vyučujúcich, výskumníkov a administratívu (v navigácii pod Úvodom, na úvode ako filter `docs/javascripts/uvod.js`)
- `docs/prilohy/` – vzory a pomôcky: generátor informácie pre účastníkov, kontrolné zoznamy, postup pri incidente, lehoty
- `docs/zaklady/` – „Pomoc a predpisy“: predpisy UK a zákony, slovník pojmov, zásady, právne základy
- `includes/` – jeden zdroj opakovaných textov: `skratky.md` (vysvetlenia skratiek, pripájajú sa ku každej stránke), `incident-teraz.md`, `predpisy/*.md` (často citované predpisy); vkladajú sa riadkom `--8<-- "súbor.md"`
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

Rozhodovacie stromy sú v `docs/javascripts/wizard.js` (objekt `WIZARDS`, uzly `question`, `checklist`, `result`) a na stránku sa vkladajú cez `<div class="gdpr-wizard" data-wizard="suhlas"></div>`. Generátor informácie pre účastníkov je v `docs/javascripts/generator.js`.

## Licencia

- Obsah manuálu: [CC BY 4.0](LICENSE-CONTENT.md)
- Kód: [MIT](LICENSE)
