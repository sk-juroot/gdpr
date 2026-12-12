# Ako je manuál postavený

Táto stránka vysvetľuje, prečo je manuál usporiadaný tak, ako je. Web je testovacia verzia pre informačný dizajn, UX/UI a informačnú vedu, preto rozhodnutia o štruktúre a jazyku zapisujeme aj so zdôvodnením, aby sa dali overiť a spochybniť.

## Východisko: ľudia nehľadajú paragrafy

Prvá verzia manuálu bola usporiadaná tak, ako je usporiadaný zákon: pojmy, zásady, právne základy, roly, situácie. Obsahovo bola presná, ale predpokladala, že čitateľ už vie, akú otázku má položiť. Študent, ktorý robí dotazník, sa nepýta „som prevádzkovateľ?“ ani „aký mám právny základ?“. Pýta sa „môžem to takto rozoslať?“ a často ani netuší, že sa ho niečo týka.

Nová verzia preto vychádza z toho, **čo človek ide robiť**, a právnu presnosť necháva ako vrstvu pre tých, ktorí ju potrebujú.

## Päť rozhodnutí

### 1. Vstup cez činnosť, nie cez pojem

Hlavná navigácia je zoznam bežných činností v prvej osobe: *Robím dotazník*, *Nahrávam prednášku*, *Posielam známky*, *Chcem použiť AI*. Takto človek spozná svoju situáciu podľa slov, ktoré by sám použil.

*Zdôvodnenie:* orientácia podľa úloh (task‑based navigation, prístup „top tasks“) znižuje potrebu poznať odbornú terminológiu. Slová v navigácii fungujú ako „informačná stopa“ (information scent): čím bližšie sú k slovám používateľa, tým istejšie klikne správne.

### 2. Najprv „Týka sa ma to?“

Každá stránka činnosti začína krátkou samokontrolou v podobe konkrétnych otázok („Pýtate sa na vek alebo pracovisko?“), nie definíciou osobného údaja. Pri niektorých činnostiach je samokontrola interaktívna a hneď povie, čo z odpovedí vyplýva.

*Zdôvodnenie:* problém „neviem, že niečo neviem“. Človek musí najprv zistiť, že sa ho téma týka, až potom má zmysel hovoriť, čo robiť.

### 3. Kroky v poradí, v akom sa dejú

Postup je rozdelený podľa času: *skôr než začnete*, *počas*, *keď skončíte*. Každý krok začína slovesom a hovorí, čo urobiť, nie čo zákon „vyžaduje“.

*Zdôvodnenie:* poradie zodpovedá mentálnemu modelu práce a dá sa použiť ako kontrolný zoznam. Rozkazovací spôsob a krátke vety vychádzajú z princípov zrozumiteľného jazyka (plain language, ISO 24495‑1).

### 4. Právo ako samostatná vrstva

Články, paragrafy a čísla predpisov zostávajú na každej stránke, no v rozbaľovacej časti **Predpisy a zdroje k tejto téme**. Pojmy ako *prevádzkovateľ* či *DPIA* sú v texte vysvetlené bežnými slovami a ich presný význam je v [slovníku pojmov](../zaklady/pojmy.md).

*Zdôvodnenie:* postupné odkrývanie (progressive disclosure) drží hlavný text krátky bez straty presnosti. Vrstvený prístup odporúča aj Európsky výbor pre ochranu údajov pri informovaní ľudí o spracúvaní údajov (usmernenia k transparentnosti WP260 rev.01). Manuál ho uplatňuje sám na sebe.

### 5. Sprievodcovia ako otázky, ktoré ľudia naozaj kladú

Rozhodovací sprievodcovia sa volajú podľa otázky používateľa, nie podľa článku GDPR: *Musím od ľudí pýtať súhlas?*, *Je môj projekt rizikový?*, *Kto za údaje zodpovedá: ja, alebo univerzita?* A objavujú sa priamo v krokoch činností, kde sú potrebné, nielen v samostatnej sekcii.

## Mapa obsahu

| Sekcia | Čo v nej je | Pre koho |
|---|---|---|
| **Úvod** | Zoznam činností s filtrom podľa roly, rýchle otázky, päť pravidiel; pod ním stránky pre študentov, vyučujúcich, výskumníkov a administratívu | Každý, hlavný vstup |
| **Čo idem robiť** | Stránky činností podľa skupín: zbieram údaje od ľudí, učím, používam nástroje, vediem výskum, vybavujem agendu | Každý |
| **Niečo sa pokazilo** | Únik, strata, zlý adresát, phishing | Každý, v strese, preto na najvyššej úrovni |
| **Rýchle otázky a vzory** | Interaktívni sprievodcovia, generátor, kontrolné zoznamy, lehoty | Kto má konkrétnu pochybnosť alebo už vie, čo potrebuje |
| **Pomoc a predpisy** | Kontakty, predpisy UK a zákony, pojmy, zásady, právne základy, o manuáli | Kto hľadá kontakt alebo presné znenie |

Roly nie sú samostatnou vetvou navigácie. Na úvode fungujú ako filter, ktorý zúži zoznam činností, a stránky rolí pridávajú krátke odpovede na bežné otázky. Obsah sa tak neopakuje na viacerých miestach a čitateľ si nemusí vyberať medzi rovnocennými cestami k tej istej stránke.

Administratívni zamestnanci (študijné a personálne oddelenia, učtárne, podateľne, IT, vrátnice) sú sekundárni adresáti. Majú skupinu činností *Vybavujem agendu* a stránku *Pracujem v administratíve*. Stránky, ktoré slúžia obom skupinám, sú zaradené tam, kde ich nájdu aj študenti a učitelia: sprievodca *Niekto chce údaje o človeku* medzi rýchlymi otázkami a tabuľka lehôt uchovávania medzi vzormi.

## Presnosť a aktuálnosť

- **Jeden zdroj pre opakované texty.** Postup „Teraz hneď“ pri incidente, často citované predpisy a vysvetlenia skratiek (DPIA, AIS2, CePIT…) sú uložené raz a vkladajú sa do stránok automaticky. Pri zmene predpisu sa opravujú na jednom mieste.
- **Dátum porovnania s predpismi** je pod každou stránkou. Hovorí, ku ktorému dňu bol obsah porovnaný so znením predpisov, nie že ho odborne posúdila zodpovedná osoba UK.
- **Jednotné pomenovania.** Každá stránka a každý sprievodca má jeden názov, rovnaký v navigácii, na úvode, v odkazoch aj v nadpise.

## Šablóna stránky činnosti

1. **Nadpis v prvej osobe** (*Robím dotazník*) a jedna až dve vety, prečo to stojí za pozornosť.
2. **V skratke**: tri až päť viet pre toho, kto nemá čas.
3. **Týka sa ma to?**: samokontrola s konkrétnymi otázkami.
4. **Krok za krokom**: skôr než začnete, počas, keď skončíte.
5. **Na čo si dať pozor**: čomu sa vyhnúť a prečo.
6. **Keď si neviete rady**: komu napísať a s čím.
7. **Predpisy a zdroje k tejto téme**: právny rámec, články, predpisy UK.

## Jazykové pravidlá

- Oslovujeme čitateľa (*vy*), píšeme v činnom rode a krátkych vetách.
- Právny pojem použijeme, len keď ho čitateľ potrebuje (napríklad pri komunikácii s úradom alebo v dokumente), a vtedy ho hneď vysvetlíme.
- Namiesto pojmu opíšeme, čo sa deje:

| Namiesto | Píšeme |
|---|---|
| spracúvate osobné údaje | pracujete s údajmi, podľa ktorých sa dá spoznať konkrétny človek |
| dotknutá osoba | respondent, študent, človek, o ktorom sú údaje |
| informačná povinnosť podľa čl. 13 | povedzte ľuďom, kto ste, načo údaje potrebujete a ako dlho ich necháte |
| sprostredkovateľ bez zmluvy podľa čl. 28 | služba, s ktorou univerzita nemá zmluvu |
| posúdenie vplyvu (DPIA) | posúdenie rizík, o ktorom rozhodne zodpovedná osoba |
| minimalizácia údajov | pýtajte sa len na to, čo naozaj použijete |
| zodpovedná osoba | univerzitný odborník na ochranu údajov, dpo@uniba.sk |

## Čo sa nemení

Všetky fakty, lehoty, kontakty a odkazy na predpisy UK zostávajú tak, ako boli overené. Zmena sa týka poradia, pomenovaní a jazyka, nie obsahu. Pri každej prepracovanej stránke sa zachovávajú všetky tvrdenia pôvodnej verzie, ich zdroje sú v časti *Predpisy a zdroje k tejto téme*.

## Ako to otestovať

Návrhy na overenie s používateľmi:

- **Stromový test (tree testing):** úlohy typu „Chcete nahrať seminár v Teams. Kam kliknete?“ na samotnej navigácii bez obsahu, porovnanie so starou štruktúrou.
- **Test prvého kliknutia** na úvodnej stránke.
- **Test porozumenia:** po prečítaní stránky činnosti tri otázky, napríklad „Môžete odpovede vložiť do ChatGPT EDU?“.
- **Triedenie kariet** s reálnymi formuláciami študentov a vyučujúcich na doladenie názvov činností.
