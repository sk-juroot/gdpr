# Ako je manuál postavený

Táto stránka vysvetľuje, prečo je manuál usporiadaný tak, ako je. Web je testovacia verzia pre informačný dizajn, UX/UI a informačnú vedu, preto rozhodnutia o štruktúre a jazyku zapisujeme aj so zdôvodnením, aby sa dali overiť a spochybniť.

## Východisko: ľudia nehľadajú paragrafy

Prvá verzia manuálu bola usporiadaná tak, ako je usporiadaný zákon: pojmy, zásady, právne základy, roly, situácie. Obsahovo bola presná, ale predpokladala, že čitateľ už vie, akú otázku má položiť. Študent, ktorý robí dotazník, sa nepýta „som prevádzkovateľ?“ ani „aký mám právny základ?“. Pýta sa „môžem to takto rozoslať?“ a často ani netuší, že sa ho niečo týka.

Nová verzia preto vychádza z toho, **čo človek ide robiť**, a právnu presnosť necháva ako vrstvu pre tých, ktorí ju potrebujú.

## Šesť rozhodnutí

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

### 6. Rozdiely podľa roly tam, kde platia

Tá istá činnosť má pre rôznych ľudí iný postup. Pri nahrávaní výučby vyučujúci nahráva a informuje, študent je na nahrávke alebo si chce hodinu nahrať sám a smie to len so súhlasom vyučujúceho. Pri dotazníku študent začína u vedúceho práce, výskumník u zodpovednej osoby UK. Manuál preto rozlišuje tri úrovne:

1. **Čo platí pre všetkých, sa píše raz a bez označenia.** Bez štítku znamená „platí pre každého“.
2. **Jednotlivý krok, ktorý platí len pre jednu rolu, má štítok** „Ak študujete“, „Ak učíte“, „Ak robíte výskum“ alebo „Ak pracujete v administratíve“. Čitateľ ho vidí vždy, a keď si rolu zvolil, štítok jeho roly je zvýraznený.
3. **Keď sa celý postup rozchádza** (iný človek koná, iné kroky), sú verzie v záložkách pomenovaných rolami: *Som študent/ka*, *Učím*, *Robím výskum*, *Pracujem v administratíve*. Zvolená rola sa pamätá, takže na ďalšej stránke sa otvorí jej záložka. Rolu si čitateľ zvolí filtrom na úvode, kliknutím na záložku alebo v sprievodcovi.

*Zdôvodnenie:* rozdiel je viditeľný priamo pri kroku, na ktorý sa vzťahuje (princíp blízkosti), nie v samostatnej sekcii na konci stránky. Záložky skryjú verzie, ktoré čitateľ nepotrebuje, a znížia kognitívnu záťaž bez toho, aby vznikli dve kópie stránky; spoločný text zostáva jeden. Pamätanie roly (personalizácia na strane čitateľa, nie profil) odstraňuje opakované rozhodovanie. Názvy rolí sú všade rovnaké, aby ich čitateľ spoznal podľa slov (konzistentnosť, informačná stopa). Skrývanie má aj riziko: čitateľ nemusí vedieť, že iná rola má iný postup. Preto záložky zostávajú viditeľné, štítky sa nikdy neskrývajú a stránky rolí uvádzajú, *kde to máte inak*.

## Mapa obsahu

| Sekcia | Čo v nej je | Pre koho |
|---|---|---|
| **Úvod** | Zoznam činností s filtrom podľa roly, rýchle otázky, päť pravidiel; pod ním stránky pre študentov, vyučujúcich, výskumníkov a administratívu | Každý, hlavný vstup |
| **Čo idem robiť** | Stránky činností podľa skupín: zbieram údaje od ľudí, učím, používam nástroje, vediem výskum, vybavujem agendu | Každý |
| **Niečo sa pokazilo** | Únik, strata, zlý adresát, phishing | Každý, v strese, preto na najvyššej úrovni |
| **Rýchle otázky a vzory** | Interaktívni sprievodcovia, generátor, kontrolné zoznamy, lehoty | Kto má konkrétnu pochybnosť alebo už vie, čo potrebuje |
| **Pomoc a predpisy** | Kontakty, predpisy UK a zákony, pojmy, zásady, právne základy, o manuáli | Kto hľadá kontakt alebo presné znenie |

Roly nie sú samostatnou vetvou navigácie. Na úvode fungujú ako filter, ktorý zúži zoznam činností a zapamätá si rolu pre záložky na ďalších stránkach. Stránky rolí pridávajú krátke odpovede na bežné otázky a zoznam miest, kde má rola iný postup. Obsah sa tak neopakuje na viacerých miestach a čitateľ si nemusí vyberať medzi rovnocennými cestami k tej istej stránke.

Administratívni zamestnanci (študijné a personálne oddelenia, učtárne, podateľne, IT, vrátnice) sú sekundárni adresáti. Majú skupinu činností *Vybavujem agendu* a stránku *Pracujem v administratíve*. Stránky, ktoré slúžia obom skupinám, sú zaradené tam, kde ich nájdu aj študenti a učitelia: sprievodca *Niekto chce údaje o človeku* medzi rýchlymi otázkami a tabuľka lehôt uchovávania medzi vzormi.

## Presnosť a aktuálnosť

- **Jeden zdroj pre opakované texty.** Postup „Teraz hneď“ pri incidente, často citované predpisy a vysvetlenia skratiek (DPIA, AIS2, CePIT…) sú uložené raz a vkladajú sa do stránok automaticky. Pri zmene predpisu sa opravujú na jednom mieste.
- **Dátum porovnania s predpismi** je pod každou stránkou. Hovorí, ku ktorému dňu bol obsah porovnaný so znením predpisov, nie že ho odborne posúdila zodpovedná osoba UK.
- **Jednotné pomenovania.** Každá stránka a každý sprievodca má jeden názov, rovnaký v navigácii, na úvode, v odkazoch aj v nadpise. Rovnako roly: tie isté štyri názvy na úvode, v záložkách, v sprievodcoch aj na stránkach rolí.
- **Rozdiely podľa roly bez zdvojenia.** Text, ktorý sa podľa roly líši na viacerých stránkach rovnako (napríklad komu dať vedieť pred zberom dát), je uložený raz a vkladá sa.

## Šablóna stránky činnosti

1. **Nadpis v prvej osobe** (*Robím dotazník*) a jedna až dve vety, prečo to stojí za pozornosť.
2. **V skratke**: tri až päť viet pre toho, kto nemá čas.
3. **Týka sa ma to?**: samokontrola s konkrétnymi otázkami.
4. **Krok za krokom**: skôr než začnete, počas, keď skončíte.
5. **Na čo si dať pozor**: čomu sa vyhnúť a prečo.

    V krokoch 2 až 5 platí pravidlo rolí: spoločný text bez označenia, jednotlivý odlišný krok so štítkom roly, celý odlišný postup v záložkách rolí. Prvá záložka je rola, pre ktorú je stránka napísaná predovšetkým.
6. **Keď si neviete rady**: komu napísať a s čím.
7. **Predpisy a zdroje k tejto téme**: právny rámec, články, predpisy UK.

## Ako písať rozdiely podľa roly

- **Najprv overte, či rozdiel naozaj existuje.** Rola nie je dôvod na nový text. Rozdiel je vtedy, keď iný človek koná, platí iné pravidlo alebo sa obracia na niekoho iného.
- **Nič nekopírujte do dvoch záložiek.** Čo platí pre obe roly, patrí nad záložky alebo pod ne.
- **Záložky len s názvami rolí** (*Som študent/ka*, *Učím*, *Robím výskum*, *Pracujem v administratíve*), presne v tomto znení. Iný názov záložky manuál za prepínač roly nepovažuje.
- **Do záložiek dávajte len roly, ktorých sa stránka týka.** Ak sa rola v záložkách nenachádza, platí pre ňu spoločný text.
- **Štítok je celá podmienka, nie dekorácia**: „Ak učíte“, nie „Učiteľ“. Píše sa na začiatok kroku, aby ho čitateľ videl skôr, než krok začne čítať.
- **V sprievodcoch** sa rola pýta otázkou „Kto ste?“, len keď od nej závisí ďalšia otázka; ak si ju čitateľ už zvolil, otázka sa preskočí. Drobné rozdiely vo výsledku patria do poznámok podmienených rolou.
- **Na stránke roly** pribudne riadok v časti *Kde to máte inak* s odkazom priamo na príslušnú záložku.
- **Presnosť:** ak verejné pravidlá UK pre niektorú rolu nič neurčujú, nedomýšľajte ich. Napíšte, na koho sa obrátiť.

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
