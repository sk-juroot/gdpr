/*
 * Generátor informácie pre účastníkov výskumu (čl. 13 GDPR)
 *
 * Sprievodca po krokoch: na každom kroku pár otázok, nepovinné časti sa
 * zobrazia až podľa odpovedí. Vedľa (na úzkych obrazovkách pod) formulárom
 * sa priebežne skladá hotový text.
 *
 * Na stránku sa vloží cez:
 *   <div class="gdpr-generator" data-generator="informacia"></div>
 *
 * Vyplnené údaje sa nikam neodosielajú ani neukladajú.
 */
(function () {
  "use strict";

  /* ---------------------------------------------------------------- */
  /* Číselníky                                                         */

  var UDAJE = [
    ["dotaznik", "odpovede v dotazníku"],
    ["vek", "vek v kategóriách"],
    ["pohlavie", "pohlavie"],
    ["studium", "študijný odbor alebo ročník"],
    ["praca", "pracovné zaradenie"],
    ["zvuk", "zvukový záznam rozhovoru"],
    ["video", "videozáznam"],
    ["foto", "fotografie"],
    ["email", "e‑mailová adresa (len na kontaktovanie)"]
  ];
  var CITLIVE = [
    ["zdravie", "zdravotný stav"],
    ["viera", "náboženské alebo filozofické presvedčenie"],
    ["politika", "politické názory"],
    ["sex", "sexuálny život alebo sexuálna orientácia"],
    ["etnicita", "rasový alebo etnický pôvod"]
  ];

  var STEPS = [
    { id: "vyskum", title: "O výskume" },
    { id: "udaje", title: "Aké údaje zbierate" },
    { id: "pristup", title: "Kto ich uvidí a dokedy" },
    { id: "hotovo", title: "Hotový text" }
  ];

  /* ---------------------------------------------------------------- */
  /* Pomocné funkcie                                                   */

  var uidCounter = 0;
  function uid(p) { uidCounter += 1; return "gg-" + p + "-" + uidCounter; }

  function el(tag, attrs, text) {
    var e = document.createElement(tag);
    if (attrs) for (var k in attrs) if (attrs[k] != null) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    return e;
  }

  function trim(x) { return (x || "").replace(/\s+/g, " ").trim(); }
  function noDot(x) { return trim(x).replace(/[.\s]+$/, ""); }

  function joinList(items) {
    if (items.length <= 1) return items.join("");
    return items.slice(0, -1).join(", ") + " a " + items[items.length - 1];
  }

  function formatDate(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "");
    if (!m) return "";
    return (+m[3]) + ". " + (+m[2]) + ". " + m[1];
  }

  function labelsOf(list, keys) {
    return list.filter(function (o) { return keys.indexOf(o[0]) !== -1; }).map(function (o) { return o[1]; });
  }

  /* ---------------------------------------------------------------- */
  /* Skladanie textu                                                   */

  function ph(text) { return { ph: text }; } // zástupný text, ktorý ešte treba doplniť

  function compose(s) {
    var out = [];
    var P = function (head, parts) { out.push({ head: head, parts: parts }); };

    var nazov = trim(s.nazov);
    var title = ["Informácia o spracúvaní osobných údajov vo výskume „", nazov || ph("názov výskumu"), "“"];

    // Kto
    var meno = noDot(s.meno), prac = noDot(s.pracovisko), mail = trim(s.email);
    var veduci = s.zaverecna === "ano" ? noDot(s.veduci) : "";
    var kto = ["Prevádzkovateľom je Univerzita Komenského v Bratislave, Šafárikovo nám. 6, 814 99 Bratislava. Výskum vedie ",
      meno || ph("vaše meno")];
    if (prac) kto.push(", " + prac);
    kto.push(" (", mail || ph("váš e‑mail"), ")");
    if (s.zaverecna === "ano") kto.push(" v rámci záverečnej práce pod vedením ", veduci || ph("meno vedúceho práce"));
    kto.push(".");
    P("Kto vaše údaje spracúva.", kto);

    P("Zodpovedná osoba.", ["S otázkami k ochrane osobných údajov sa môžete obrátiť na zodpovednú osobu UK: dpo@uniba.sk."]);

    var ciel = noDot(s.ciel);
    if (ciel) ciel = ciel.charAt(0).toLowerCase() + ciel.slice(1);
    P("Na čo údaje použijeme.", ["Účel výskumu: ", ciel || ph("čo chcete zistiť"),
      ". Výsledky budú zverejnené len v súhrnnej alebo anonymizovanej podobe, z ktorej nebude možné identifikovať vás."]);

    // Údaje
    var udaje = labelsOf(UDAJE, s.udaje || []);
    if (trim(s.udajeIne)) udaje.push(noDot(s.udajeIne));
    var cit = s.citliveAno === "ano" ? labelsOf(CITLIVE, s.citlive || []) : [];
    var ud = [];
    if (udaje.length) {
      var t = joinList(udaje);
      ud.push("Spracúvame " + t + ".");
    } else ud.push("Spracúvame ", ph("aké údaje zbierate"), ".");
    if (s.citliveAno === "ano") {
      ud.push(" Spracúvame aj citlivé údaje: ", cit.length ? joinList(cit) : ph("aké citlivé údaje"), ".");
    }
    P("Aké údaje spracúvame.", ud);

    // Právny základ
    var citAny = s.citliveAno === "ano";
    if (s.zaklad === "suhlas") {
      P("Na akom právnom základe.", ["Na základe vášho súhlasu (čl. 6 ods. 1 písm. a) GDPR" +
        (citAny ? " a čl. 9 ods. 2 písm. a) GDPR" : "") + "), ktorý môžete kedykoľvek odvolať e‑mailom na ",
        trim(s.odvolanie) || mail || ph("e‑mail na odvolanie"),
        ". Odvolanie nemá vplyv na spracúvanie pred ním."]);
    } else {
      P("Na akom právnom základe.", ["Spracúvanie je potrebné na splnenie úlohy vo verejnom záujme, ktorou je vedecký výskum univerzity (čl. 6 ods. 1 písm. e) GDPR)" +
        (citAny ? ", a citlivé údaje spracúvame na účely vedeckého výskumu (čl. 9 ods. 2 písm. j) GDPR)" : "") + "."]);
    }

    P("Účasť je dobrovoľná.", ["Ak sa nezúčastníte alebo účasť ukončíte, nebude to mať pre vás žiadne následky."]);

    // Prístup
    var kto2 = [];
    (s.pristup || []).forEach(function (k) {
      if (k === "ja") kto2.push(meno || "výskumník");
      if (k === "veduci" && s.zaverecna === "ano") kto2.push("vedúci práce");
      if (k === "tim") kto2.push("výskumný tím");
    });
    var pr = [];
    pr.push(kto2.length ? "K údajom bude mať prístup " + joinList(kto2) + "." : "");
    if (!kto2.length) pr.push("K údajom bude mať prístup ", ph("kto"), ".");
    pr.push(" Údaje sú uložené na úložisku Univerzity Komenského.");
    if (s.partnerAno === "ano") {
      pr.push(" Údaje budú prístupné aj partnerovi projektu ", trim(s.partner) || ph("názov partnera"), ".");
      if (s.mimoEu) {
        pr.push(" Údaje sa prenesú do krajiny ", trim(s.krajina) || ph("krajina"),
          " mimo Európskej únie na základe ", ph("doplňte so zodpovednou osobou UK"), ".");
      }
    }
    P("Kto k údajom bude mať prístup.", pr);

    // Doba
    var doba = [];
    var nahravky = (s.udaje || []).some(function (k) { return k === "zvuk" || k === "video"; });
    if (nahravky) {
      doba.push("Nahrávky uchováme do ", s.nahrDo === "rok" ? "skončenia výskumu" : "ich prepisu",
        ", najneskôr do ", formatDate(s.nahrDatum) || ph("dátum"), ". ");
    }
    var doKedy = { obhajoba: "obhajoby práce", projekt: "skončenia projektu", vyskum: "skončenia výskumu" }[s.dobaDo || "vyskum"];
    doba.push(nahravky ? "Ostatné údaje uchováme do " : "Údaje uchováme do ", doKedy,
      ", najneskôr do ", formatDate(s.dobaDatum) || ph("dátum"), ". Potom ich vymažeme alebo anonymizujeme.");
    P("Ako dlho údaje uchováme.", doba);

    P("Vaše práva.", ["Máte právo na prístup k údajom, ich opravu, vymazanie a obmedzenie spracúvania a právo namietať", s.zaklad === "suhlas" ? ", ako aj právo na prenosnosť údajov" : "", ", za podmienok GDPR a § 78 zákona č. 18/2018 Z. z., ktoré ich pri vedeckom výskume môžu obmedziť. Máte právo podať sťažnosť Úradu na ochranu osobných údajov SR (dataprotection.gov.sk). Viac na uniba.sk/ochrana-osobnych-udajov."]);
    P("Automatizované rozhodovanie.", ["Vaše údaje nebudú použité na automatizované rozhodovanie ani profilovanie."]);

    return { title: title, pars: out };
  }

  function partsToText(parts) {
    return parts.map(function (p) { return typeof p === "string" ? p : "[" + p.ph + "]"; }).join("");
  }
  function countMissing(doc) {
    var n = 0;
    var walk = function (parts) { parts.forEach(function (p) { if (typeof p !== "string") n++; }); };
    walk(doc.title);
    doc.pars.forEach(function (p) { walk(p.parts); });
    return n;
  }

  /* ---------------------------------------------------------------- */
  /* Formulárové prvky                                                 */

  function Generator(root) {
    this.root = root;
    this.step = 0;
    var today = new Date();
    var inYear = new Date(today.getFullYear() + 1, today.getMonth(), today.getDate());
    var iso = function (d) { return d.toISOString().slice(0, 10); };
    this.s = {
      zaverecna: "nie", udaje: ["dotaznik"], citliveAno: "nie", citlive: [],
      pristup: ["ja"], partnerAno: "nie", mimoEu: false,
      nahrDo: "prepis", nahrDatum: iso(new Date(today.getFullYear(), today.getMonth() + 3, today.getDate())),
      dobaDo: "vyskum", dobaDatum: iso(inYear), zaklad: "verejny"
    };
    // Študentom (zvolená rola v manuáli) predvyplniť záverečnú prácu;
    // odpoveď sa dá kedykoľvek zmeniť.
    var rola = window.GDPR_ROLA && window.GDPR_ROLA.get();
    if (rola === "studenti") {
      this.s.zaverecna = "ano";
      this.s.pristup = ["ja", "veduci"];
      this.s.dobaDo = "obhajoba";
    }
    this.build();
  }

  Generator.prototype.set = function (k, v) {
    this.s[k] = v;
    this.refresh();
  };

  // textové pole s viditeľnou nápovedou
  Generator.prototype.text = function (key, label, hint, opts) {
    opts = opts || {};
    var self = this, id = uid(key), hid = id + "-h", eid = id + "-e";
    var row = el("div", { class: "gg-field" });
    var lab = el("label", { for: id }, label);
    if (opts.optional) lab.appendChild(el("span", { class: "gg-opt" }, " nepovinné"));
    row.appendChild(lab);
    if (hint) row.appendChild(el("p", { class: "gg-hint", id: hid }, hint));
    var inp = el(opts.multiline ? "textarea" : "input", {
      id: id, type: opts.multiline ? null : (opts.type || "text"), rows: opts.multiline ? "2" : null,
      autocomplete: opts.autocomplete || "off", "aria-describedby": hint ? hid : null,
      "aria-required": opts.optional ? null : "true", inputmode: opts.inputmode || null
    });
    inp.value = this.s[key] || "";
    inp.addEventListener("input", function () { self.set(key, inp.value); if (inp.value) self.clearError(row); });
    row.appendChild(inp);
    row.appendChild(el("p", { class: "gg-error", id: eid, hidden: "" }));
    row._input = inp; row._key = key; row._required = !opts.optional; row._eid = eid; row._hid = hint ? hid : null;
    row._label = label;
    this.fields.push(row);
    return row;
  };

  // výber jednej možnosti (rádio) ako veľké „dlaždice“
  Generator.prototype.choice = function (key, legend, options, hint) {
    var self = this, name = uid(key);
    var fs = el("fieldset", { class: "gg-field gg-choice" });
    fs.appendChild(el("legend", null, legend));
    if (hint) fs.appendChild(el("p", { class: "gg-hint" }, hint));
    var wrap = el("div", { class: "gg-tiles" });
    options.forEach(function (o) {
      var id = uid(key);
      var lab = el("label", { class: "gg-tile", for: id });
      var r = el("input", { type: "radio", name: name, id: id, value: o[0] });
      if (self.s[key] === o[0]) r.checked = true;
      r.addEventListener("change", function () { if (r.checked) { self.set(key, o[0]); self.render(); } });
      lab.appendChild(r);
      var txt = el("span", { class: "gg-tile-text" });
      txt.appendChild(el("span", { class: "gg-tile-title" }, o[1]));
      if (o[2]) txt.appendChild(el("span", { class: "gg-tile-desc" }, o[2]));
      lab.appendChild(txt);
      wrap.appendChild(lab);
    });
    fs.appendChild(wrap);
    return fs;
  };

  // viac možností (zaškrtávacie políčka)
  Generator.prototype.checks = function (key, legend, options, hint, rerender) {
    var self = this;
    var fs = el("fieldset", { class: "gg-field gg-checks" });
    fs.appendChild(el("legend", null, legend));
    if (hint) fs.appendChild(el("p", { class: "gg-hint" }, hint));
    var wrap = el("div", { class: "gg-chips" });
    options.forEach(function (o) {
      var id = uid(key);
      var lab = el("label", { class: "gg-chip", for: id });
      var c = el("input", { type: "checkbox", id: id, value: o[0] });
      if ((self.s[key] || []).indexOf(o[0]) !== -1) c.checked = true;
      c.addEventListener("change", function () {
        var arr = (self.s[key] || []).filter(function (k) { return k !== o[0]; });
        if (c.checked) arr.push(o[0]);
        self.set(key, arr);
        if (rerender) self.render();
      });
      lab.appendChild(c);
      lab.appendChild(el("span", null, o[1]));
      wrap.appendChild(lab);
    });
    fs.appendChild(wrap);
    return fs;
  };

  Generator.prototype.select = function (key, label, options) {
    var self = this, id = uid(key);
    var row = el("div", { class: "gg-field" });
    row.appendChild(el("label", { for: id }, label));
    var sel = el("select", { id: id });
    options.forEach(function (o) {
      var opt = el("option", { value: o[0] }, o[1]);
      if (self.s[key] === o[0]) opt.selected = true;
      sel.appendChild(opt);
    });
    sel.addEventListener("change", function () { self.set(key, sel.value); });
    row.appendChild(sel);
    return row;
  };

  Generator.prototype.note = function (html) {
    var p = el("div", { class: "gw-note gw-info" });
    p.innerHTML = html;
    return p;
  };

  /* ---------------------------------------------------------------- */
  /* Kroky                                                             */

  Generator.prototype.stepBody = function (box) {
    var s = this.s;
    var id = STEPS[this.step].id;

    if (id === "vyskum") {
      box.appendChild(this.text("nazov", "Ako sa výskum volá?", "Stačí pracovný názov, napríklad Skúsenosti študentov s online výučbou."));
      box.appendChild(this.text("ciel", "Čo chcete zistiť?", "Jednou vetou, napríklad: zistiť, ako študenti hodnotia online výučbu.", { multiline: true }));
      box.appendChild(this.text("meno", "Vaše meno", null, { autocomplete: "name" }));
      box.appendChild(this.text("email", "Váš e‑mail", "Univerzitný, napríklad meno.priezvisko@uniba.sk. Naň sa vám môžu účastníci ozvať.", { type: "email", autocomplete: "email" }));
      box.appendChild(this.text("pracovisko", "Pracovisko", "Napríklad Katedra psychológie FiF UK.", { optional: true }));
      box.appendChild(this.choice("zaverecna", "Je to záverečná práca?", [
        ["nie", "Nie", "projekt, dizertácia alebo iný výskum"],
        ["ano", "Áno", "bakalárska, diplomová alebo rigorózna práca"]
      ]));
      if (s.zaverecna === "ano") box.appendChild(this.text("veduci", "Meno vedúceho práce", "S titulmi, ako ho uvádzate v práci."));
    }

    if (id === "udaje") {
      box.appendChild(this.checks("udaje", "Čo od ľudí zbierate?", UDAJE, "Zaškrtnite všetko, čo platí.", true));
      box.appendChild(this.text("udajeIne", "Ešte niečo iné?", "Napríklad: odpovede z denníka, kresby detí.", { optional: true }));
      box.appendChild(this.choice("citliveAno", "Pýtate sa na zdravie, vieru, politiku, sexualitu alebo etnický pôvod?", [
        ["nie", "Nie"],
        ["ano", "Áno"]
      ]));
      if (s.citliveAno === "ano") {
        box.appendChild(this.checks("citlive", "Na ktoré z nich?", CITLIVE));
        box.appendChild(this.note("Pri citlivých témach sa pred zberom poraďte s etickou komisiou fakulty a so zodpovednou osobou UK (dpo@uniba.sk). Pozri <a href='../../sprievodcovia/dpia/'>Je môj projekt rizikový?</a>"));
      }
    }

    if (id === "pristup") {
      var who = [["ja", "ja"], ["tim", "výskumný tím"]];
      if (s.zaverecna === "ano") who.splice(1, 0, ["veduci", "vedúci práce"]);
      box.appendChild(this.checks("pristup", "Kto bude mať k údajom prístup?", who));
      box.appendChild(this.choice("partnerAno", "Uvidí údaje aj iná organizácia (partner projektu)?", [
        ["nie", "Nie"],
        ["ano", "Áno"]
      ]));
      if (s.partnerAno === "ano") {
        box.appendChild(this.text("partner", "Názov partnera", "Napríklad Masarykova univerzita, Brno."));
        var self = this, cid = uid("mimoeu");
        var lab = el("label", { class: "gg-chip gg-single", for: cid });
        var c = el("input", { type: "checkbox", id: cid });
        c.checked = !!s.mimoEu;
        c.addEventListener("change", function () { self.set("mimoEu", c.checked); self.render(); });
        lab.appendChild(c);
        lab.appendChild(el("span", null, "Partner je mimo Európskej únie"));
        box.appendChild(lab);
        if (s.mimoEu) {
          box.appendChild(this.text("krajina", "V ktorej krajine?", null));
          box.appendChild(this.note("Pri prenose mimo EÚ treba uviesť, na akom základe sa údaje prenášajú. Doplňte ho so zodpovednou osobou UK (dpo@uniba.sk)."));
        }
      }
      var nahr = (s.udaje || []).some(function (k) { return k === "zvuk" || k === "video"; });
      if (nahr) {
        box.appendChild(this.select("nahrDo", "Nahrávky necháte do", [["prepis", "ich prepisu"], ["rok", "skončenia výskumu"]]));
        box.appendChild(this.text("nahrDatum", "Najneskôr do", null, { type: "date" }));
      }
      var dobaOpts = [["vyskum", "skončenia výskumu"], ["projekt", "skončenia projektu"]];
      if (s.zaverecna === "ano") dobaOpts.unshift(["obhajoba", "obhajoby práce"]);
      if (!dobaOpts.some(function (o) { return o[0] === s.dobaDo; })) s.dobaDo = dobaOpts[0][0];
      box.appendChild(this.select("dobaDo", nahr ? "Ostatné údaje necháte do" : "Údaje necháte do", dobaOpts));
      box.appendChild(this.text("dobaDatum", "Najneskôr do", "Potom ich vymažete alebo anonymizujete.", { type: "date" }));
      box.appendChild(this.choice("zaklad", "Na čom stojí vaše právo pracovať s údajmi?", [
        ["verejny", "Výskum univerzity", "pri výskume na UK takmer vždy; súhlas so spracúvaním netreba"],
        ["suhlas", "Súhlas účastníkov", "len ak ste sa tak rozhodli so zodpovednou osobou"]
      ], "Ak si nie ste istí, nechajte prvú možnosť alebo prejdite sprievodcu Musím od ľudí pýtať súhlas?"));
      if (s.zaklad === "suhlas") box.appendChild(this.text("odvolanie", "Kam môžu súhlas odvolať?", "E‑mail. Ak ho nevyplníte, použije sa váš.", { optional: true, type: "email" }));
    }

    if (id === "hotovo") {
      var missing = countMissing(compose(s));
      var msg = el("p", { class: "gg-done" });
      msg.textContent = missing
        ? "Text je takmer hotový. V náhľade sú zvýraznené miesta, ktoré ešte treba doplniť (" + missing + "). Vráťte sa na príslušný krok alebo ich doplňte po skopírovaní."
        : "Text je hotový. Skopírujte ho na úvodnú stranu dotazníka alebo vytlačte ako list pred rozhovorom a nechajte účastníkom kópiu.";
      box.appendChild(msg);
      box.appendChild(this.actions());
    }
  };

  Generator.prototype.actions = function () {
    var self = this;
    var nav = el("div", { class: "gg-actions" });
    var copy = el("button", { type: "button", class: "md-button md-button--primary" }, "Kopírovať text");
    copy.addEventListener("click", function () {
      var txt = self.plain();
      var done = function () { copy.textContent = "Skopírované ✓"; setTimeout(function () { copy.textContent = "Kopírovať text"; }, 2500); };
      if (navigator.clipboard) navigator.clipboard.writeText(txt).then(done, function () { window.prompt("Text:", txt); });
      else window.prompt("Text:", txt);
    });
    var dl = el("button", { type: "button", class: "md-button" }, "Stiahnuť ako .txt");
    dl.addEventListener("click", function () {
      var blob = new Blob([self.plain()], { type: "text/plain;charset=utf-8" });
      var a = el("a", { href: URL.createObjectURL(blob), download: "informacia-pre-ucastnikov.txt" });
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    });
    nav.appendChild(copy);
    nav.appendChild(dl);
    return nav;
  };

  /* ---------------------------------------------------------------- */
  /* Validácia                                                         */

  Generator.prototype.clearError = function (row) {
    var e = row.querySelector(".gg-error");
    e.hidden = true; e.textContent = "";
    row.classList.remove("gg-invalid");
    row._input.removeAttribute("aria-invalid");
    row._input.setAttribute("aria-describedby", row._hid || "");
    if (!row._hid) row._input.removeAttribute("aria-describedby");
  };

  Generator.prototype.validate = function () {
    var first = null, self = this;
    this.fields.forEach(function (row) {
      var v = trim(row._input.value);
      var msg = "";
      if (row._required && !v) msg = "Vyplňte, prosím: " + row._label.toLowerCase().replace(/\?$/, "") + ".";
      else if (v && row._input.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) msg = "Toto nevyzerá ako e‑mailová adresa.";
      if (msg) {
        var e = row.querySelector(".gg-error");
        e.textContent = msg; e.hidden = false;
        row.classList.add("gg-invalid");
        row._input.setAttribute("aria-invalid", "true");
        row._input.setAttribute("aria-describedby", (row._hid ? row._hid + " " : "") + row._eid);
        if (!first) first = row._input;
      } else self.clearError(row);
    });
    if (first) first.focus();
    return !first;
  };

  /* ---------------------------------------------------------------- */
  /* Vykreslenie                                                       */

  Generator.prototype.build = function () {
    var root = this.root;
    root.innerHTML = "";
    root.classList.add("gg");
    this.formCol = el("div", { class: "gg-form-col" });
    var prevCol = el("div", { class: "gg-preview-col", tabindex: "0", role: "region", "aria-label": "Náhľad textu" });
    var ph = el("p", { class: "gg-preview-label", id: uid("pl") }, "Náhľad textu");
    this.preview = el("div", { class: "gg-preview", "aria-live": "off" });
    prevCol.appendChild(ph);
    prevCol.appendChild(this.preview);
    root.appendChild(this.formCol);
    root.appendChild(prevCol);
    this.render(false);
  };

  Generator.prototype.render = function (focus) {
    var self = this;
    var col = this.formCol;
    var active = document.activeElement && col.contains(document.activeElement) ? document.activeElement.id : null;
    col.innerHTML = "";
    this.fields = [];

    // ukazovateľ krokov
    var ol = el("ol", { class: "gg-steps", "aria-label": "Kroky" });
    STEPS.forEach(function (st, i) {
      var li = el("li", { class: i === self.step ? "gg-current" : (i < self.step ? "gg-past" : "") });
      if (i === self.step) li.setAttribute("aria-current", "step");
      li.appendChild(el("span", { class: "gg-step-num", "aria-hidden": "true" }, i < self.step ? "✓" : String(i + 1)));
      li.appendChild(el("span", { class: "gg-step-name" }, st.title));
      ol.appendChild(li);
    });
    col.appendChild(ol);

    var card = el("div", { class: "gg-card" });
    card.appendChild(el("p", { class: "gw-step" }, "Krok " + (this.step + 1) + " z " + STEPS.length));
    var h = el("h3", { class: "gg-title", tabindex: "-1" }, STEPS[this.step].title);
    card.appendChild(h);
    var box = el("form", { class: "gg-body", novalidate: "" });
    box.addEventListener("submit", function (e) { e.preventDefault(); next(); });
    this.stepBody(box);
    // Enter v poli = Ďalej
    var hidden = el("button", { type: "submit", hidden: "", tabindex: "-1" });
    box.appendChild(hidden);
    card.appendChild(box);

    var nav = el("div", { class: "gg-nav" });
    if (this.step > 0) {
      var back = el("button", { type: "button", class: "md-button" }, "← Späť");
      back.addEventListener("click", function () { self.step--; self.render(true); });
      nav.appendChild(back);
    }
    function next() {
      if (!self.validate()) return;
      self.step++;
      self.render(true);
    }
    if (this.step < STEPS.length - 1) {
      var fw = el("button", { type: "button", class: "md-button md-button--primary" },
        this.step === STEPS.length - 2 ? "Zobraziť hotový text →" : "Ďalej →");
      fw.addEventListener("click", next);
      nav.appendChild(fw);
    } else {
      var again = el("button", { type: "button", class: "md-button" }, "Upraviť od začiatku");
      again.addEventListener("click", function () { self.step = 0; self.render(true); });
      nav.appendChild(again);
    }
    card.appendChild(nav);
    col.appendChild(card);

    this.refresh();
    if (focus) h.focus();
    else if (active) { var a = document.getElementById(active); if (a) a.focus(); }
  };

  Generator.prototype.refresh = function () {
    var doc = compose(this.s);
    var pv = this.preview;
    pv.innerHTML = "";
    var add = function (parent, parts) {
      parts.forEach(function (p) {
        if (typeof p === "string") parent.appendChild(document.createTextNode(p));
        else parent.appendChild(el("mark", { class: "gg-ph" }, "[" + p.ph + "]"));
      });
    };
    var t = el("p", { class: "gg-doc-title" });
    add(t, doc.title);
    pv.appendChild(t);
    doc.pars.forEach(function (par) {
      var p = el("p");
      p.appendChild(el("strong", null, par.head));
      p.appendChild(document.createTextNode(" "));
      add(p, par.parts);
      pv.appendChild(p);
    });
  };

  Generator.prototype.plain = function () {
    var doc = compose(this.s);
    return [partsToText(doc.title), ""].concat(doc.pars.map(function (p) {
      return p.head + " " + partsToText(p.parts) + "\n";
    })).join("\n");
  };

  function init() {
    document.querySelectorAll(".gdpr-generator").forEach(function (root) {
      if (root.dataset.ready) return;
      root.dataset.ready = "1";
      new Generator(root);
    });
  }

  if (window.document$ && typeof window.document$.subscribe === "function") {
    window.document$.subscribe(init);
  } else if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
