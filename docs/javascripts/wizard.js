/*
 * Rozhodovací sprievodcovia GDPR manuálu UK
 *
 * Každý sprievodca je rozhodovací strom v objekte WIZARDS. Uzly:
 *   question  – otázka s možnosťami; každá možnosť má `next`
 *   checklist – zoznam kritérií (zaškrtávacie políčka); `route` určuje
 *               ďalší uzol podľa počtu zaškrtnutých položiek
 *   result    – výsledok; `notes` sa zobrazia len pri splnení podmienky `if`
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
    suhlas: {
      title: "Potrebujem súhlas?",
      start: "osobne",
      nodes: {
        osobne: {
          type: "question",
          text: "Budete spracúvať údaje, z ktorých sa dá priamo alebo nepriamo identifikovať konkrétny človek?",
          help: "Patria sem aj pseudonymizované údaje, fotografie, audio a video nahrávky, e‑maily, IP adresy či kombinácie odpovedí, ktoré v malej skupine prezradia, o koho ide.",
          options: [
            { label: "Áno", next: "osobitne" },
            { label: "Nie, údaje sú od začiatku úplne anonymné", next: "r_anonym" }
          ]
        },
        ucel: {
          type: "question",
          text: "Na aký účel budete údaje spracúvať?",
          options: [
            { label: "Plnenie povinností univerzity (evidencia štúdia, hodnotenie, personalistika)", next: "r_zakon" },
            { label: "Vedecký výskum alebo výskum v záverečnej práci", next: "zranitelne" },
            { label: "Plnenie zmluvy s danou osobou (zmluva o dielo, ubytovanie, platený kurz)", next: "r_zmluva" },
            { label: "Iná nepovinná aktivita (fotky z podujatia, newsletter, anketa, propagácia)", next: "dobrovolne" }
          ]
        },
        osobitne: {
          type: "question",
          text: "Budete spracúvať osobitné kategórie osobných údajov?",
          help: "Zdravie, rasový alebo etnický pôvod, politické názory, náboženské či filozofické presvedčenie, členstvo v odboroch, sexuálny život alebo orientácia, genetické a biometrické údaje.",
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
            "<p>Ak to platí len čiastočne, ide o osobné údaje – vráťte sa a odpovedzte „Áno“.</p>",
          refs: ["Odôvodnenie 26 GDPR", "Pojmy: <a href='../../zaklady/pojmy/'>anonymizácia</a>"]
        },
        r_zakon: {
          type: "result",
          level: "info",
          title: "Súhlas nepotrebujete a nemali by ste ho žiadať",
          body:
            "<p>Spracúvanie je nevyhnutné na plnenie zákonnej povinnosti (čl. 6 ods. 1 písm. c) alebo úlohy vo verejnom záujme (písm. e). Žiadať súhlas by bolo zavádzajúce – človek ho v skutočnosti nemôže odmietnuť.</p>" +
            "<ul><li>Informujte dotknuté osoby (čl. 13 GDPR) – zvyčajne cez informácie zverejnené univerzitou.</li>" +
            "<li>Spracúvajte len údaje, ktoré na daný účel naozaj potrebujete.</li>" +
            "<li>Používajte univerzitné systémy (AIS, e‑learning) a neexportujte údaje zbytočne.</li></ul>",
          notes: [
            {
              if: { osobitne: 0 },
              level: "warn",
              html:
                "<strong>Osobitné kategórie:</strong> okrem právneho základu podľa čl. 6 musí spracúvanie spĺňať aj niektorú výnimku podľa čl. 9 ods. 2 GDPR (napr. písm. b, g alebo h podľa osobitného predpisu). Prístup k týmto údajom obmedzte na nevyhnutný okruh osôb a overte postup so zodpovednou osobou."
            }
          ],
          refs: ["čl. 6 ods. 1 písm. c) a e) GDPR", "čl. 9 ods. 2 GDPR", "čl. 13 GDPR"]
        },
        r_zmluva: {
          type: "result",
          level: "info",
          title: "Právnym základom je zmluva, nie súhlas",
          body:
            "<p>Údaje nevyhnutné na uzavretie a plnenie zmluvy spracúvate podľa čl. 6 ods. 1 písm. b) GDPR. Súhlas na to nepotrebujete.</p>" +
            "<ul><li>Zbierajte len údaje potrebné na zmluvu.</li>" +
            "<li>Ak chcete údaje použiť aj na niečo navyše (napr. newsletter), na to už potrebujete samostatný súhlas.</li>" +
            "<li>Nezabudnite na informačnú povinnosť (čl. 13).</li></ul>",
          notes: [
            {
              if: { osobitne: 0 },
              level: "warn",
              html:
                "<strong>Osobitné kategórie:</strong> okrem právneho základu podľa čl. 6 musí spracúvanie spĺňať aj niektorú výnimku podľa čl. 9 ods. 2 GDPR (pri zmluve to často býva výslovný súhlas podľa písm. a). Prístup k týmto údajom obmedzte na nevyhnutný okruh osôb a overte postup so zodpovednou osobou."
            }
          ],
          refs: ["čl. 6 ods. 1 písm. b) GDPR", "čl. 9 ods. 2 GDPR"]
        },
        r_vyskum: {
          type: "result",
          level: "info",
          title: "Vo výskume spravidla verejný záujem + etický informovaný súhlas",
          body:
            "<p><strong>Právny základ podľa GDPR:</strong> výskum ako úloha verejnej vysokej školy sa obvykle opiera o úlohu vo verejnom záujme (čl. 6 ods. 1 písm. e). Súhlas podľa GDPR (písm. a) je možný, ale prináša komplikácie pri jeho odvolaní – voľbu konzultujte so zodpovednou osobou.</p>" +
            "<p><strong>Etický informovaný súhlas s účasťou</strong> však získajte vždy, keď sa výskumu zúčastňujú ľudia – je to požiadavka výskumnej etiky, nie len GDPR.</p>" +
            "<ul><li>Pripravte informačný list (kto, čo, prečo, ako dlho, práva účastníkov).</li>" +
            "<li>Pseudonymizujte čo najskôr a kľúč uchovávajte oddelene.</li>" +
            "<li>Popíšte nakladanie s údajmi v pláne správy dát.</li></ul>",
          notes: [
            {
              if: { osobitne: 0 },
              level: "warn",
              html:
                "<strong>Osobitné kategórie:</strong> okrem čl. 6 potrebujete aj výnimku podľa čl. 9 ods. 2 – buď výslovný súhlas (písm. a), alebo vedecký výskum s primeranými zárukami (písm. j v spojení s čl. 89). Pravdepodobne pôjde aj o povinnosť vykonať <a href='../dpia/'>DPIA</a>."
            },
            {
              if: { zranitelne: 0 },
              level: "warn",
              html:
                "<strong>Zraniteľné osoby:</strong> pri deťoch potrebujete súhlas zákonného zástupcu s účasťou a primerane aj súhlas samotného dieťaťa. Vyžiadajte si stanovisko etickej komisie a overte potrebu <a href='../dpia/'>DPIA</a>."
            }
          ],
          refs: ["čl. 6 ods. 1 písm. e) GDPR", "čl. 9 ods. 2 GDPR", "čl. 89 GDPR", "<a href='../../roly/vyskumnici/'>Odporúčania pre výskumníkov</a>"]
        },
        r_neslobodny: {
          type: "result",
          level: "stop",
          title: "Súhlas by tu nebol platný",
          body:
            "<p>Súhlas musí byť slobodný. Ak odmietnutie môže mať negatívne následky (alebo to tak môže pôsobiť), súhlas je neplatný. Máte dve možnosti:</p>" +
            "<ol><li><strong>Urobte aktivitu skutočne dobrovoľnou</strong> – ponúknite rovnocennú alternatívu bez spracúvania údajov a jasne uveďte, že odmietnutie nemá vplyv na hodnotenie.</li>" +
            "<li><strong>Nájdite iný právny základ</strong> – ak je aktivita nevyhnutnou súčasťou výučby, môže ísť o úlohu vo verejnom záujme (čl. 6 ods. 1 písm. e). Overte to so zodpovednou osobou.</li></ol>",
          notes: [
            {
              if: { osobitne: 0 },
              level: "stop",
              html:
                "<strong>Osobitné kategórie:</strong> bez platného výslovného súhlasu alebo inej výnimky podľa čl. 9 ods. 2 GDPR tieto údaje spracúvať nesmiete. Pred začatím sa poraďte so zodpovednou osobou."
            }
          ],
          refs: ["čl. 4 ods. 11 a čl. 7 ods. 4 GDPR", "čl. 9 GDPR", "Odôvodnenie 43 GDPR", "<a href='../../kontakty/'>Kontakt na zodpovednú osobu</a>"]
        },
        r_suhlas: {
          type: "result",
          level: "ok",
          title: "Súhlas je vhodný právny základ",
          body:
            "<p>Pri dobrovoľnej aktivite je súhlas (čl. 6 ods. 1 písm. a) správnou voľbou. Aby bol platný, musí byť:</p>" +
            "<ul><li><strong>slobodný</strong> – bez nátlaku a negatívnych následkov,</li>" +
            "<li><strong>konkrétny</strong> – samostatne pre každý účel (napr. zvlášť fotky a zvlášť newsletter),</li>" +
            "<li><strong>informovaný</strong> – kto, čo, prečo, ako dlho a ako ho odvolať,</li>" +
            "<li><strong>jednoznačný</strong> – aktívne zaškrtnutie, nie predvyplnené políčko,</li>" +
            "<li><strong>preukázateľný</strong> – uchovajte si záznam o udelení súhlasu.</li></ul>" +
            "<p>Odvolanie súhlasu musí byť rovnako jednoduché ako jeho udelenie.</p>",
          notes: [
            {
              if: { osobitne: 0 },
              level: "warn",
              html:
                "<strong>Osobitné kategórie:</strong> súhlas musí byť <em>výslovný</em> (čl. 9 ods. 2 písm. a GDPR) – napr. samostatné vyhlásenie alebo podpis, nie len zaškrtnutie spolu s inými podmienkami. Zvážte aj potrebu <a href='../dpia/'>DPIA</a>."
            },
            {
              if: { deti: 0 },
              level: "warn",
              html:
                "<strong>Deti mladšie ako 16 rokov:</strong> ak ide o online službu (službu informačnej spoločnosti) ponúkanú priamo deťom, súhlas musí udeliť alebo schváliť zákonný zástupca (čl. 8 GDPR, § 15 zákona č. 18/2018 Z. z.). Pri iných aktivitách (napr. fotografovanie na podujatí) sa posudzuje, či je dieťa schopné rozhodnutiu porozumieť – v praxi sa odporúča súhlas zákonného zástupcu; postup overte so zodpovednou osobou. Informácie formulujte tak, aby im rozumelo aj dieťa."
            }
          ],
          refs: ["čl. 6 ods. 1 písm. a) GDPR", "čl. 7 GDPR", "<a href='../../zaklady/pravne-zaklady/'>Právne základy</a>"]
        }
      }
    },

    /* ------------------------------------------------------------------ */
    dpia: {
      title: "Potrebujem DPIA?",
      start: "povinne",
      nodes: {
        povinne: {
          type: "checklist",
          text: "Platí pre vaše spracúvanie niektorá z týchto situácií?",
          help: "Ide o prípady, v ktorých je DPIA povinné priamo podľa čl. 35 ods. 3 GDPR.",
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
          text: "Ktoré z týchto kritérií vysokého rizika vaše spracúvanie spĺňa?",
          help: "Kritériá vychádzajú z usmernení EDPB k DPIA (WP248). Zaškrtnite všetky, ktoré platia.",
          items: [
            "Hodnotenie alebo bodovanie osôb vrátane profilovania a predikcie (napr. predikcia študijnej úspešnosti)",
            "Automatizované rozhodovanie s právnym alebo podobne významným účinkom",
            "Systematické monitorovanie (napr. sledovanie aktivity v e‑learningu, proctoring, kamerový záznam)",
            "Citlivé údaje alebo údaje veľmi osobnej povahy (zdravie, etnicita, presvedčenie, lokalizačné údaje…)",
            "Spracúvanie vo veľkom rozsahu (veľa osôb, veľa údajov, dlhé obdobie, veľké územie)",
            "Prepájanie alebo kombinovanie súborov údajov z rôznych zdrojov",
            "Údaje o zraniteľných osobách (deti, pacienti, osoby v závislom postavení – napr. študenti voči svojmu vyučujúcemu)",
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
            "<ol><li>Kontaktujte zodpovednú osobu UK – jej stanovisko je súčasťou posúdenia (čl. 35 ods. 2).</li>" +
            "<li>Opíšte spracúvanie, jeho účel, nevyhnutnosť a primeranosť.</li>" +
            "<li>Identifikujte riziká a navrhnite opatrenia (pseudonymizácia, šifrovanie, prístupové práva…).</li>" +
            "<li>Ak vysoké riziko pretrváva, je potrebná predchádzajúca konzultácia s úradom (čl. 36).</li></ol>",
          refs: ["čl. 35 a 36 GDPR", "<a href='../../kontakty/'>Kontakt na zodpovednú osobu</a>"]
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
                "<strong>Zoznam úradu ste neoverili.</strong> Tento výsledok platí len vtedy, ak vaše spracúvanie nie je v <a href='https://dataprotection.gov.sk/files/metod-urad/3/zoznam_spracovatelskych_operacii_ktore_podliehaju_posudeniu_vplyvu.pdf' target='_blank' rel='noopener'>zozname ÚOOÚ SR</a>. Pred záverom ho skontrolujte alebo sa poraďte so zodpovednou osobou – ak tam spracúvanie je, DPIA je povinné."
            }
          ],
          refs: ["čl. 35 ods. 1 GDPR", "Usmernenia EDPB WP248 rev.01", "<a href='../../kontakty/'>Kontakt na zodpovednú osobu</a>"]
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
                "<strong>Zoznam úradu ste neoverili.</strong> Tento výsledok platí len vtedy, ak vaše spracúvanie nie je v <a href='https://dataprotection.gov.sk/files/metod-urad/3/zoznam_spracovatelskych_operacii_ktore_podliehaju_posudeniu_vplyvu.pdf' target='_blank' rel='noopener'>zozname ÚOOÚ SR</a>. Pred záverom ho skontrolujte alebo sa poraďte so zodpovednou osobou – ak tam spracúvanie je, DPIA je povinné."
            }
          ],
          refs: ["čl. 35 GDPR", "čl. 5 ods. 2 GDPR (zodpovednosť)"]
        },
        r_nie: {
          type: "result",
          level: "ok",
          title: "DPIA pravdepodobne nie je potrebné",
          body:
            "<p>Vaše spracúvanie nevykazuje znaky vysokého rizika. Stále však platia všetky <a href='../../zaklady/zasady/'>zásady spracúvania</a> – minimalizácia, bezpečnosť a transparentnosť.</p>" +
            "<p>Ak sa spracúvanie zmení, posúdenie zopakujte.</p>",
          notes: [
            {
              if: { zoznam: 2 },
              level: "stop",
              html:
                "<strong>Zoznam úradu ste neoverili.</strong> Tento výsledok platí len vtedy, ak vaše spracúvanie nie je v <a href='https://dataprotection.gov.sk/files/metod-urad/3/zoznam_spracovatelskych_operacii_ktore_podliehaju_posudeniu_vplyvu.pdf' target='_blank' rel='noopener'>zozname ÚOOÚ SR</a>. Pred záverom ho skontrolujte alebo sa poraďte so zodpovednou osobou – ak tam spracúvanie je, DPIA je povinné."
            }
          ],
          refs: ["čl. 5 GDPR"]
        }
      }
    },

    /* ------------------------------------------------------------------ */
    prevadzkovatel: {
      title: "Kto je prevádzkovateľ pri študentskom výskume?",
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
          text: "Ide o bakalársku, diplomovú alebo rigoróznu prácu pod vedením školiteľa?",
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
          refs: ["Odôvodnenie 26 GDPR", "<a href='../../situacie/anonymizacia/'>Anonymizácia</a>"]
        },
        r_uk: {
          type: "result",
          level: "info",
          title: "Prevádzkovateľom je Univerzita Komenského",
          body:
            "<p>Výskum univerzity a jej projektov spracúva UK ako prevádzkovateľ, aj keď údaje fyzicky zbiera študent, doktorand alebo fakulta. UK to uvádza aj vo svojej tabuľke účelov spracúvania (vedecký výskum, dotazníky k dizertačným prácam).</p>" +
            "<ul><li>Riaďte sa pokynmi riešiteľa a pravidlami UK.</li>" +
            "<li>Výskum s osobnými údajmi treba vopred oznámiť zodpovednej osobe UK, ktorá posúdi aj potrebu <a href='../dpia/'>DPIA</a>.</li>" +
            "<li>Používajte nástroje a úložiská UK.</li></ul>",
          refs: ["čl. 4 bod 7 GDPR", "<a href='https://uniba.sk/ochrana-osobnych-udajov/'>Tabuľka účelov UK</a>", "<a href='../../situacie/dpia-a-etika/'>DPIA a etické posúdenie</a>"]
        },
        r_spolocni: {
          type: "result",
          level: "warn",
          title: "Pravdepodobne ide o spoločných prevádzkovateľov",
          body:
            "<p>Ak účel a spôsob spracúvania určujete spoločne s inou organizáciou, ste spoloční prevádzkovatelia (čl. 26 GDPR). Treba uzavrieť dohodu, ktorá určí, kto plní ktoré povinnosti. UK takéto dohody uzatvára aj pri výskumných projektoch.</p>" +
            "<ul><li>Dohodu neuzatvárajte sami, rieši ju univerzita.</li>" +
            "<li>Ak organizácia len poskytuje údaje alebo prístup a o výskume nerozhoduje, spoločným prevádzkovateľom nie je. Potrebujete však jej súhlas.</li></ul>",
          refs: ["čl. 26 GDPR", "<a href='../../situacie/vyskumne-data/'>Výskumné dáta</a>", "<a href='../../kontakty/'>Zodpovedná osoba UK</a>"]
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
          refs: ["čl. 4 bod 7 GDPR", "Usmernenia EDPB 07/2020", "<a href='../../situacie/zaverecna-praca/'>Záverečné práce</a>", "<a href='../../prilohy/informacia-pre-respondentov/'>Vzor informácie</a>"]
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
          refs: ["čl. 4 bod 7 GDPR", "<a href='../../kontakty/'>Kontakty</a>"]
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
    var a = this.answers();
    return (node.notes || []).filter(function (n) {
      return Object.keys(n.if).every(function (k) { return a[k] === n.if[k]; });
    });
  };

  Wizard.prototype.render = function (focus) {
    var self = this;
    var node = this.def.nodes[this.current];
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
      var step = el("p", { class: "gw-step" }, "Krok " + (this.history.length + 1));
      var h = el("h3", { class: "gw-question", tabindex: "-1" }, node.text);
      card.appendChild(step);
      card.appendChild(h);
      if (node.help) card.appendChild(el("p", { class: "gw-help" }, node.help));

      if (node.type === "question") {
        var opts = el("div", { class: "gw-options" });
        node.options.forEach(function (o, i) {
          var b = el("button", { type: "button", class: "md-button gw-option" }, o.label);
          b.addEventListener("click", function () { self.go(o.next, i, o.label); });
          opts.appendChild(b);
        });
        card.appendChild(opts);
      } else {
        var prev = this.restore && this.restore.id === this.current ? this.restore : null;
        var fs = el("fieldset", { class: "gw-checklist" });
        fs.appendChild(el("legend", { class: "gw-sr" }, "Kritériá"));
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
        var refs = el("p", { class: "gw-refs" }, "<strong>Súvisiace:</strong> " + node.refs.join(" · ") +
          " · <a href='" + GDPR + "' target='_blank' rel='noopener'>Plné znenie GDPR</a>");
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
