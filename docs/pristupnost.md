# Prístupnosť a farby

Web manuálu sa snaží spĺňať požiadavky [WCAG 2.2](https://www.w3.org/TR/WCAG22/) na úrovni **AA**. Táto stránka opisuje farebnú schému a výsledky overenia kontrastov.

## Paleta

| Farba | HEX | Použitie |
|---|---|---|
| GDPR Grey | `#596675` | sekundárny text (svetlá téma) |
| Brussels Blue | `#173F73` | hlavička, odkazy, tlačidlá (svetlá téma) |
| DPO Red | `#A63232` | varovný pruh, zvýraznenie pri prejdení myšou, dôležité výsledky |
| Consent Beige | `#DED9CD` | podklady, dekoratívne okraje; text v tmavej téme |
| Redacted Black | `#242424` | text (svetlá téma), pozadie (tmavá téma), pätička |

Na tmavom pozadí majú pôvodné odtiene modrej, červenej a sivej príliš nízky kontrast (pozri koniec tabuľky). Tmavá téma preto používa ich **zosvetlené varianty** s rovnakým odtieňom: `#8DB4F0` (modrá), `#F09A9A` (červená) a `#A9B1BD` (sivá).

## Výsledky overenia kontrastov

Požiadavky: bežný text aspoň **4,5 : 1** (kritérium 1.4.3), ovládacie prvky, okraje a rámik zamerania aspoň **3 : 1** (1.4.11).

| Téma | Kombinácia | Popredie | Pozadie | Kontrast | Požiadavka | Výsledok |
|---|---|---|---|---|---|---|
| Svetlá | Bežný text | `#242424` | `#FFFFFF` | 15.52:1 | 4.5:1 (text 1.4.3) | ✅ AA aj AAA |
| Svetlá | Sekundárny text (GDPR Grey) | `#596675` | `#FFFFFF` | 5.86:1 | 4.5:1 (text 1.4.3) | ✅ AA |
| Svetlá | Tlmený text (--lighter) | `#66707E` | `#FFFFFF` | 5.02:1 | 4.5:1 (text 1.4.3) | ✅ AA |
| Svetlá | Odkaz (Brussels Blue) | `#173F73` | `#FFFFFF` | 10.53:1 | 4.5:1 (text 1.4.3) | ✅ AA aj AAA |
| Svetlá | Odkaz pri prejdení myšou (DPO Red) | `#A63232` | `#FFFFFF` | 6.72:1 | 4.5:1 (text 1.4.3) | ✅ AA |
| Svetlá | Text v kóde a v karte (béžový podklad) | `#242424` | `#F4F1EA` | 13.76:1 | 4.5:1 (text 1.4.3) | ✅ AA aj AAA |
| Svetlá | GDPR Grey na béžovom podklade | `#596675` | `#F4F1EA` | 5.20:1 | 4.5:1 (text 1.4.3) | ✅ AA |
| Svetlá | Text v hlavičke a záložkách | `#FFFFFF` | `#173F73` | 10.53:1 | 4.5:1 (text 1.4.3) | ✅ AA aj AAA |
| Svetlá | Varovný pruh | `#FFFFFF` | `#A63232` | 6.72:1 | 4.5:1 (text 1.4.3) | ✅ AA |
| Svetlá | Pätička | `#DED9CD` | `#242424` | 11.02:1 | 4.5:1 (text 1.4.3) | ✅ AA aj AAA |
| Svetlá | Primárne tlačidlo (biely text na modrej) | `#FFFFFF` | `#173F73` | 10.53:1 | 4.5:1 (text 1.4.3) | ✅ AA aj AAA |
| Svetlá | Tlačidlo pri prejdení (biely na červenej) | `#FFFFFF` | `#A63232` | 6.72:1 | 4.5:1 (text 1.4.3) | ✅ AA |
| Svetlá | Rámik zamerania (focus) voči pozadiu | `#173F73` | `#FFFFFF` | 10.53:1 | 3:1 (UI 1.4.11) | ✅ AA |
| Svetlá | Rámik zamerania v hlavičke (biely) | `#FFFFFF` | `#173F73` | 10.53:1 | 3:1 (UI 1.4.11) | ✅ AA |
| Svetlá | Okraj tlačidla sprievodcu | `#173F73` | `#FFFFFF` | 10.53:1 | 3:1 (UI 1.4.11) | ✅ AA |
| Svetlá | Okraj karty pri prejdení (--gdpr-border) | `#8A93A0` | `#FFFFFF` | 3.11:1 | 3:1 (UI 1.4.11) | ✅ AA |
| Svetlá | Sprievodca – výsledok OK (zelená) | `#2E7D32` | `#FFFFFF` | 5.13:1 | 3:1 (UI 1.4.11) | ✅ AA |
| Svetlá | Sprievodca – výsledok Pozor (oranžová) | `#A35400` | `#FFFFFF` | 5.49:1 | 3:1 (UI 1.4.11) | ✅ AA |
| Svetlá | Sprievodca – výsledok Dôležité (DPO Red) | `#A63232` | `#FFFFFF` | 6.72:1 | 3:1 (UI 1.4.11) | ✅ AA |
| Svetlá | Text v poznámke „Pozor“ | `#242424` | `#FBF1E6` | 13.92:1 | 4.5:1 (text 1.4.3) | ✅ AA aj AAA |
| Svetlá | Text v poznámke „Dôležité“ | `#242424` | `#F8ECEC` | 13.45:1 | 4.5:1 (text 1.4.3) | ✅ AA aj AAA |
| Svetlá | Consent Beige ako okraj (len dekoratívny) | `#DED9CD` | `#FFFFFF` | 1.41:1 | – | dekoratívne, bez požiadavky |
| Tmavá | Bežný text (Consent Beige) | `#DED9CD` | `#242424` | 11.02:1 | 4.5:1 (text 1.4.3) | ✅ AA aj AAA |
| Tmavá | Sekundárny text (zosvetlená GDPR Grey) | `#A9B1BD` | `#242424` | 7.18:1 | 4.5:1 (text 1.4.3) | ✅ AA aj AAA |
| Tmavá | Tlmený text (--lighter) | `#8F99A6` | `#242424` | 5.38:1 | 4.5:1 (text 1.4.3) | ✅ AA |
| Tmavá | Odkaz (zosvetlená Brussels Blue) | `#8DB4F0` | `#242424` | 7.33:1 | 4.5:1 (text 1.4.3) | ✅ AA aj AAA |
| Tmavá | Odkaz pri prejdení (zosvetlená DPO Red) | `#F09A9A` | `#242424` | 7.24:1 | 4.5:1 (text 1.4.3) | ✅ AA aj AAA |
| Tmavá | Text v kóde | `#DED9CD` | `#2E2E2E` | 9.64:1 | 4.5:1 (text 1.4.3) | ✅ AA aj AAA |
| Tmavá | Odkaz na podklade karty/kódu | `#8DB4F0` | `#2E2E2E` | 6.41:1 | 4.5:1 (text 1.4.3) | ✅ AA |
| Tmavá | Text v hlavičke a záložkách | `#FFFFFF` | `#173F73` | 10.53:1 | 4.5:1 (text 1.4.3) | ✅ AA aj AAA |
| Tmavá | Varovný pruh | `#FFFFFF` | `#A63232` | 6.72:1 | 4.5:1 (text 1.4.3) | ✅ AA |
| Tmavá | Pätička | `#DED9CD` | `#1A1A1A` | 12.36:1 | 4.5:1 (text 1.4.3) | ✅ AA aj AAA |
| Tmavá | Primárne tlačidlo (tmavý text na modrej) | `#242424` | `#8DB4F0` | 7.33:1 | 4.5:1 (text 1.4.3) | ✅ AA aj AAA |
| Tmavá | Tlačidlo pri prejdení (tmavý na červenej) | `#242424` | `#F09A9A` | 7.24:1 | 4.5:1 (text 1.4.3) | ✅ AA aj AAA |
| Tmavá | Rámik zamerania (focus) voči pozadiu | `#8DB4F0` | `#242424` | 7.33:1 | 3:1 (UI 1.4.11) | ✅ AA |
| Tmavá | Okraj karty pri prejdení | `#8F99A6` | `#242424` | 5.38:1 | 3:1 (UI 1.4.11) | ✅ AA |
| Svetlá | Štítok roly (obrys) | `#173F73` | `#FFFFFF` | 10.53:1 | 4.5:1 (text 1.4.3) | ✅ AA aj AAA |
| Svetlá aj tmavá | Štítok zvolenej roly (biely na modrej) | `#FFFFFF` | `#173F73` | 10.53:1 | 4.5:1 (text 1.4.3) | ✅ AA aj AAA |
| Tmavá | Štítok roly (obrys) | `#8DB4F0` | `#242424` | 7.33:1 | 4.5:1 (text 1.4.3) | ✅ AA aj AAA |
| Tmavá | Sprievodca – výsledok OK | `#7BC47F` | `#242424` | 7.42:1 | 3:1 (UI 1.4.11) | ✅ AA |
| Tmavá | Sprievodca – výsledok Pozor | `#E0A050` | `#242424` | 6.88:1 | 3:1 (UI 1.4.11) | ✅ AA |
| Tmavá | Sprievodca – výsledok Dôležité | `#F09A9A` | `#242424` | 7.24:1 | 3:1 (UI 1.4.11) | ✅ AA |
| Tmavá | Text v poznámke „Pozor“ | `#DED9CD` | `#332B22` | 9.88:1 | 4.5:1 (text 1.4.3) | ✅ AA aj AAA |
| Tmavá | Text v poznámke „Dôležité“ | `#DED9CD` | `#342727` | 10.18:1 | 4.5:1 (text 1.4.3) | ✅ AA aj AAA |
| Pôvodná paleta | Brussels Blue na Redacted Black | `#173F73` | `#242424` | 1.47:1 | 4.5:1 (text 1.4.3) | ❌ nevyhovuje |
| Pôvodná paleta | DPO Red na Redacted Black | `#A63232` | `#242424` | 2.31:1 | 4.5:1 (text 1.4.3) | ❌ nevyhovuje |
| Pôvodná paleta | GDPR Grey na Redacted Black | `#596675` | `#242424` | 2.65:1 | 4.5:1 (text 1.4.3) | ❌ nevyhovuje |
| Pôvodná paleta | GDPR Grey na Consent Beige | `#596675` | `#DED9CD` | 4.16:1 | 4.5:1 (text 1.4.3) | ❌ nevyhovuje |

Riadky „Pôvodná paleta“ ukazujú, prečo sa niektoré kombinácie nepoužívajú.

## Ďalšie opatrenia

- **Odkazy sú vždy podčiarknuté**, takže sa nerozlišujú len farbou (1.4.1).
- **Viditeľný rámik zamerania** (3 px) pri ovládaní klávesnicou v oboch témach (2.4.7, 2.4.11).
- **Aktívna záložka** v hlavičke je označená podčiarknutím, nielen farbou.
- **Bez externých písiem** – web nenačítava Google Fonts, aby sa IP adresy návštevníkov neposielali tretej strane, a používa systémové písma.
- **Sprievodcovia** sa dajú ovládať klávesnicou, po každom kroku sa zameranie presunie na novú otázku a výsledok sa oznamuje čítačkám obrazovky (`aria-live`).
- Téma sa riadi nastavením systému a dá sa prepnúť ikonou v hlavičke.
- **Rozdiely podľa roly** nie sú vyjadrené len farbou: štítok pri kroku je text („Ak učíte“) a záložky rolí sú bežné prepínače, ktoré sa dajú ovládať klávesnicou. Zvolená rola sa na ďalších stránkach otvorí sama, ostatné záložky zostávajú jedným kliknutím dostupné.
- **Kontrolné zoznamy** sa dajú odškrtávať myšou aj klávesnicou a každé políčko má názov podľa textu položky.
- **Sprievodcovia ukazujú, koľko krokov zostáva** („Krok 2 z 4“), a bez JavaScriptu zobrazia stručné zhrnutie rozhodovania.

## Ako sme to overili

- Kontrasty vypočítané podľa vzorca relatívnej jasnosti z WCAG 2.2.
- Automatický test [axe-core](https://github.com/dequelabs/axe-core) (pravidlá WCAG 2.0 – 2.2 A/AA) na všetkých stránkach a v rôznych stavoch sprievodcov a filtra na úvode. Posledný test (december 2026) našiel jediný typ nálezu: odkaz v bočnej navigácii, ktorý je pri istej polohe posúvania čiastočne zakrytý okrajom panela (kritérium 2.5.8). Chýbajúce popisy zaškrtávacích políčok v kontrolných zoznamoch sú opravené.

Automatické testy nezachytia všetko, preto testovanie s používateľmi pokračuje.
