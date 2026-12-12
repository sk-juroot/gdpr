# GDPR manuál Univerzity Komenského

Interaktívny manuál odporúčaných postupov pri ochrane osobných údajov (GDPR) pre **študentov**, **vyučujúcich** a **výskumníkov** Univerzity Komenského v Bratislave.

Web je postavený na open‑source generátore statických stránok [Zensical](https://zensical.org/) a nasadzuje sa cez GitHub Pages.

> **Upozornenie:** Manuál slúži na orientáciu a vzdelávanie, nie je právnym stanoviskom. Pri konkrétnych situáciách kontaktujte zodpovednú osobu UK.

> **Testovacia verzia:** Táto verzia je určená na testovanie v oblasti informačného dizajnu, UX/UI a informačnej vedy. Overuje sa na nej štruktúra obsahu, navigácia, rozhodovací sprievodcovia a zrozumiteľnosť textov. Obsah zatiaľ nebol odborne overený a nie je oficiálnym dokumentom Univerzity Komenského.

## Obsah

- `docs/` – stránky manuálu v Markdowne
- `docs/sprievodcovia/` – interaktívni rozhodovací sprievodcovia (*Potrebujem súhlas?*, *Potrebujem DPIA?*)
- `docs/javascripts/wizard.js` – rozhodovacie stromy a ich vykresľovanie (bez závislostí, beží len v prehliadači)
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

Postup je opísaný na stránke [Ako prispieť](docs/prispievanie.md). V skratke: upravte Markdown v `docs/`, overte `zensical build --strict` a otvorte pull request.

## Licencia

- Obsah manuálu: [CC BY 4.0](LICENSE-CONTENT.md)
- Kód: [MIT](LICENSE)
