# Ako prispieť

Manuál je otvorený a jeho obsah sa píše v jednoduchom [Markdowne](https://zensical.org/docs/authoring/markdown/). Každá stránka má vpravo hore ikonu na úpravu priamo na GitHube.

## Lokálne spustenie

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
zensical serve
```

Stránka bude dostupná na `http://localhost:8000`.

## Úprava sprievodcov

Rozhodovacie stromy sú definované v súbore `docs/javascripts/wizard.js` v objekte `WIZARDS`. Každý uzol je buď otázka (`question`), zoznam kritérií (`checklist`) alebo výsledok (`result`). Na stránku sa sprievodca vloží takto:

```html
<div class="gdpr-wizard" data-wizard="suhlas"></div>
```

## Pravidlá obsahu

- Píšte po slovensky, zrozumiteľne a prakticky.
- Pri tvrdeniach uvádzajte článok GDPR alebo zdroj.
- Neuvádzajte nič, čo by mohlo byť vnímané ako záväzné právne stanovisko.
