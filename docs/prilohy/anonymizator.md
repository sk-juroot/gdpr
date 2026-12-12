---
hide:
  - toc
---

# Začiernenie osobných údajov v dokumente

Nástroj vyhľadá v dokumente mená, rodné čísla, e‑maily, telefóny, čísla účtov, adresy a ďalšie osobné údaje, ukáže vám ich na kontrolu a pripraví kópiu, v ktorej sú naozaj vymazané, nielen prekryté. Hodí sa na prepisy rozhovorov, prílohy záverečných prác, zápisnice či zmluvy pred zverejnením. Odstráni aj to, čo v súbore nevidno: autora, komentáre, históriu úprav.

<span class="gdpr-rola" data-rola="vyskumnici">Ak robíte výskum</span> Pri prepisoch zvoľte *Nahradiť označením*. Ten istý človek dostane všade rovnaké označenie (napríklad [OSOBA 1]), takže text ostane zrozumiteľný.

!!! success "Dokument neopustí váš počítač"
    Všetko prebieha v tomto prehliadači. Stránka má zakázané posielať dáta na akýkoľvek iný server a po zatvorení stránky dokument z pamäte zmizne. Môžete si to overiť: otvorte túto stránku, odpojte sa od internetu a nástroj bude fungovať ďalej (jazykový model len vtedy, ak ste si ho už predtým stiahli).

<div class="gdpr-anonymizator">
  <noscript>Nástroj vyžaduje JavaScript. Postup bez neho je na stránke <a href="../../situacie/anonymizacia/">Chcem, aby sa ľudia v dátach nedali spoznať</a>.</noscript>
</div>

## Čo nástroj urobí a čo nie

| Formát | Čo sa stane |
|---|---|
| **Word (.docx)** | Údaje sa z textu vymažú (aj v hlavičkách, pätách a poznámkach pod čiarou). Odstránia sa komentáre, sledované zmeny vrátane zmazaného textu, autor, cesta k šablóne, vložené súbory a skryté údaje v obrázkoch. Formátovanie ostane. |
| **PDF** | Každá strana sa uloží ako obrázok so začiernenými miestami. Pod začiernením tak neostane žiadny text, ale výsledok sa nedá prehľadávať ani kopírovať. Zmiznú metadáta, komentáre a polia formulárov. Skeny, podpisy a pečiatky začiernite ručne obdĺžnikom. |
| **Text (.txt, .md, .csv)** | Údaje sa v texte nahradia. |

Nástroj **nevie posúdiť, či sa človek dá spoznať nepriamo**, napríklad podľa funkcie („vedúca katedry“), kombinácie veku a obce alebo neobvyklej udalosti. To musíte skontrolovať vy. Výsledok je preto začiernenie na kontrolu, nie zaručená anonymizácia. Ako postupovať ďalej, opisuje stránka [Chcem, aby sa ľudia v dátach nedali spoznať](../situacie/anonymizacia.md).

??? info "Ako nástroj hľadá údaje"

    **Základ bez modelu** beží okamžite aj na slabšom počítači:

    - **rodné čísla** podľa tvaru a kontrolného súčtu, **čísla účtov IBAN** podľa kontrolných číslic,
    - **e‑maily, telefóny, IP adresy, dátumy narodenia**, čísla dokladov pri slovách ako *OP* či *pas*,
    - **adresy** s číslom domu alebo PSČ,
    - **mená** zo slovníka slovenských krstných mien vo všetkých pádoch, mená za titulmi (Mgr., doc.) a osloveniami (pani, kolega) a priezviská na ‑ová.

    **Jazykový model (voliteľný)** rozpozná aj mená, ktoré v slovníku nie sú, a názvy miest a organizácií. Ide o model SlovakBERT NER natrénovaný na slovenčine (licencia MIT). Stiahne sa len z týchto stránok, uloží sa v prehliadači a beží na procesore bez internetu. Zapína sa tlačidlom, pretože má rádovo 100 MB.

    Ani jeden spôsob nie je dokonalý. Občas označí aj slovo, ktoré nie je osobný údaj, a niektoré údaje prehliadne. Preto je vždy na rade kontrola človekom.

??? info "Predpisy a zdroje k tejto téme"

    - Odôvodnenie 26 GDPR: anonymné sú údaje, pri ktorých sa človek nedá identifikovať žiadnymi prostriedkami, ktoré by sa rozumne mohli použiť.
    - Čl. 4 bod 5 GDPR: pseudonymizácia (napr. nahradenie mien označením, ak existuje kľúč k nim) nie je anonymizácia.
    - Stanovisko pracovnej skupiny podľa čl. 29 č. 05/2014 k technikám anonymizácie (WP216).
