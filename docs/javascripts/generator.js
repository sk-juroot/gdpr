/*
 * Generátor informácie pre účastníkov výskumu (čl. 13 GDPR)
 *
 * Na stránku sa vloží cez:
 *   <div class="gdpr-generator" data-generator="informacia"></div>
 *
 * Vyplnené údaje sa nikam neodosielajú ani neukladajú, text sa skladá
 * len v prehliadači.
 */
(function () {
  "use strict";

  var FIELDS = [
    { id: "nazov", label: "Názov výskumu alebo práce", ph: "napr. Skúsenosti študentov s online výučbou" },
    { id: "ciel", label: "Načo údaje použijete (jedna veta)", ph: "napr. zistiť, ako študenti hodnotia online výučbu" },
    { id: "kto", label: "Kto výskum vedie (meno, pracovisko, e‑mail)", ph: "napr. Jana Nováková, Katedra X FiF UK, jana.novakova@uniba.sk" },
    { id: "veduci", label: "Vedúci práce (ak ide o záverečnú prácu)", ph: "nechajte prázdne, ak nejde o záverečnú prácu", optional: true },
    { id: "udaje", label: "Aké údaje zbierate", ph: "napr. vek v kategóriách, odpovede v dotazníku, zvukový záznam rozhovoru" },
    { id: "citlive", label: "Citlivé údaje (zdravie, viera, politika, sexualita, etnicita…)", ph: "nechajte prázdne, ak žiadne", optional: true },
    { id: "pristup", label: "Kto bude mať k údajom prístup", ph: "napr. výskumníčka a vedúci práce" },
    { id: "partner", label: "Partner projektu, prípadne prenos mimo EÚ", ph: "nechajte prázdne, ak nie je", optional: true },
    { id: "nahravky", label: "Dokedy necháte nahrávky", ph: "napr. do prepisu, najneskôr 30. 6. 2027", optional: true },
    { id: "doba", label: "Dokedy necháte ostatné údaje", ph: "napr. do obhajoby práce, najneskôr 31. 12. 2027" }
  ];

  function el(tag, attrs, text) {
    var e = document.createElement(tag);
    if (attrs) for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    return e;
  }

  function v(state, id, fallback) {
    var x = (state[id] || "").trim();
    return x || fallback;
  }

  // Vráti zoznam odsekov [nadpis, text]
  function compose(s) {
    var p = [];
    var kto = v(s, "kto", "[meno, pracovisko, e‑mail]");
    var ved = (s.veduci || "").trim();
    p.push(["Kto vaše údaje spracúva.",
      "Prevádzkovateľom je Univerzita Komenského v Bratislave, Šafárikovo nám. 6, 814 99 Bratislava. Výskum vedie " +
      kto + (ved ? ", pod vedením " + ved : "") + "."]);
    p.push(["Zodpovedná osoba.",
      "S otázkami k ochrane osobných údajov sa môžete obrátiť na zodpovednú osobu UK: dpo@uniba.sk."]);
    p.push(["Na čo údaje použijeme.",
      "Na " + v(s, "ciel", "[cieľ výskumu jednou vetou]").replace(/\.$/, "") +
      ". Výsledky budú zverejnené len v súhrnnej alebo anonymizovanej podobe, z ktorej nebude možné identifikovať vás."]);
    var cit = (s.citlive || "").trim();
    p.push(["Aké údaje spracúvame.",
      v(s, "udaje", "[aké údaje]").replace(/\.$/, "") + "." +
      (cit ? " Spracúvame aj citlivé údaje: " + cit.replace(/\.$/, "") + "." : "")]);
    var zaklad;
    if (s.zaklad === "suhlas") {
      zaklad = "Na základe vášho súhlasu (čl. 6 ods. 1 písm. a) GDPR" + (cit ? " a čl. 9 ods. 2 písm. a) GDPR" : "") +
        "), ktorý môžete kedykoľvek odvolať na " + v(s, "odvolanie", "[kontakt]") +
        ". Odvolanie nemá vplyv na spracúvanie pred ním.";
    } else {
      zaklad = "Spracúvanie je potrebné na splnenie úlohy vo verejnom záujme, ktorou je vedecký výskum univerzity (čl. 6 ods. 1 písm. e) GDPR)" +
        (cit ? ", a pri citlivých údajoch na účely vedeckého výskumu (čl. 9 ods. 2 písm. j) GDPR)" : "") + ".";
    }
    p.push(["Na akom právnom základe.", zaklad]);
    p.push(["Účasť je dobrovoľná.",
      "Ak sa nezúčastníte alebo účasť ukončíte, nebude to mať pre vás žiadne následky."]);
    var partner = (s.partner || "").trim();
    p.push(["Kto k údajom bude mať prístup.",
      v(s, "pristup", "[výskumník, vedúci práce, výskumný tím]").replace(/\.$/, "") +
      ". Údaje sú uložené na úložisku Univerzity Komenského." +
      (partner ? " " + partner.charAt(0).toUpperCase() + partner.slice(1).replace(/\.$/, "") + "." : "")]);
    var nahr = (s.nahravky || "").trim();
    p.push(["Ako dlho údaje uchováme.",
      (nahr ? "Nahrávky " + nahr.replace(/\.$/, "") + ". " : "") +
      "Ostatné údaje " + v(s, "doba", "[do kedy]").replace(/\.$/, "") +
      ". Potom ich vymažeme alebo anonymizujeme."]);
    p.push(["Vaše práva.",
      "Máte právo na prístup k údajom, ich opravu, vymazanie a obmedzenie spracúvania a právo namietať, za podmienok GDPR a § 78 zákona č. 18/2018 Z. z., ktoré ich pri vedeckom výskume môžu obmedziť. Máte právo podať sťažnosť Úradu na ochranu osobných údajov SR (dataprotection.gov.sk). Viac na uniba.sk/ochrana-osobnych-udajov."]);
    p.push(["Automatizované rozhodovanie.",
      "Vaše údaje nebudú použité na automatizované rozhodovanie ani profilovanie."]);
    return p;
  }

  function title(s) {
    return "Informácia o spracúvaní osobných údajov vo výskume „" + v(s, "nazov", "[názov výskumu]") + "“";
  }

  function Generator(root) {
    var self = this;
    this.state = { zaklad: "verejny" };
    root.innerHTML = "";

    var form = el("form", { class: "gg-form", novalidate: "" });
    form.addEventListener("submit", function (e) { e.preventDefault(); });
    var uid = Math.random().toString(36).slice(2, 7);

    FIELDS.forEach(function (f) {
      var id = "gg-" + f.id + "-" + uid;
      var row = el("div", { class: "gg-row" });
      row.appendChild(el("label", { for: id }, f.label + (f.optional ? " (nepovinné)" : "")));
      var inp = el("input", { type: "text", id: id, placeholder: f.ph, autocomplete: "off" });
      inp.addEventListener("input", function () { self.state[f.id] = inp.value; self.update(); });
      row.appendChild(inp);
      form.appendChild(row);
    });

    var fs = el("fieldset", { class: "gg-row" });
    fs.appendChild(el("legend", null, "Prečo s údajmi smiete pracovať (právny základ)"));
    [["verejny", "Výskum univerzity vo verejnom záujme (pri výskume UK spravidla)"],
     ["suhlas", "Súhlas účastníkov (len ak ste ho zvolili ako právny základ)"]].forEach(function (o, i) {
      var id = "gg-zaklad-" + o[0] + "-" + uid;
      var lab = el("label", { for: id, class: "gg-radio" });
      var r = el("input", { type: "radio", name: "gg-zaklad-" + uid, id: id, value: o[0] });
      if (i === 0) r.checked = true;
      r.addEventListener("change", function () {
        self.state.zaklad = r.value;
        odv.hidden = r.value !== "suhlas";
        self.update();
      });
      lab.appendChild(r);
      lab.appendChild(document.createTextNode(" " + o[1]));
      fs.appendChild(lab);
    });
    var odvId = "gg-odv-" + uid;
    var odv = el("div", { class: "gg-row" });
    odv.hidden = true;
    odv.appendChild(el("label", { for: odvId }, "Kde môžu súhlas odvolať (e‑mail)"));
    var odvIn = el("input", { type: "text", id: odvId, autocomplete: "off" });
    odvIn.addEventListener("input", function () { self.state.odvolanie = odvIn.value; self.update(); });
    odv.appendChild(odvIn);
    fs.appendChild(odv);
    form.appendChild(fs);

    root.appendChild(el("h3", null, "1. Vyplňte"));
    root.appendChild(form);
    root.appendChild(el("h3", null, "2. Skontrolujte text"));
    this.preview = el("div", { class: "gg-preview", "aria-live": "polite" });
    root.appendChild(this.preview);

    var nav = el("div", { class: "gw-nav" });
    var copy = el("button", { type: "button", class: "md-button md-button--primary gw-small" }, "Kopírovať text");
    copy.addEventListener("click", function () {
      var txt = self.text();
      var done = function () { copy.textContent = "Skopírované ✓"; setTimeout(function () { copy.textContent = "Kopírovať text"; }, 2500); };
      if (navigator.clipboard) navigator.clipboard.writeText(txt).then(done, function () { window.prompt("Text:", txt); });
      else window.prompt("Text:", txt);
    });
    var dl = el("button", { type: "button", class: "md-button gw-small" }, "Stiahnuť ako .txt");
    dl.addEventListener("click", function () {
      var blob = new Blob([self.text()], { type: "text/plain;charset=utf-8" });
      var a = el("a", { href: URL.createObjectURL(blob), download: "informacia-pre-ucastnikov.txt" });
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    });
    nav.appendChild(copy);
    nav.appendChild(dl);
    root.appendChild(nav);
    this.update();
  }

  Generator.prototype.update = function () {
    var s = this.state;
    var pv = this.preview;
    pv.innerHTML = "";
    pv.appendChild(el("p", { class: "gg-title" }, title(s)));
    compose(s).forEach(function (par) {
      var p = el("p");
      p.appendChild(el("strong", null, par[0]));
      p.appendChild(document.createTextNode(" " + par[1]));
      pv.appendChild(p);
    });
  };

  Generator.prototype.text = function () {
    var s = this.state;
    return [title(s), ""].concat(compose(s).map(function (p) { return p[0] + " " + p[1] + "\n"; })).join("\n");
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
