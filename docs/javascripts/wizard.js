/*
 * Rozhodovací sprievodcovia GDPR manuálu UK
 *
 * Každý sprievodca je rozhodovací strom v objekte WIZARDS. Uzly:
 *   question  – otázka s možnosťami; každá možnosť má `next`
 *   checklist – zoznam kritérií (zaškrtávacie políčka); `route` určuje
 *               ďalší uzol podľa počtu zaškrtnutých položiek
 *   result    – výsledok; `notes` sa zobrazia len pri splnení podmienky `if`
 *               (odpoveď na otázku), `ifChecked` (zaškrtnutá položka)
 *               alebo `ifRole` (zoznam rolí, napr. ["vyucujuci"])
 *
 * Otázka s `rola: true` sa pýta, kto ste; jej možnosti majú `rola`
 * (studenti, vyucujuci, vyskumnici, administrativa). Ak si čitateľ rolu
 * už zvolil (rola.js), otázka sa preskočí a odpoveď je vidieť v priebehu,
 * kde sa dá cez „Späť“ zmeniť.
 *
 * Na stránku sa sprievodca vloží cez:
 *   <div class="gdpr-wizard" data-wizard="suhlas"></div>
 *
 * Odpovede sa nikam neodosielajú, všetko beží v prehliadači.
 */
(function () {
  "use strict";

  var GDPR = "https://eur-lex.europa.eu/legal-content/SK/TXT/?uri=CELEX:32016R0679";

  var WIZARDS = {
    /* ------------------------------------------------------------------ */
    nahravanie: {
      title: "Smiem nahrávať výučbu?",
      start: "kto",
      nodes: {
        kto: {
          type: "question",
          rola: true,
          text: "Kto ste?",
          help: "Pravidlá pre vyučujúcich a pre študentov sú iné. Ak ste si rolu už vybrali, táto otázka sa preskočí.",
          options: [
            { label: "Učím", rola: "vyucujuci", next: "co" },
            { label: "Som študent/ka", rola: "studenti", next: "student" },
            { label: "Robím výskum a chcem nahrávať výučbu na výskum", rola: "vyskumnici", next: "r_iny" }
          ]
        },
        student: {
          type: "question",
          text: "O čo ide?",
          options: [
            { label: "Chcem si prednášku alebo seminár nahrať sám/sama", next: "r_st_ja" },
            { label: "Nahráva vyučujúci a ja som na hodine", next: "r_st_nahravany" },
            { label: "Mám nahrávku z výučby a chcem ju niekomu poslať alebo zverejniť", next: "r_st_sirit" }
          ]
        },
        co: {
          type: "question",
          text: "Čo chcete nahrávať?",
          options: [
            { label: "Prednášku, seminár alebo cvičenie, aby si ho študenti mohli pozrieť znova", next: "forma" },
            { label: "Organizačné stretnutie, školenie alebo konzultáciu", next: "r_nie" },
            { label: "Časť, kde sa hovorí o hodnotení, zdraví alebo osobnej situácii študentov", next: "r_nie" },
            { label: "Chcem nahrávku použiť aj inak (zverejniť, propagácia, výskum)", next: "r_iny" }
          ]
        },
        forma: {
          type: "question",
          text: "Ako výučba prebieha?",
          options: [
            { label: "Prezenčne v učebni", next: "r_ok" },
            { label: "Online, lebo prezenčne sa z objektívnych dôvodov nedá", next: "r_ok" },
            { label: "Online, hoci by sa dalo aj prezenčne", next: "r_online" }
          ]
        },
        r_ok: {
          type: "result",
          level: "ok",
          title: "Nahrávať môžete, súhlas študentov nepotrebujete",
          body:
            "<p>Ak je nahrávka nevyhnutná na študijný účel, vysokoškolský zákon ju umožňuje aj bez súhlasu. Musíte však študentom vopred povedať, čo sa deje.</p>" +
            "<p><strong>Pred spustením nahrávania:</strong></p>" +
            "<ul><li>povedzte účel, dobu uchovávania (do konca semestra alebo akademického roka) a kto bude mať prístup,</li>" +
            "<li>odkážte na <a href='https://uniba.sk/ochrana-osobnych-udajov/' target='_blank' rel='noopener'>ochranu osobných údajov UK</a> a povedzte, že namietať môžu na dpo@uniba.sk,</li>" +
            "<li>študenti nemusia mať zapnutú kameru, mikrofón len keď hovoria.</li></ul>" +
            "<p><strong>Text na prvý slajd</strong> (skopírujte si ho tlačidlom Kopírovať súhrn):</p>" +
            "<blockquote>Seminár sa nahráva na študijné účely. Záznam nebude zverejnený, je dostupný len pozvaným študentom a vymaže sa najneskôr na konci akademického roka. Namietať môžete na dpo@uniba.sk.</blockquote>" +
            "<p><strong>Po nahratí:</strong> uložte záznam na Stream, SharePoint alebo do Moodle s prístupom len pre študentov predmetu, zakážte sťahovanie a po uplynutí doby ho vymažte.</p>",
          refs: ["§ 140 ods. 11 zákona č. 300/2025 Z. z.", "čl. 13 GDPR", "<a href='#krok-za-krokom'>Postup krok za krokom</a>"]
        },
        r_st_ja: {
          type: "result",
          level: "warn",
          title: "Len so súhlasom vyučujúceho",
          body:
            "<p>Na nahrávke je výklad vyučujúceho aj hlasy spolužiakov. Preto sa vyučujúceho vopred opýtajte a nahrávajte len vtedy, keď súhlasí.</p>" +
            "<ul><li>Nahrávku používajte len na vlastné štúdium.</li>" +
            "<li>Nezverejňujte ju a neposielajte ďalej, ani do skupinového chatu.</li>" +
            "<li>Nevkladajte ju do AI nástrojov na prepis či zhrnutie, ak sú na nej hlasy alebo tváre spolužiakov.</li>" +
            "<li>Keď ju už nepotrebujete, zmažte ju.</li></ul>" +
            "<p>Ak nahrávku potrebujete pre zdravotné znevýhodnenie alebo iné špecifické potreby, dohodnite sa s vyučujúcim alebo s koordinátorom pre študentov so špecifickými potrebami na fakulte.</p>",
          refs: ["čl. 5 ods. 1 písm. b) a c) GDPR", "§ 12 Občianskeho zákonníka", "<a href='../ai/'>Chcem použiť ChatGPT alebo inú AI</a>"]
        },
        r_st_nahravany: {
          type: "result",
          level: "info",
          title: "Vyučujúci smie výučbu nahrávať, vy máte svoje možnosti",
          body:
            "<p>Ak je nahrávka nevyhnutná na štúdium, vyučujúci na ňu váš súhlas nepotrebuje. Pred spustením vám však musí povedať, načo nahráva, kto záznam uvidí a kedy ho zmaže.</p>" +
            "<ul><li><strong>Kameru zapnutú mať nemusíte</strong>, mikrofón len keď hovoríte.</li>" +
            "<li>Ak chcete hovoriť o hodnotení, zdraví alebo osobnej situácii, požiadajte o prerušenie nahrávania alebo o konzultáciu mimo záznamu.</li>" +
            "<li><strong>Namietať</strong> proti nahrávaniu môžete na dpo@uniba.sk.</li>" +
            "<li>Záznam, ku ktorému dostanete prístup, nesťahujte obchádzaním nastavení, neposielajte ďalej a nezverejňujte.</li></ul>",
          refs: ["§ 140 ods. 11 zákona č. 300/2025 Z. z.", "čl. 13 a 21 GDPR", "<a href='#krok-za-krokom'>Postup krok za krokom</a>"]
        },
        r_st_sirit: {
          type: "result",
          level: "stop",
          title: "Nahrávky z výučby neposielajte ďalej ani nezverejňujte",
          body:
            "<p>Záznam z výučby je určený len pre študentov predmetu. Sú na ňom vyučujúci aj spolužiaci, ktorí s ďalším šírením nerátali.</p>" +
            "<ul><li>Nezverejňujte ho na YouTube, sociálnych sieťach ani v otvorených skupinách.</li>" +
            "<li>Spolužiakovi, ktorý predmet má, pošlite odkaz na záznam v Moodle alebo na Streame, nie stiahnutý súbor.</li>" +
            "<li>Ak záznam niekto zverejnil, povedzte to vyučujúcemu alebo napíšte na dpo@uniba.sk.</li></ul>",
          refs: ["čl. 5 ods. 1 písm. b) GDPR", "<a href='../unik-udajov/'>Niečo sa pokazilo</a>"]
        },
        r_online: {
          type: "result",
          level: "warn",
          title: "Najprv zvážte prezenčnú výučbu",
          body:
            "<p>Na UK sa online výučba nahráva, len ak prezenčná výučba nie je z objektívnych dôvodov možná. Ak sa dá učiť prezenčne, nahrávanie online hodiny nie je bežný postup.</p>" +
            "<p>Ak máte dôvod, prečo je nahrávka pre študentov nevyhnutná, poraďte sa so zodpovednou osobou UK (dpo@uniba.sk).</p>",
          refs: ["§ 140 ods. 11 zákona č. 300/2025 Z. z.", "<a href='../../kontakty/'>Komu napísať</a>"]
        },
        r_nie: {
          type: "result",
          level: "stop",
          title: "Toto nenahrávajte",
          body:
            "<p>Organizačné stretnutia, školenia a časti, kde sa hovorí o hodnotení, zdraví či sociálnej situácii študentov, sa na UK nenahrávajú. Oprávnenie z vysokoškolského zákona sa vzťahuje len na záznamy nevyhnutné na študijný alebo vedecký účel.</p>" +
            "<p>Ak potrebujete zachytiť dohodnuté veci, urobte si písomné poznámky alebo zápisnicu.</p>",
          refs: ["§ 140 ods. 11 zákona č. 300/2025 Z. z.", "čl. 5 ods. 1 písm. c) GDPR"]
        },
        r_iny: {
          type: "result",
          level: "warn",
          title: "Na iný účel len po schválení zodpovednou osobou",
          body:
            "<p>Nahrávku z výučby možno použiť na iný účel než výučbu len po schválení zodpovednou osobou UK (dpo@uniba.sk). Nezverejňujte ju na YouTube, sociálnych sieťach ani inde mimo prostredia UK.</p>" +
            "<p>Ak chcete natočiť propagačné video, pripravte ho ako samostatnú dobrovoľnú aktivitu, pri ktorej sa ľudia môžu rozhodnúť, či v ňom budú. Pozri <a href='../../sprievodcovia/suhlas/'>Musím od ľudí pýtať súhlas?</a></p>",
          notes: [
            {
              ifRole: ["vyskumnici"],
              level: "info",
              html:
                "<strong>Výučbu chcete skúmať?</strong> Nahrávanie na výskum je samostatné spracúvanie: študenti musia dostať informáciu o výskume a účasť musí byť dobrovoľná. Pozri <a href='../rozhovory-a-nahravky/'>Robím rozhovory, fotím alebo nahrávam ľudí</a>."
            }
          ],
          refs: ["čl. 5 ods. 1 písm. b) GDPR", "<a href='../../kontakty/'>Komu napísať</a>"]
        }
      }
    },

    /* ------------------------------------------------------------------ */
    dotaznik: {
      title: "Je môj dotazník naozaj anonymný?",
      start: "tyka",
      nodes: {
        tyka: {
          type: "checklist",
          text: "Čo z tohto platí pre váš dotazník?",
          help: "Zaškrtnite všetko, čo sedí. Ak nič, nechajte prázdne a pokračujte.",
          items: [
            "Pýtam sa na meno, e‑mail alebo telefón.",
            "Formulár zaznamenáva, kto ho vyplnil (prihlásenie, e‑mail, IP adresa).",
            "Pýtam sa na presný vek alebo dátum narodenia, obec, pracovisko či funkciu.",
            "Mám otázky s voľnou odpoveďou, kde môže človek napísať niečo o sebe.",
            "Pýtam sa malej skupiny, kde sa ľudia poznajú (jedna trieda, jedno oddelenie).",
            "Pýtam sa na zdravie, náboženstvo, politické názory, sexualitu alebo etnický pôvod.",
            "Odpovedajú deti, pacienti alebo ľudia, ktorí odo mňa závisia (moji žiaci, podriadení)."
          ],
          route: [
            { min: 1, next: "r_osobne" },
            { min: 0, next: "r_anonym" }
          ]
        },
        r_anonym: {
          type: "result",
          level: "ok",
          title: "Váš dotazník je pravdepodobne naozaj anonymný",
          body:
            "<p>Na skutočne anonymné odpovede sa pravidlá ochrany osobných údajov nevzťahujú. Aj tak sa oplatí:</p>" +
            "<ul><li>napísať na úvod dotazníka, kto ho robí a načo odpovede použijete,</li>" +
            "<li>overiť v nastaveniach nástroja, že naozaj neukladá e‑maily ani prihlásenie,</li>" +
            "<li>robiť ho v nástroji s univerzitným účtom.</li></ul>" +
            "<p>Ak pridáte čo i len jednu z otázok vyššie, vráťte sa sem.</p>",
          refs: ["Odôvodnenie 26 GDPR", "<a href='../anonymizacia/'>Chcem, aby sa ľudia v dátach nedali spoznať</a>"]
        },
        r_osobne: {
          type: "result",
          level: "info",
          title: "Dotazník zbiera údaje o ľuďoch, aj keď ho voláte anonymný",
          body:
            "<p>Nie je to nič zlé, len to so sebou nesie pár krokov. Prejdite si <a href='#krok-za-krokom'>postup nižšie</a>: pýtajte sa len na to, čo použijete, robte dotazník v univerzitnom nástroji a povedzte ľuďom, čo s odpoveďami urobíte.</p>",
          notes: [
            {
              ifChecked: { tyka: [5] },
              level: "warn",
              html:
                "<strong>Citlivé témy.</strong> Odpovede o zdraví, viere, politike, sexualite či etnicite zákon chráni prísnejšie. Pred zberom sa spýtajte etickej komisie fakulty a overte, či nejde o <a href='../../sprievodcovia/dpia/'>rizikový projekt</a>. Komu ešte dať vedieť, závisí od toho, kto ste: <a href='#komu-dat-vediet-vopred'>pozrite krok 7</a>."
            },
            {
              ifChecked: { tyka: [6] },
              level: "warn",
              html:
                "<strong>Deti a ľudia, ktorí od vás závisia.</strong> Pri deťoch potrebujete aj súhlas rodiča alebo iného zákonného zástupcu s účasťou. Pri vlastných študentoch, žiakoch či podriadených dbajte, aby odmietnutie naozaj nemalo následky a aby ste nevideli, kto čo odpovedal. Spýtajte sa etickej komisie fakulty."
            },
            {
              ifChecked: { tyka: [3, 4] },
              level: "info",
              html:
                "<strong>Voľné odpovede a malé skupiny</strong> prezradia človeka aj bez mena. Kategórie zlučujte a citácie vo výsledkoch upravte. Pozri <a href='../anonymizacia/'>ako ľudí v dátach skryť</a>."
            }
          ],
          refs: ["čl. 4 bod 1 GDPR", "čl. 9 GDPR", "<a href='../../zaklady/pojmy/'>Čo je osobný údaj</a>"]
        }
      }
    },

    /* ------------------------------------------------------------------ */
    suhlas: {
      title: "Musím od ľudí pýtať súhlas?",
      start: "osobne",
      nodes: {
        osobne: {
          type: "question",
          text: "Dá sa z údajov, s ktorými budete pracovať, spoznať konkrétny človek, priamo alebo nepriamo?",
          help: "Patria sem aj pseudonymizované údaje, fotografie, audio a video nahrávky, e‑maily, IP adresy či kombinácie odpovedí, ktoré v malej skupine prezradia, o koho ide.",
          options: [
            { label: "Áno", next: "osobitne" },
            { label: "Nie, údaje sú od začiatku úplne anonymné", next: "r_anonym" }
          ]
        },
        ucel: {
          type: "question",
          text: "Načo údaje potrebujete?",
          options: [
            { label: "Plnenie povinností univerzity (evidencia štúdia, hodnotenie, personalistika)", next: "r_zakon" },
            { label: "Vedecký výskum alebo výskum v záverečnej práci", next: "zranitelne" },
            { label: "Plnenie zmluvy s danou osobou (zmluva o dielo, ubytovanie, platený kurz)", next: "r_zmluva" },
            { label: "Iná nepovinná aktivita (fotky z podujatia, newsletter, anketa, propagácia)", next: "dobrovolne" }
          ]
        },
        osobitne: {
          type: "question",
          text: "Týkajú sa údaje citlivých tém?",
          help: "Zdravie, rasový alebo etnický pôvod, politické názory, náboženské či filozofické presvedčenie, členstvo v odboroch, sexuálny život alebo orientácia, genetické a biometrické údaje. Zákon ich volá osobitné kategórie osobných údajov.",
          options: [
            { label: "Áno", next: "ucel" },
            { label: "Nie", next: "ucel" }
          ]
        },
        zranitelne: {
          type: "question",
          text: "Sú medzi účastníkmi deti alebo osoby so zníženou schopnosťou samostatne rozhodovať?",
          options: [
            { label: "Áno", next: "r_vyskum" },
            { label: "Nie", next: "r_vyskum" }
          ]
        },
        dobrovolne: {
          type: "question",
          text: "Môže človek účasť odmietnuť bez akýchkoľvek negatívnych následkov?",
          help: "Napríklad študent nesmie mať horšie hodnotenie a zamestnanec nesmie byť znevýhodnený, ak nesúhlasí. Musí existovať rovnocenná alternatíva.",
          options: [
            { label: "Áno, je to úplne dobrovoľné", next: "deti" },
            { label: "Nie, alebo si nie som istý/á", next: "r_neslobodny" }
          ]
        },
        deti: {
          type: "question",
          text: "Týka sa aktivita detí mladších ako 16 rokov?",
          options: [
            { label: "Áno", next: "r_suhlas" },
            { label: "Nie", next: "r_suhlas" }
          ]
        },

        r_anonym: {
          type: "result",
          level: "ok",
          title: "GDPR sa na skutočne anonymné údaje nevzťahuje",
          body:
            "<p>Súhlas podľa GDPR nepotrebujete. Overte si však, že údaje sú naozaj anonymné:</p>" +
            "<ul><li>dotazníkový nástroj neukladá e‑maily ani IP adresy,</li>" +
            "<li>pri malých skupinách nedokážete z kombinácie odpovedí (vek, odbor, pohlavie…) určiť konkrétneho človeka,</li>" +
            "<li>neuchovávate žiadny kľúč na spätnú identifikáciu.</li></ul>" +
            "<p>Ak to platí len čiastočne, ide o osobné údaje. Vráťte sa a odpovedzte „Áno“.</p>",
          refs: ["Odôvodnenie 26 GDPR", "Pojmy: <a href='../../zaklady/pojmy/'>anonymizácia</a>"]
        },
        r_zakon: {
          type: "result",
          level: "info",
          title: "Súhlas nepotrebujete a nemali by ste ho žiadať",
          body:
            "<p>Univerzita tieto údaje potrebuje, lebo jej to ukladá zákon alebo je to jej úloha vo verejnom záujme. Žiadať súhlas by bolo zavádzajúce: človek ho v skutočnosti nemôže odmietnuť.</p>" +
            "<p><strong>Čo urobiť teraz:</strong></p>" +
            "<ul><li>Povedzte ľuďom, čo s údajmi robíte. Zvyčajne stačí odkaz na informácie, ktoré zverejňuje univerzita.</li>" +
            "<li>Spracúvajte len údaje, ktoré na daný účel naozaj potrebujete.</li>" +
            "<li>Používajte univerzitné systémy (AIS, e‑learning) a neexportujte údaje zbytočne.</li></ul>",
          notes: [
            {
              ifRole: ["administrativa"],
              level: "info",
              html:
                "<strong>Pri agende fakulty</strong> (štúdium, personalistika, štipendiá) ľudí informujte odkazom na <a href='https://uniba.sk/ochrana-osobnych-udajov/' target='_blank' rel='noopener'>ochranu osobných údajov UK</a>. Súhlas do formulárov nepridávajte, ak údaje vyžaduje zákon."
            },
            {
              if: { osobitne: 0 },
              level: "warn",
              html:
                "<strong>Citlivé údaje:</strong> zákon ich chráni prísnejšie a na ich spracúvanie treba osobitný dôvod (čl. 9 ods. 2 GDPR). Prístup k nim obmedzte na nevyhnutný okruh ľudí a postup overte so zodpovednou osobou."
            }
          ],
          refs: ["čl. 6 ods. 1 písm. c) a e) GDPR", "čl. 9 ods. 2 GDPR", "čl. 13 GDPR"]
        },
        r_zmluva: {
          type: "result",
          level: "info",
          title: "Právnym základom je zmluva, nie súhlas",
          body:
            "<p>Údaje, ktoré sú nevyhnutné na uzavretie a plnenie zmluvy, smiete spracúvať bez súhlasu.</p>" +
            "<p><strong>Čo urobiť teraz:</strong></p>" +
            "<ul><li>Zbierajte len údaje potrebné na zmluvu.</li>" +
            "<li>Ak chcete údaje použiť aj na niečo navyše (napr. newsletter), na to už potrebujete samostatný súhlas.</li>" +
            "<li>Povedzte ľuďom, čo s údajmi urobíte.</li></ul>",
          notes: [
            {
              if: { osobitne: 0 },
              level: "warn",
              html:
                "<strong>Citlivé údaje:</strong> pri zmluve na ne často treba výslovný súhlas (čl. 9 ods. 2 písm. a) GDPR). Prístup k nim obmedzte na nevyhnutný okruh ľudí a postup overte so zodpovednou osobou."
            }
          ],
          refs: ["čl. 6 ods. 1 písm. b) GDPR", "čl. 9 ods. 2 GDPR"]
        },
        r_vyskum: {
          type: "result",
          level: "info",
          title: "Súhlas s účasťou áno, súhlas so spracúvaním údajov spravidla nie",
          body:
            "<p><strong>Súhlas so spracúvaním údajov spravidla nepotrebujete.</strong> Výskum je úlohou verejnej vysokej školy vo verejnom záujme a UK ho tak aj uvádza. Súhlas podľa GDPR je možný, ale keď ho človek odvolá, jeho údaje už nesmiete použiť. Ak ho chcete zvoliť, poraďte sa so zodpovednou osobou.</p>" +
            "<p><strong>Súhlas s účasťou vo výskume</strong> však získajte vždy, keď sa výskumu zúčastňujú ľudia. Je to požiadavka výskumnej etiky.</p>" +
            "<p><strong>Čo urobiť teraz:</strong></p>" +
            "<ul><li>Pripravte <a href='../../prilohy/informacia-pre-respondentov/'>informáciu pre účastníkov</a> (kto, čo, prečo, ako dlho, práva účastníkov).</li>" +
            "<li>Mená čo najskôr nahraďte kódmi a tabuľku s menami uložte oddelene.</li>" +
            "<li>Popíšte nakladanie s údajmi v pláne správy dát.</li></ul>",
          notes: [
            {
              ifRole: ["studenti"],
              level: "info",
              html:
                "<strong>Pri záverečnej práci</strong> postup dohodnite s vedúcim práce a použite vzor informovaného súhlasu fakulty, ak ho má. V informácii pre účastníkov uveďte aj vedúceho práce. Pozri <a href='../../situacie/zaverecna-praca/'>Píšem záverečnú prácu</a>."
            },
            {
              ifRole: ["vyucujuci"],
              level: "warn",
              html:
                "<strong>Účastníci sú vaši študenti?</strong> Sú od vás závislí. Povedzte, že účasť nemá vplyv na hodnotenie, zbierajte odpovede tak, aby ste nevideli, kto čo odpovedal, a spýtajte sa etickej komisie fakulty."
            },
            {
              if: { osobitne: 0 },
              level: "warn",
              html:
                "<strong>Citlivé údaje:</strong> pri výskume ich smiete spracúvať s primeranými zárukami (kódy namiesto mien, obmedzený prístup) alebo s výslovným súhlasom (čl. 9 ods. 2 písm. j) a a) GDPR). Pravdepodobne bude treba aj <a href='../dpia/'>posúdenie rizík (DPIA)</a>."
            },
            {
              if: { zranitelne: 0 },
              level: "warn",
              html:
                "<strong>Zraniteľné osoby:</strong> pri deťoch potrebujete súhlas zákonného zástupcu s účasťou a primerane aj súhlas samotného dieťaťa. Vyžiadajte si stanovisko etickej komisie a overte potrebu <a href='../dpia/'>posúdenia rizík (DPIA)</a>."
            }
          ],
          refs: ["čl. 6 ods. 1 písm. e) GDPR", "čl. 9 ods. 2 GDPR", "čl. 89 GDPR", "<a href='../../roly/vyskumnici/'>Robím výskum</a>"]
        },
        r_neslobodny: {
          type: "result",
          level: "stop",
          title: "Súhlas by tu nebol platný",
          body:
            "<p>Súhlas platí, len ak ho človek môže odmietnuť bez následkov. Ak odmietnutie môže mať následky, alebo to tak môže pôsobiť, súhlas neplatí. Máte dve možnosti:</p>" +
            "<ol><li><strong>Urobte aktivitu skutočne dobrovoľnou:</strong> ponúknite rovnocennú alternatívu bez údajov a jasne napíšte, že odmietnutie nemá vplyv na hodnotenie.</li>" +
            "<li><strong>Nájdite iný dôvod:</strong> ak je aktivita nevyhnutnou súčasťou výučby, môže ísť o úlohu univerzity vo verejnom záujme. Overte to so zodpovednou osobou.</li></ol>",
          notes: [
            {
              ifRole: ["vyucujuci"],
              level: "info",
              html:
                "<strong>Ak ide o vašich študentov:</strong> súhlas od študentov predmetu, ktorý vyučujete, je platný len vtedy, keď odmietnutie naozaj nemá vplyv na hodnotenie a ponúknete rovnocennú alternatívu."
            },
            {
              if: { osobitne: 0 },
              level: "stop",
              html:
                "<strong>Citlivé údaje:</strong> bez platného výslovného súhlasu alebo inej zákonnej výnimky ich spracúvať nesmiete. Pred začatím sa poraďte so zodpovednou osobou."
            }
          ],
          refs: ["čl. 4 ods. 11 a čl. 7 ods. 4 GDPR", "čl. 9 GDPR", "Odôvodnenie 43 GDPR", "<a href='../../kontakty/'>Komu napísať</a>"]
        },
        r_suhlas: {
          type: "result",
          level: "ok",
          title: "Súhlas je vhodný právny základ",
          body:
            "<p>Pri dobrovoľnej aktivite je súhlas správna voľba. Aby platil, musí byť:</p>" +
            "<ul><li><strong>slobodný:</strong> bez nátlaku a následkov,</li>" +
            "<li><strong>konkrétny:</strong> zvlášť pre každý účel, napríklad zvlášť fotky a zvlášť newsletter,</li>" +
            "<li><strong>informovaný:</strong> kto, čo, prečo, ako dlho a ako ho odvolať,</li>" +
            "<li><strong>jednoznačný:</strong> aktívne zaškrtnutie, nie predvyplnené políčko,</li>" +
            "<li><strong>preukázateľný:</strong> uchovajte si záznam o udelení súhlasu.</li></ul>" +
            "<p>Odvolanie súhlasu musí byť rovnako jednoduché ako jeho udelenie.</p>",
          notes: [
            {
              ifRole: ["vyucujuci"],
              level: "info",
              html:
                "<strong>Ak súhlas žiadate od vlastných študentov</strong>, napíšte výslovne, že odmietnutie nemá vplyv na hodnotenie, a dajte možnosť povedať nie tak, aby to ostatní nevideli."
            },
            {
              if: { osobitne: 0 },
              level: "warn",
              html:
                "<strong>Citlivé údaje:</strong> súhlas musí byť <em>výslovný</em>, napríklad samostatné vyhlásenie alebo podpis, nie zaškrtnutie spolu s inými podmienkami. Zvážte aj <a href='../dpia/'>posúdenie rizík (DPIA)</a>."
            },
            {
              if: { deti: 0 },
              level: "warn",
              html:
                "<strong>Deti mladšie ako 16 rokov:</strong> pri online službe ponúkanej priamo deťom musí súhlas udeliť alebo schváliť zákonný zástupca (čl. 8 GDPR, § 15 zákona č. 18/2018 Z. z.). Pri fotkách a nahrávkach za dieťa koná zákonný zástupca (§ 12 Občianskeho zákonníka). Informácie napíšte tak, aby im rozumelo aj dieťa."
            }
          ],
          refs: ["čl. 6 ods. 1 písm. a) GDPR", "čl. 7 GDPR", "<a href='../../zaklady/pravne-zaklady/'>Právne základy</a>"]
        }
      }
    },

    /* ------------------------------------------------------------------ */
    dpia: {
      title: "Je môj projekt rizikový? (posúdenie vplyvu, DPIA)",
      start: "povinne",
      nodes: {
        povinne: {
          type: "checklist",
          text: "Robíte niečo z tohto?",
          help: "V týchto prípadoch je posúdenie rizík (DPIA) povinné priamo zo zákona (čl. 35 ods. 3 GDPR). Ak nič neplatí, nechajte prázdne a pokračujte.",
          items: [
            "Systematické a rozsiahle hodnotenie osobných aspektov založené na automatizovanom spracúvaní (vrátane profilovania), na ktorom sa zakladajú rozhodnutia s právnymi alebo podobne závažnými účinkami",
            "Spracúvanie osobitných kategórií údajov alebo údajov o trestných činoch vo veľkom rozsahu",
            "Systematické monitorovanie verejne prístupných miest vo veľkom rozsahu"
          ],
          route: [
            { min: 1, next: "r_povinne" },
            { min: 0, next: "zoznam" }
          ]
        },
        zoznam: {
          type: "question",
          text: "Je vaše spracúvanie uvedené v zozname spracovateľských operácií, ktoré podliehajú posúdeniu vplyvu, zverejnenom Úradom na ochranu osobných údajov SR?",
          help: "Zoznam nájdete na <a href='https://dataprotection.gov.sk/files/metod-urad/3/zoznam_spracovatelskych_operacii_ktore_podliehaju_posudeniu_vplyvu.pdf' target='_blank' rel='noopener'>dataprotection.gov.sk</a>.",
          options: [
            { label: "Áno", next: "r_povinne" },
            { label: "Nie, zoznam som skontroloval/a", next: "kriteria" },
            { label: "Neviem", next: "kriteria" }
          ]
        },
        kriteria: {
          type: "checklist",
          text: "Čo z tohto platí pre váš projekt?",
          help: "Zaškrtnite všetko, čo sedí. Ide o znaky vysokého rizika podľa usmernení EDPB k DPIA (WP248).",
          items: [
            "Hodnotenie alebo bodovanie osôb vrátane profilovania a predikcie (napr. predikcia študijnej úspešnosti)",
            "Automatizované rozhodovanie s právnym alebo podobne významným účinkom",
            "Systematické monitorovanie (napr. sledovanie aktivity v e‑learningu, proctoring pri online skúškach, kamerový záznam)",
            "Citlivé údaje alebo údaje veľmi osobnej povahy (zdravie, etnicita, presvedčenie, lokalizačné údaje…)",
            "Spracúvanie vo veľkom rozsahu (veľa osôb, veľa údajov, dlhé obdobie, veľké územie)",
            "Prepájanie alebo kombinovanie súborov údajov z rôznych zdrojov",
            "Údaje o zraniteľných osobách (deti, pacienti, ľudia v závislom postavení, napríklad študenti voči svojmu vyučujúcemu)",
            "Inovatívne technológie (napr. umelá inteligencia, biometria, nositeľná elektronika)",
            "Spracúvanie, ktoré bráni osobám uplatniť právo alebo využiť službu"
          ],
          route: [
            { min: 2, next: "r_pravdepodobne" },
            { min: 1, next: "r_zvazit" },
            { min: 0, next: "r_nie" }
          ]
        },

        r_povinne: {
          type: "result",
          level: "stop",
          title: "DPIA je povinné",
          body:
            "<p>Pred začatím spracúvania musíte vykonať posúdenie vplyvu na ochranu údajov.</p>" +
            "<p><strong>Čo urobiť teraz:</strong></p><ol><li>Napíšte zodpovednej osobe UK (dpo@uniba.sk). Jej stanovisko je súčasťou posúdenia.</li>" +
            "<li>Opíšte spracúvanie, jeho účel, nevyhnutnosť a primeranosť.</li>" +
            "<li>Identifikujte riziká a navrhnite opatrenia (pseudonymizácia, šifrovanie, prístupové práva…).</li>" +
            "<li>Ak vysoké riziko zostane aj po opatreniach, univerzita sa musí vopred poradiť s Úradom na ochranu osobných údajov SR.</li></ol>",
          refs: ["čl. 35 a 36 GDPR", "<a href='../../kontakty/'>Komu napísať</a>"]
        },
        r_pravdepodobne: {
          type: "result",
          level: "warn",
          title: "DPIA je s veľkou pravdepodobnosťou potrebné",
          body:
            "<p>Spracúvanie spĺňa dve alebo viac kritérií vysokého rizika. Podľa usmernení EDPB v takom prípade spravidla treba vykonať DPIA.</p>" +
            "<p>Ak sa rozhodnete DPIA nevykonať, písomne zdôvodnite prečo a konzultujte to so zodpovednou osobou.</p>",
          notes: [
            {
              if: { zoznam: 2 },
              level: "stop",
              html:
                "<strong>Zoznam úradu ste neoverili.</strong> Tento výsledok platí len vtedy, ak vaše spracúvanie nie je v <a href='https://dataprotection.gov.sk/files/metod-urad/3/zoznam_spracovatelskych_operacii_ktore_podliehaju_posudeniu_vplyvu.pdf' target='_blank' rel='noopener'>zozname ÚOOÚ SR</a>. Pred záverom ho skontrolujte alebo sa poraďte so zodpovednou osobou. Ak tam spracúvanie je, DPIA je povinné."
            }
          ],
          refs: ["čl. 35 ods. 1 GDPR", "Usmernenia EDPB WP248 rev.01", "<a href='../../kontakty/'>Komu napísať</a>"]
        },
        r_zvazit: {
          type: "result",
          level: "info",
          title: "DPIA zrejme nie je povinné, ale zvážte ho",
          body:
            "<p>Spĺňate jedno kritérium. DPIA pravdepodobne nie je povinné, no v niektorých prípadoch môže aj jedno kritérium znamenať vysoké riziko.</p>" +
            "<ul><li>Zaznamenajte si, prečo ste dospeli k tomuto záveru.</li>" +
            "<li>Ak sa spracúvanie zmení (rozsah, technológia, nové údaje), posúdenie zopakujte.</li></ul>",
          notes: [
            {
              if: { zoznam: 2 },
              level: "stop",
              html:
                "<strong>Zoznam úradu ste neoverili.</strong> Tento výsledok platí len vtedy, ak vaše spracúvanie nie je v <a href='https://dataprotection.gov.sk/files/metod-urad/3/zoznam_spracovatelskych_operacii_ktore_podliehaju_posudeniu_vplyvu.pdf' target='_blank' rel='noopener'>zozname ÚOOÚ SR</a>. Pred záverom ho skontrolujte alebo sa poraďte so zodpovednou osobou. Ak tam spracúvanie je, DPIA je povinné."
            }
          ],
          refs: ["čl. 35 GDPR", "čl. 5 ods. 2 GDPR (zodpovednosť)"]
        },
        r_nie: {
          type: "result",
          level: "ok",
          title: "DPIA pravdepodobne nie je potrebné",
          body:
            "<p>Vaše spracúvanie nevykazuje znaky vysokého rizika. Stále však platia <a href='../../zaklady/zasady/'>zásady spracúvania</a>: pýtať sa len na potrebné, chrániť údaje a povedať ľuďom, čo s nimi robíte.</p>" +
            "<p>Ak sa spracúvanie zmení, posúdenie zopakujte.</p>",
          notes: [
            {
              if: { zoznam: 2 },
              level: "stop",
              html:
                "<strong>Zoznam úradu ste neoverili.</strong> Tento výsledok platí len vtedy, ak vaše spracúvanie nie je v <a href='https://dataprotection.gov.sk/files/metod-urad/3/zoznam_spracovatelskych_operacii_ktore_podliehaju_posudeniu_vplyvu.pdf' target='_blank' rel='noopener'>zozname ÚOOÚ SR</a>. Pred záverom ho skontrolujte alebo sa poraďte so zodpovednou osobou. Ak tam spracúvanie je, DPIA je povinné."
            }
          ],
          refs: ["čl. 5 GDPR"]
        }
      }
    },

    /* ------------------------------------------------------------------ */
    prevadzkovatel: {
      title: "Kto za údaje zodpovedá: ja, alebo univerzita?",
      start: "anon",
      nodes: {
        anon: {
          type: "question",
          text: "Budú údaje od začiatku úplne anonymné?",
          help: "Teda nezbierate mená, e‑maily, IP adresy, nahrávky ani kombinácie údajov, podľa ktorých by sa dal človek spoznať.",
          options: [
            { label: "Áno, úplne anonymné", next: "r_anonym" },
            { label: "Nie, alebo si nie som istý/á", next: "projekt" }
          ]
        },
        projekt: {
          type: "question",
          text: "Zbierate údaje v rámci projektu UK (grant, projekt pracoviska) podľa pokynov riešiteľa alebo výskumného tímu?",
          help: "Napríklad ste pomocná sila v grantovom projekte alebo vaša práca je súčasťou projektu katedry.",
          options: [
            { label: "Áno", next: "r_uk" },
            { label: "Nie", next: "doktorand" }
          ]
        },
        doktorand: {
          type: "question",
          text: "Ste doktorand alebo zamestnanec UK a výskum je súčasťou vášho štúdia alebo práce na univerzite?",
          options: [
            { label: "Áno", next: "r_uk" },
            { label: "Nie", next: "partner" }
          ]
        },
        partner: {
          type: "question",
          text: "Rozhoduje o tom, na čo a ako sa údaje použijú, spolu s vami aj iná organizácia?",
          help: "Napríklad nemocnica, škola alebo firma, ktorá určuje, aké údaje sa zbierajú a čo sa s nimi stane, a výsledky využije aj pre seba.",
          options: [
            { label: "Áno", next: "r_spolocni" },
            { label: "Nie", next: "zaverecna" }
          ]
        },
        zaverecna: {
          type: "question",
          text: "Ide o bakalársku, diplomovú alebo rigoróznu prácu pod vedením vedúceho práce?",
          options: [
            { label: "Áno", next: "r_zaverecna" },
            { label: "Nie", next: "samostatne" }
          ]
        },
        samostatne: {
          type: "question",
          text: "Rozhodujete sami o účele aj o spôsobe spracúvania (téma, aké údaje, aké nástroje, ako dlho ich uchováte) a mimo úloh univerzity?",
          options: [
            { label: "Áno, všetko rozhodujem sám/sama", next: "r_student" },
            { label: "Nie, alebo si nie som istý/á", next: "r_nejasne" }
          ]
        },

        r_anonym: {
          type: "result",
          level: "ok",
          title: "Pri skutočne anonymných údajoch sa otázka prevádzkovateľa nerieši",
          body:
            "<p>GDPR sa na anonymné údaje nevzťahuje. Overte si však, že sú naozaj anonymné. Pri malých skupinách a voľných odpovediach to často neplatí.</p>",
          refs: ["Odôvodnenie 26 GDPR", "<a href='../../situacie/anonymizacia/'>Ako ľudí v dátach skryť</a>"]
        },
        r_uk: {
          type: "result",
          level: "info",
          title: "Prevádzkovateľom je Univerzita Komenského",
          body:
            "<p>Výskum univerzity a jej projektov spracúva UK ako prevádzkovateľ, aj keď údaje fyzicky zbiera študent, doktorand alebo fakulta. UK to uvádza aj vo svojej tabuľke účelov spracúvania (vedecký výskum, dotazníky k dizertačným prácam).</p>" +
            "<ul><li>Riaďte sa pokynmi riešiteľa a pravidlami UK.</li>" +
            "<li>Výskum s osobnými údajmi treba vopred oznámiť zodpovednej osobe UK, ktorá posúdi aj potrebu <a href='../dpia/'>posúdenia rizík (DPIA)</a>.</li>" +
            "<li>Používajte nástroje a úložiská UK.</li></ul>",
          refs: ["čl. 4 bod 7 GDPR", "<a href='https://uniba.sk/ochrana-osobnych-udajov/'>Tabuľka účelov UK</a>", "<a href='../../situacie/dpia-a-etika/'>Pripravujem výskum s ľuďmi</a>"]
        },
        r_spolocni: {
          type: "result",
          level: "warn",
          title: "Pravdepodobne ide o spoločných prevádzkovateľov",
          body:
            "<p>Ak účel a spôsob spracúvania určujete spoločne s inou organizáciou, ste spoloční prevádzkovatelia (čl. 26 GDPR). Treba uzavrieť dohodu, ktorá určí, kto plní ktoré povinnosti. UK takéto dohody uzatvára aj pri výskumných projektoch.</p>" +
            "<ul><li>Dohodu neuzatvárajte sami, rieši ju univerzita.</li>" +
            "<li>Ak organizácia len poskytuje údaje alebo prístup a o výskume nerozhoduje, spoločným prevádzkovateľom nie je. Potrebujete však jej súhlas.</li></ul>",
          refs: ["čl. 26 GDPR", "<a href='../../situacie/vyskumne-data/'>Zdieľam, zverejňujem alebo archivujem dáta</a>", "<a href='../../kontakty/'>Zodpovedná osoba UK</a>"]
        },
        r_zaverecna: {
          type: "result",
          level: "info",
          title: "Treba posúdiť individuálne, postupujte ako pri výskume UK",
          body:
            "<p>Pri bakalárskych a diplomových prácach UK verejne neurčuje, kto je prevádzkovateľ. Rozhoduje, kto fakticky určuje účel a podstatné prostriedky spracúvania. Samotné schválenie témy, vedenie školiteľom ani stanovisko etickej komisie to neurčujú.</p>" +
            "<p>Odporúčame postupovať tak, akoby prevádzkovateľom bola UK:</p>" +
            "<ul><li>zber dát dohodnite so školiteľom,</li>" +
            "<li>v informácii pre respondentov uveďte UK a kontakt na zodpovednú osobu,</li>" +
            "<li>používajte nástroje a úložiská UK,</li>" +
            "<li>pri citlivých údajoch sa obráťte na zodpovednú osobu UK.</li></ul>",
          refs: ["čl. 4 bod 7 GDPR", "Usmernenia EDPB 07/2020", "<a href='../../situacie/zaverecna-praca/'>Píšem záverečnú prácu</a>", "<a href='../../prilohy/informacia-pre-respondentov/'>Generátor informácie pre účastníkov</a>"]
        },
        r_student: {
          type: "result",
          level: "warn",
          title: "Prevádzkovateľom môžete byť vy",
          body:
            "<p>Ak o účele aj prostriedkoch rozhodujete sami a výskum nie je úlohou univerzity, prevádzkovateľom ste vy. Všetky povinnosti podľa GDPR (právny základ, informovanie, bezpečnosť, výmaz) potom nesiete vy.</p>" +
            "<ul><li>Neuvádzajte UK ako prevádzkovateľa a nepoužívajte jej meno ani systémy, akoby išlo o univerzitný výskum.</li>" +
            "<li>Ak výsledky použijete v práci na UK, overte si postup so školiteľom a so zodpovednou osobou UK.</li></ul>",
          refs: ["čl. 4 bod 7 a čl. 24 GDPR", "<a href='../../kontakty/'>Zodpovedná osoba UK</a>"]
        },
        r_nejasne: {
          type: "result",
          level: "stop",
          title: "Nie je jasné, kto je prevádzkovateľ",
          body:
            "<p>Pred zberom dát to vyjasnite so školiteľom alebo vedúcim projektu a so zodpovednou osobou UK (dpo@uniba.sk). Opíšte, kto určil účel výskumu, kto rozhodol o údajoch a respondentoch, kto vybral nástroje a kto rozhodne o ďalšom použití a výmaze údajov.</p>",
          refs: ["čl. 4 bod 7 GDPR", "<a href='../../kontakty/'>Komu napísať</a>"]
        }
      }
    },

    /* ------------------------------------------------------------------ */
    ziadosti: {
      title: "Niekto chce údaje o človeku. Smiem ich dať?",
      start: "kto",
      nodes: {
        kto: {
          type: "question",
          text: "Kto údaje žiada?",
          options: [
            { label: "Sám človek, o ktorého údaje ide", next: "sam" },
            { label: "Rodič, partner, známy alebo iný súkromný človek", next: "r_blizky" },
            { label: "Polícia, prokuratúra alebo súd", next: "pisomne" },
            { label: "Exekútor, poisťovňa, úrad práce, daňový úrad či iný úrad", next: "pisomne" },
            { label: "Novinár alebo verejnosť (žiadosť o informácie)", next: "r_info" },
            { label: "Firma, iná škola alebo výskumník", next: "r_firma" }
          ]
        },
        sam: {
          type: "question",
          text: "Čo chce?",
          options: [
            { label: "Bežný doklad: potvrdenie o štúdiu, výpis známok, kópiu svojej zmluvy", next: "r_bezne" },
            { label: "Vedieť, aké údaje o ňom UK má, opraviť ich, vymazať alebo namietať", next: "r_prava" }
          ]
        },
        pisomne: {
          type: "question",
          text: "Máte písomnú žiadosť, v ktorej je uvedený zákon a účel?",
          help: "Telefonát alebo e‑mail z neovereného účtu nestačí.",
          options: [
            { label: "Áno", next: "r_urad" },
            { label: "Nie, len telefonát alebo neoverený e‑mail", next: "r_bez_ziadosti" }
          ]
        },

        r_bezne: {
          type: "result",
          level: "ok",
          title: "Vybavte ako doteraz",
          body:
            "<p>Bežné doklady o vlastnom štúdiu alebo práci vydávajte tak, ako je na vašom pracovisku zvykom. Overte len, že ide naozaj o daného človeka (univerzitný e‑mail, osobne s preukazom).</p>",
          refs: ["čl. 12 ods. 6 GDPR"]
        },
        r_prava: {
          type: "result",
          level: "warn",
          title: "Hneď to posuňte zodpovednej osobe UK",
          body:
            "<p>Ide o uplatnenie práv dotknutej osoby. UK musí odpovedať <strong>do 1 mesiaca</strong> od doručenia, výnimočne s predĺžením o 2 mesiace. Lehota beží od chvíle, keď žiadosť prišla na univerzitu.</p>" +
            "<ul><li>Žiadosť pošlite na dpo@uniba.sk ešte v ten deň.</li>" +
            "<li>Pripravte podklady zo svojej agendy (aké údaje o človeku vediete a kde).</li>" +
            "<li>Sami nič nemažte, kým zodpovedná osoba nerozhodne. Časť dokumentov musí UK uchovať podľa zákona.</li></ul>",
          refs: ["čl. 12 ods. 3 a čl. 15 až 22 GDPR", "<a href='https://uniba.sk/o-univerzite/uradna-vyveska/ochrana-osobnych-udajov/prava-dotknutej-osoby-pri-spracuvani-osobnych-udajov/' target='_blank' rel='noopener'>Práva dotknutej osoby na UK</a>"]
        },
        r_blizky: {
          type: "result",
          level: "stop",
          title: "Nič neposkytujte",
          body:
            "<p>Študenti aj zamestnanci sú dospelí. O štúdiu, zdraví, plate ani pobyte nič nepovedzte, ani to, či na UK študujú alebo pracujú.</p>" +
            "<p>Poraďte, nech sa ozve priamo ten, o koho ide, alebo nech žiadateľ prinesie jeho písomné splnomocnenie.</p>",
          refs: ["čl. 6 GDPR", "VP UK č. 2/2011, čl. 27 ods. 4"]
        },
        r_urad: {
          type: "result",
          level: "info",
          title: "Poskytnite len to, čo žiada zákon",
          body:
            "<ul><li>Overte, že žiadosť prišla naozaj od úradu (elektronická schránka, podpis, spätné zavolanie na oficiálne číslo).</li>" +
            "<li>Poskytnite len údaje, na ktoré sa žiadosť pýta.</li>" +
            "<li>Odpoveď pripravte s právnym oddelením. Mzdové veci vybavuje mzdová učtáreň, študijné študijné oddelenie.</li>" +
            "<li>Pri polícii a súde dajte vedieť aj zodpovednej osobe UK.</li></ul>",
          refs: ["čl. 6 ods. 1 písm. c) GDPR", "§ 79 ods. 3 zákona č. 18/2018 Z. z."]
        },
        r_bez_ziadosti: {
          type: "result",
          level: "stop",
          title: "Požiadajte o písomnú žiadosť",
          body:
            "<p>Do telefónu ani na neoverený e‑mail údaje neposkytujte. Podvodníci sa často vydávajú za políciu, exekútora alebo banku.</p>" +
            "<p>Požiadajte o písomnú žiadosť s uvedením zákona a účelu, ideálne do elektronickej schránky fakulty.</p>",
          refs: ["čl. 32 GDPR", "<a href='../../situacie/unik-udajov/'>Niečo sa pokazilo</a>"]
        },
        r_info: {
          type: "result",
          level: "info",
          title: "Postupujte podľa zákona o slobodnom prístupe k informáciám",
          body:
            "<p>Žiadosť zaevidujte a posuňte tomu, kto na fakulte infožiadosti vybavuje. Lehoty sú krátke.</p>" +
            "<p>Informácie o súkromí konkrétneho človeka sa sprístupňujú len vtedy, ak to ustanovuje zákon, alebo s jeho písomným súhlasom. Otázku na plat konkrétneho zamestnanca neodmietajte ani nevybavujte sami: pri zamestnancoch verejnej vysokej školy môže zákon sprístupnenie vyžadovať. Rozhoduje právne oddelenie.</p>",
          refs: ["§ 9 zákona č. 211/2000 Z. z."]
        },
        r_firma: {
          type: "result",
          level: "stop",
          title: "Zoznamy ľudí nedávajte",
          body:
            "<p>Zoznamy študentov či zamestnancov na marketing, nábor ani prieskum neposkytujte. Každý export osobných údajov mimo univerzitu musí byť schválený.</p>" +
            "<p>Výskumník z UK, ktorý chce osloviť študentov, ide cez vedenie fakulty a zodpovednú osobu UK. Firma môže dať ponuku, ktorú fakulta rozošle sama.</p>",
          refs: ["VP UK č. 2/2011, čl. 7 ods. 3", "<a href='../../situacie/dotaznik/'>Robím dotazník</a>"]
        }
      }
    }
  };

  var LEVELS = {
    ok: { label: "Výsledok", cls: "gw-ok" },
    info: { label: "Výsledok", cls: "gw-info" },
    warn: { label: "Pozor", cls: "gw-warn" },
    stop: { label: "Dôležité", cls: "gw-stop" }
  };

  function el(tag, attrs, html) {
    var e = document.createElement(tag);
    if (attrs) for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (html != null) e.innerHTML = html;
    return e;
  }

  function textOf(html) {
    var d = document.createElement("div");
    d.innerHTML = html;
    return (d.textContent || "").replace(/\s+/g, " ").trim();
  }

  function Wizard(root, def) {
    this.root = root;
    this.def = def;
    this.history = []; // [{id, answer, label}]
    this.current = def.start;
    this.render();
  }

  // Najdlhší možný počet ďalších otázok od daného uzla (pre ukazovateľ „Krok N z M“)
  Wizard.prototype.remaining = function (id, seen) {
    var node = this.def.nodes[id];
    seen = seen || {};
    if (!node || node.type === "result" || seen[id]) return 0;
    seen[id] = true;
    var nexts = node.type === "question"
      ? node.options.map(function (o) { return o.next; })
      : node.route.map(function (r) { return r.next; });
    var self = this, best = 0;
    nexts.forEach(function (n) {
      var nn = self.def.nodes[n];
      var d = nn && nn.type !== "result" ? 1 + self.remaining(n, Object.assign({}, seen)) : 0;
      if (d > best) best = d;
    });
    return best;
  };

  Wizard.prototype.answers = function () {
    var a = {};
    this.history.forEach(function (h) { a[h.id] = h.answer; });
    return a;
  };

  Wizard.prototype.go = function (next, answer, label, checked) {
    this.restore = null;
    this.history.push({ id: this.current, answer: answer, label: label, checked: checked });
    this.current = next;
    this.render(true);
  };

  Wizard.prototype.back = function () {
    var last = this.history.pop();
    if (last) {
      this.current = last.id;
      this.restore = last;
    }
    this.render(true);
  };

  Wizard.prototype.restart = function () {
    this.history = [];
    this.restore = null;
    this.current = this.def.start;
    this.render(true);
  };

  Wizard.prototype.summary = function () {
    var self = this;
    var lines = [this.def.title, ""];
    this.history.forEach(function (h, i) {
      lines.push((i + 1) + ". " + textOf(self.def.nodes[h.id].text));
      lines.push("   → " + h.label);
    });
    var node = this.def.nodes[this.current];
    if (node.type === "result") {
      lines.push("", "Výsledok: " + node.title, textOf(node.body));
      this.activeNotes(node).forEach(function (n) { lines.push("• " + textOf(n.html)); });
    }
    lines.push("", "Orientačný výsledok, nejde o právne stanovisko.", location.href);
    return lines.join("\n");
  };

  Wizard.prototype.activeNotes = function (node) {
    var self = this;
    var a = this.answers();
    var checked = {};
    this.history.forEach(function (h) { if (h.checked) checked[h.id] = h.checked; });
    return (node.notes || []).filter(function (n) {
      var ok = !n.if || Object.keys(n.if).every(function (k) { return a[k] === n.if[k]; });
      // ifChecked: { uzol: [indexy] } – platí, ak bola zaškrtnutá aspoň jedna z položiek
      if (ok && n.ifChecked) {
        ok = Object.keys(n.ifChecked).every(function (k) {
          return (checked[k] || []).some(function (i) { return n.ifChecked[k].indexOf(i) !== -1; });
        });
      }
      if (ok && n.ifRole) ok = n.ifRole.indexOf(self.role()) !== -1;
      return ok;
    });
  };

  // Rola: odpoveď na otázku `rola: true`, inak rola zvolená v manuáli
  Wizard.prototype.role = function () {
    var self = this, r = null;
    this.history.forEach(function (h) {
      var n = self.def.nodes[h.id];
      if (n.rola && n.options[h.answer] && n.options[h.answer].rola) r = n.options[h.answer].rola;
    });
    if (!r && window.GDPR_ROLA) r = window.GDPR_ROLA.get();
    return r;
  };

  Wizard.prototype.render = function (focus) {
    var self = this;
    var node = this.def.nodes[this.current];

    // Otázku „Kto ste?“ preskočiť, ak je rola známa (nie pri návrate cez Späť)
    if (node.type === "question" && node.rola && !this.restore && window.GDPR_ROLA) {
      var known = window.GDPR_ROLA.get();
      for (var oi = 0; oi < node.options.length; oi++) {
        if (node.options[oi].rola && node.options[oi].rola === known) {
          this.history.push({ id: this.current, answer: oi, label: node.options[oi].label + " (zvolená rola)" });
          this.current = node.options[oi].next;
          return this.render(focus);
        }
      }
    }
    var root = this.root;
    root.innerHTML = "";

    // priebeh
    if (this.history.length) {
      var trail = el("ol", { class: "gw-trail", "aria-label": "Vaše odpovede" });
      this.history.forEach(function (h) {
        var li = el("li");
        li.appendChild(el("span", { class: "gw-trail-q" }, self.def.nodes[h.id].text));
        li.appendChild(el("span", { class: "gw-trail-a" }, h.label));
        trail.appendChild(li);
      });
      var det = el("details", { class: "gw-history" });
      det.appendChild(el("summary", null, "Vaše odpovede (" + this.history.length + ")"));
      det.appendChild(trail);
      root.appendChild(det);
    }

    var card = el("div", { class: "gw-card", "aria-live": "polite" });
    root.appendChild(card);

    if (node.type === "question" || node.type === "checklist") {
      var stepNo = this.history.length + 1;
      var total = stepNo + this.remaining(this.current);
      var qid = "gw-q-" + Math.random().toString(36).slice(2, 8);
      var step = el("p", { class: "gw-step" }, total > stepNo ? "Krok " + stepNo + " z " + total : "Posledný krok");
      var h = el("h3", { class: "gw-question", tabindex: "-1", id: qid }, node.text);
      card.appendChild(step);
      card.appendChild(h);
      if (node.help) card.appendChild(el("p", { class: "gw-help" }, node.help));

      if (node.type === "question") {
        var opts = el("div", { class: "gw-options", role: "group", "aria-labelledby": qid });
        node.options.forEach(function (o, i) {
          var b = el("button", { type: "button", class: "md-button gw-option" }, o.label);
          b.addEventListener("click", function () {
            if (node.rola && o.rola && window.GDPR_ROLA) window.GDPR_ROLA.set(o.rola);
            self.go(o.next, i, o.label);
          });
          opts.appendChild(b);
        });
        card.appendChild(opts);
      } else {
        var prev = this.restore && this.restore.id === this.current ? this.restore : null;
        var fs = el("div", { class: "gw-checklist", role: "group", "aria-labelledby": qid });
        node.items.forEach(function (item, i) {
          var id = "gw-" + self.current + "-" + i + "-" + Math.random().toString(36).slice(2, 7);
          var row = el("div", { class: "gw-check" });
          var cb = el("input", { type: "checkbox", id: id, value: String(i) });
          if (prev && prev.checked && prev.checked.indexOf(i) !== -1) cb.checked = true;
          var lb = el("label", { for: id }, item);
          row.appendChild(cb);
          row.appendChild(lb);
          fs.appendChild(row);
        });
        card.appendChild(fs);
        var cont = el("button", { type: "button", class: "md-button md-button--primary gw-option" }, "Pokračovať");
        cont.addEventListener("click", function () {
          var checked = Array.prototype.filter.call(fs.querySelectorAll("input"), function (c) { return c.checked; });
          var n = checked.length;
          var target = node.route.filter(function (r) { return n >= r.min; })[0];
          var label = n === 0
            ? "Nič z uvedeného"
            : checked.map(function (c) { return node.items[+c.value]; }).join("; ");
          self.go(target.next, n, label, checked.map(function (c) { return +c.value; }));
        });
        card.appendChild(cont);
      }
    } else {
      var lvl = LEVELS[node.level] || LEVELS.info;
      card.classList.add("gw-result", lvl.cls);
      card.appendChild(el("p", { class: "gw-step" }, lvl.label));
      card.appendChild(el("h3", { class: "gw-question", tabindex: "-1" }, node.title));
      card.appendChild(el("div", { class: "gw-body" }, node.body));
      this.activeNotes(node).forEach(function (n) {
        var l = LEVELS[n.level] || LEVELS.warn;
        card.appendChild(el("div", { class: "gw-note " + l.cls }, n.html));
      });
      if (node.refs && node.refs.length) {
        var refs = el("details", { class: "gw-refs" }, "<summary>Predpisy a súvisiace stránky</summary><p>" + node.refs.join(" · ") +
          " · <a href='" + GDPR + "' target='_blank' rel='noopener'>Plné znenie GDPR</a></p>");
        card.appendChild(refs);
      }
      card.appendChild(el("p", { class: "gw-disclaimer" },
        "Orientačný výsledok, nejde o právne stanovisko. V prípade pochybností kontaktujte zodpovednú osobu UK."));
    }

    // ovládanie
    var nav = el("div", { class: "gw-nav" });
    if (this.history.length) {
      var back = el("button", { type: "button", class: "md-button gw-small" }, "← Späť");
      back.addEventListener("click", function () { self.back(); });
      nav.appendChild(back);
      var again = el("button", { type: "button", class: "md-button gw-small" }, "Začať odznova");
      again.addEventListener("click", function () { self.restart(); });
      nav.appendChild(again);
    }
    if (node.type === "result") {
      var copy = el("button", { type: "button", class: "md-button gw-small" }, "Kopírovať súhrn");
      copy.addEventListener("click", function () {
        var txt = self.summary();
        var done = function () { copy.textContent = "Skopírované ✓"; };
        if (navigator.clipboard) navigator.clipboard.writeText(txt).then(done, function () { window.prompt("Súhrn:", txt); });
        else window.prompt("Súhrn:", txt);
      });
      nav.appendChild(copy);
    }
    root.appendChild(nav);

    if (focus) {
      var q = card.querySelector(".gw-question");
      if (q) q.focus({ preventScroll: false });
    }
  };

  function init() {
    document.querySelectorAll(".gdpr-wizard").forEach(function (root) {
      if (root.dataset.ready) return;
      var def = WIZARDS[root.dataset.wizard];
      if (!def) {
        root.textContent = "Neznámy sprievodca: " + root.dataset.wizard;
        return;
      }
      root.dataset.ready = "1";
      new Wizard(root, def);
    });
  }

  // Okamžitá navigácia (navigation.instant) nenačítava stránku nanovo,
  // preto sa pri každej zmene stránky inicializujeme znova.
  if (window.document$ && typeof window.document$.subscribe === "function") {
    window.document$.subscribe(init);
  } else if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.GDPR_WIZARDS = WIZARDS;
})();
