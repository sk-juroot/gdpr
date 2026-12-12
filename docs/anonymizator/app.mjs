/*
 * Anonymizačný nástroj – používateľské rozhranie
 *
 * Tri kroky: 1. výber dokumentu, 2. kontrola nálezov, 3. uloženie.
 * Dokument sa spracúva len v pamäti prehliadača.
 */
import { KATEGORIE, ZAKLADNE, hladaj, vsetkyVyskyty } from "./detekcia.mjs";
import * as F from "./formaty.mjs";
import * as M from "./model.mjs";
import { vykresliDocx } from "./docx-nahlad.mjs";

const KROKY = [
  { id: "vstup", title: "Dokument" },
  { id: "kontrola", title: "Kontrola nálezov" },
  { id: "hotovo", title: "Uloženie" }
];

/* ------------------------------------------------------------------ */
/* Pomocné                                                            */

let uidC = 0;
function uid(p) { uidC += 1; return "ga-" + p + "-" + uidC; }

function el(tag, attrs, ...deti) {
  const e = document.createElement(tag);
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === "on") for (const [ev, fn] of Object.entries(v)) e.addEventListener(ev, fn);
      else if (k === "class") e.className = v;
      else e.setAttribute(k, v === true ? "" : v);
    }
  }
  for (const d of deti.flat()) if (d != null && d !== false) e.append(d.nodeType ? d : String(d));
  return e;
}

function velkost(b) {
  if (b > 1e6) return (b / 1e6).toFixed(0) + " MB";
  return Math.max(1, Math.round(b / 1e3)) + " kB";
}

function trvanie(ms) {
  if (ms < 1000) return Math.max(1, Math.round(ms)) + " ms";
  if (ms < 60000) return (ms / 1000).toFixed(1).replace(".", ",") + " s";
  return Math.floor(ms / 60000) + " min " + Math.round((ms % 60000) / 1000) + " s";
}

function pocet(n, jeden, dva, pat) {
  return n + " " + (n === 1 ? jeden : n >= 2 && n <= 4 ? dva : pat);
}

/** Kľúč, podľa ktorého sa spájajú výskyty toho istého údaja (aj v inom páde). */
function kluc(n) {
  let t = n.text.replace(/\s+/g, " ").trim().toLowerCase();
  if (n.kat === "osoba" || n.kat === "miesto" || n.kat === "organizacia") {
    t = t.replace(/(,?\s?(phd|csc|drsc|artd|mba)\.?)+$/u, "")
      .replace(/\b(bc|mgr|ing|mudr|mvdr|mddr|phdr|rndr|judr|paeddr|thdr|pharmdr|dr|doc|prof)\.\s?/gu, "")
      .split(" ").map((w) => {
        if (w.length <= 4) return w;
        // ženské priezviská (Kováčová, Kováčovej) oddelene od mužských (Kováč, Kováča)
        if (/(ová|ovej|ovú|ovou)$/u.test(w)) return w.replace(/(ová|ovej|ovú|ovou)$/u, "ová");
        return w.replace(/(ského|skému|ským|skom|ou|om|ovi|ho|mu|a|e|u|y|i)$/u, "");
      }).join(" ");
  }
  if (n.kat === "telefon" || n.kat === "ucet" || n.kat === "rc") t = t.replace(/[\s /.-]/g, "");
  return n.kat + "|" + t;
}

/**
 * Samotné priezvisko („Novák“) priradí k celému menu („Ján Novák“),
 * ak je v dokumente len jeden človek s takým priezviskom.
 */
function zjednotKluce(nalezy) {
  const cele = new Map();
  for (const n of nalezy) {
    if (n.kat !== "osoba") continue;
    const slova = n.k.split("|")[1].split(" ");
    if (slova.length < 2) continue;
    const p = slova[slova.length - 1];
    if (!cele.has(p)) cele.set(p, new Set());
    cele.get(p).add(n.k);
  }
  for (const n of nalezy) {
    if (n.kat !== "osoba") continue;
    const slova = n.k.split("|")[1].split(" ");
    if (slova.length !== 1) continue;
    const m = cele.get(slova[0]);
    if (m && m.size === 1) n.k = Array.from(m)[0];
  }
  return nalezy;
}

function stiahnut(blob, meno) {
  const url = URL.createObjectURL(blob);
  const a = el("a", { href: url, download: meno });
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

function menoVysledku(nazov, pripona) {
  const z = nazov.replace(/\.[^.]+$/, "");
  return z + "-anonymizovane." + pripona;
}

/* ------------------------------------------------------------------ */
/* Aplikácia                                                          */

export function spusti(root, zaklad) {
  F.nastavZaklad(zaklad);
  M.nastavZaklad(zaklad);
  F.predNacitaj();
  root.textContent = "";

  const s = {
    krok: 0,
    subor: null,
    vlozenyText: "",
    dok: null,
    nalezy: [],
    kategorie: Object.fromEntries(Object.entries(KATEGORIE).map(([k, v]) => [k, v.zap])),
    rezim: "cierne",
    bezObrazkov: false,
    potvrdene: false,
    kreslenie: false,
    modelInfo: undefined,
    modelPouzity: false,
    zaznam: []
  };

  // Záznam o tom, čo nástroj urobil (zobrazuje sa v rozbaľovacom paneli)
  const zaznamy = new Set();
  function zapis(text, druh = "ok") {
    const z = { text, druh, cas: new Date() };
    s.zaznam.push(z);
    for (const ol of zaznamy) {
      if (!ol.isConnected) { zaznamy.delete(ol); continue; }
      ol.append(polozkaZaznamu(z));
      const sum = ol.parentNode.querySelector("summary .ga-pocet");
      if (sum) sum.textContent = "(" + s.zaznam.length + ")";
    }
  }
  function polozkaZaznamu(z) {
    const hh = String(z.cas.getHours()).padStart(2, "0") + ":" + String(z.cas.getMinutes()).padStart(2, "0") + ":" + String(z.cas.getSeconds()).padStart(2, "0");
    return el("li", { class: "ga-zaznam-" + z.druh }, el("span", { class: "ga-zaznam-ikona", "aria-hidden": "true" }, z.druh === "chyba" ? "!" : z.druh === "pozor" ? "!" : "✓"),
      el("span", { class: "ga-sr" }, z.druh === "chyba" ? "Chyba: " : z.druh === "pozor" ? "Pozor: " : ""),
      el("span", null, z.text), el("time", { class: "ga-zaznam-cas" }, hh));
  }
  function panelZaznamu(otvoreny) {
    const ol = el("ol", { class: "ga-zaznam-zoznam" }, s.zaznam.map(polozkaZaznamu));
    zaznamy.add(ol);
    return el("details", { class: "ga-zaznam", open: otvoreny ? true : null },
      el("summary", null, "Čo nástroj urobil ", el("span", { class: "ga-pocet" }, "(" + s.zaznam.length + ")")), ol);
  }

  const stepsOl = el("ol", { class: "gg-steps", "aria-label": "Postup" });
  const card = el("div", { class: "gg-card ga-card" });
  const live = el("div", { class: "ga-sr", role: "status", "aria-live": "polite" });
  // Prepínač: editor v stránke alebo roztiahnutý na celé okno
  const SVG = "http://www.w3.org/2000/svg";
  function ikona(d) {
    const svg = document.createElementNS(SVG, "svg");
    svg.setAttribute("viewBox", "0 0 24 24"); svg.setAttribute("aria-hidden", "true"); svg.setAttribute("class", "ga-ikona");
    const path = document.createElementNS(SVG, "path");
    path.setAttribute("d", d);
    svg.append(path);
    return svg;
  }
  const IKONA_ZVACSI = "M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5";
  const IKONA_ZMENSI = "M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5";
  const maxTlacidlo = el("button", { type: "button", class: "ga-max-tlacidlo", "aria-pressed": "false" });
  const nazovSuboru = el("span", { class: "ga-lista-subor" });
  const lista = el("div", { class: "ga-lista" },
    el("div", { class: "ga-lista-titul" },
      el("span", { class: "ga-lista-nazov" }, "Začiernenie údajov"), nazovSuboru,
      el("span", { class: "ga-lista-pozn" }, "Toto nie sú oficiálne stránky Univerzity Komenského.")),
    maxTlacidlo);
  let rozlozenie = null; // krok si môže presunúť časti podľa režimu
  function popisTlacidla(zap) {
    maxTlacidlo.textContent = "";
    maxTlacidlo.append(ikona(zap ? IKONA_ZMENSI : IKONA_ZVACSI), el("span", null, zap ? "Zmenšiť do stránky" : "Celé okno"));
    maxTlacidlo.title = zap ? "Vrátiť editor do stránky (Esc)" : "Roztiahnuť editor na celú plochu okna";
    maxTlacidlo.setAttribute("aria-label", zap ? "Zmenšiť editor späť do stránky" : "Zväčšiť editor na celé okno");
  }
  function nastavMax(zap) {
    root.classList.toggle("ga-max", zap);
    maxTlacidlo.setAttribute("aria-pressed", String(zap));
    popisTlacidla(zap);
    // v zväčšenom režime sú kroky v hornej lište
    if (zap) lista.insertBefore(stepsOl, maxTlacidlo); else root.insertBefore(stepsOl, card);
    if (zap) root.setAttribute("role", "region"); else root.removeAttribute("role");
    root.setAttribute("aria-label", "Nástroj na začiernenie údajov");
    if (rozlozenie) rozlozenie(zap);
    window.dispatchEvent(new Event("resize"));
    if (!zap) root.scrollIntoView({ block: "start" });
    oznam(zap ? "Editor je zväčšený na celé okno. Klávesom Esc ho vrátite späť." : "Editor je späť v stránke.");
  }
  maxTlacidlo.addEventListener("click", () => nastavMax(!root.classList.contains("ga-max")));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && root.classList.contains("ga-max") && root.isConnected && !e.defaultPrevented) {
      nastavMax(false);
      maxTlacidlo.focus();
    }
  });
  root.append(lista, stepsOl, card, live);

  function oznam(t) { live.textContent = ""; setTimeout(() => { live.textContent = t; }, 50); }
  popisTlacidla(false);

  function vykresliKroky() {
    stepsOl.textContent = "";
    KROKY.forEach((k, i) => {
      const li = el("li", { class: i === s.krok ? "gg-current" : i < s.krok ? "gg-past" : null, "aria-current": i === s.krok ? "step" : null },
        el("span", { class: "gg-step-num", "aria-hidden": "true" }, i < s.krok ? "✓" : String(i + 1)),
        el("span", null, k.title));
      stepsOl.appendChild(li);
    });
  }

  function chod(k, fokus = true) {
    s.krok = k;
    rozlozenie = null;
    nazovSuboru.textContent = s.subor ? s.subor.name : s.vlozenyText ? "vložený text" : "";
    vykresliKroky();
    card.textContent = "";
    [vstup, kontrola, hotovo][k]();
    if (fokus) {
      const h = card.querySelector(".gg-title");
      if (h) h.focus();
      root.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  /* ---------------- Krok 1: dokument ---------------- */

  function vstup() {
    const h = el("h2", { class: "gg-title", tabindex: "-1" }, "Vyberte dokument");
    const chyba = el("p", { class: "gg-error", role: "alert", hidden: true });

    const inputId = uid("subor");
    const input = el("input", { type: "file", id: inputId, class: "ga-file", accept: ".docx,.pdf,.txt,.md,.csv,.tsv,text/plain,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" });
    const vybrane = el("p", { class: "ga-vybrane", "aria-live": "polite" }, s.subor ? "Vybraný súbor: " + s.subor.name : "");
    const zona = el("div", { class: "ga-zona" },
      el("p", { class: "ga-zona-title" }, "Presuňte sem súbor alebo ", el("label", { for: inputId, class: "ga-zona-label" }, "ho vyberte z počítača")),
      el("p", { class: "gg-hint" }, "Word (.docx), PDF a text (.txt, .md, .csv). Starší formát .doc najprv uložte vo Worde ako .docx."),
      input, vybrane);
    const nastavSubor = (f) => {
      if (!f) return;
      s.subor = f;
      s.vlozenyText = "";
      textarea.value = "";
      vybrane.textContent = "Vybraný súbor: " + f.name + " (" + velkost(f.size) + ")";
      chyba.hidden = true;
    };
    input.addEventListener("change", () => nastavSubor(input.files[0]));
    zona.addEventListener("dragover", (e) => { e.preventDefault(); zona.classList.add("ga-zona-nad"); });
    zona.addEventListener("dragleave", () => zona.classList.remove("ga-zona-nad"));
    zona.addEventListener("drop", (e) => {
      e.preventDefault();
      zona.classList.remove("ga-zona-nad");
      nastavSubor(e.dataTransfer.files[0]);
    });

    const taId = uid("text");
    const textarea = el("textarea", { id: taId, rows: "6" });
    textarea.value = s.vlozenyText;
    textarea.addEventListener("input", () => { s.vlozenyText = textarea.value; if (textarea.value) { s.subor = null; vybrane.textContent = ""; } });
    const vlozit = el("details", { class: "ga-vlozit", open: s.vlozenyText ? true : null },
      el("summary", null, "Alebo vložte text priamo"),
      el("div", { class: "gg-field" }, el("label", { for: taId }, "Text na anonymizáciu"), textarea));

    // čo hľadať
    const chips = el("div", { class: "gg-chips" });
    for (const k of ZAKLADNE) {
      const id = uid("kat");
      const cb = el("input", { type: "checkbox", id, checked: s.kategorie[k] });
      cb.addEventListener("change", () => { s.kategorie[k] = cb.checked; });
      chips.append(el("label", { class: "gg-chip", for: id }, cb, el("span", null, KATEGORIE[k].nazov)));
    }
    const coHladat = el("fieldset", { class: "gg-field" }, el("legend", null, "Čo hľadať"),
      el("p", { class: "gg-hint" }, "Ostatné dátumy sú vypnuté, lebo bývajú v texte často. Zapnite ich, ak podľa dátumu možno spoznať človeka (napr. dátum nástupu, hospitalizácie)."),
      chips);

    // čím nahradiť
    const tiles = el("div", { class: "gg-tiles" });
    const nameR = uid("rezim");
    for (const [v, t, d] of [
      ["cierne", "Začierniť", "Údaj sa nahradí znakmi █████ rovnakej dĺžky pre všetky údaje."],
      ["znacky", "Nahradiť označením", "Napr. [OSOBA 1], [E-MAIL 2]. Ten istý človek dostane všade to isté číslo, takže text ostane zrozumiteľný (vhodné pre prepisy rozhovorov)."]]) {
      const id = uid("r");
      const r = el("input", { type: "radio", name: nameR, id, value: v, checked: s.rezim === v });
      r.addEventListener("change", () => { s.rezim = v; });
      tiles.append(el("label", { class: "gg-tile", for: id }, r, el("span", { class: "gg-tile-text" }, el("span", { class: "gg-tile-title" }, t), el("span", { class: "gg-tile-desc" }, d))));
    }
    const cim = el("fieldset", { class: "gg-field" }, el("legend", null, "Čím nahradiť"),
      el("p", { class: "gg-hint" }, "V PDF sa údaje vždy začiernia čiernym obdĺžnikom."), tiles);

    const tlac = el("button", { type: "button", class: "md-button md-button--primary" }, "Vyhľadať osobné údaje");
    tlac.addEventListener("click", async () => {
      chyba.hidden = true;
      if (!s.subor && !s.vlozenyText.trim()) {
        chyba.textContent = "Vyberte súbor alebo vložte text.";
        chyba.hidden = false;
        return;
      }
      tlac.disabled = true;
      tlac.textContent = "Čítam dokument…";
      try {
        await nacitajDokument();
        chod(1);
      } catch (e) {
        chyba.textContent = e.message || "Dokument sa nepodarilo prečítať.";
        chyba.hidden = false;
        tlac.disabled = false;
        tlac.textContent = "Vyhľadať osobné údaje";
      }
    });

    card.append(h,
      el("p", { class: "ga-sukromie" }, el("strong", null, "Dokument zostáva vo vašom počítači."),
        " Spracuje sa len v tomto prehliadači, nikam sa neodosiela a po zatvorení stránky z pamäte zmizne. Pôvodný súbor sa nezmení."),
      el("div", { class: "gg-body" }, zona, vlozit, coHladat, cim, chyba),
      el("div", { class: "gg-actions" }, tlac));
  }

  async function nacitajDokument() {
    let dok;
    s.zaznam = [];
    const t0 = performance.now();
    if (s.subor) {
      const n = s.subor.name.toLowerCase();
      if (/\.docx$/.test(n)) dok = await F.nacitajDocx(s.subor);
      else if (/\.pdf$/.test(n)) dok = await F.nacitajPdf(s.subor);
      else if (/\.(txt|md|csv|tsv|text)$/.test(n) || /^text\//.test(s.subor.type)) dok = await F.nacitajText(s.subor);
      else if (/\.doc$/.test(n)) throw new Error("Starší formát .doc nástroj nevie spracovať. Otvorte ho vo Worde a uložte ako .docx.");
      else throw new Error("Tento typ súboru nástroj nepozná. Použite .docx, .pdf alebo textový súbor.");
    } else {
      dok = { typ: "text", nazov: "vlozeny-text.txt", text: s.vlozenyText.replace(/\r\n?/g, "\n"), skryte: [], varovania: [] };
    }
    s.dok = dok;
    s.potvrdene = false;
    s.modelPouzity = false;
    const druh = { docx: "Word", pdf: "PDF", text: "text" }[dok.typ];
    zapis(`Prečítaný ${s.subor ? "súbor „" + s.subor.name + "“ (" + druh + ", " + velkost(s.subor.size) + ")" : "vložený text"} za ${trvanie(performance.now() - t0)}: ${dok.text.replace(/\s+/g, " ").trim().length.toLocaleString("sk")} znakov textu${dok.typ === "pdf" ? ", " + pocet(dok.strany.length, "strana", "strany", "strán") : ""}. Súbor sa spracúva len v pamäti tohto prehliadača.`);
    if (dok.skryte.length) zapis(`Nájdené skryté údaje (${dok.skryte.length}), pri uložení sa odstránia: ${dok.skryte.join("; ")}.`);
    for (const v of dok.varovania) zapis(v, "pozor");
    const t1 = performance.now();
    const najdene = hladaj(dok.text).filter((n) => s.kategorie[n.kat]);
    s.nalezy = zjednotKluce(najdene.map((n) => Object.assign(n, { zap: true, k: kluc(n) })));
    const podla = {};
    for (const n of s.nalezy) podla[n.kat] = (podla[n.kat] || 0) + 1;
    zapis(`Vzory a slovník mien: ${pocet(s.nalezy.length, "nález", "nálezy", "nálezov")} za ${trvanie(performance.now() - t1)}` +
      (s.nalezy.length ? " (" + Object.entries(podla).map(([k, v]) => KATEGORIE[k].nazov.charAt(0).toLowerCase() + KATEGORIE[k].nazov.slice(1) + " " + v).join(", ") + ")." : "."));
  }

  /* ---------------- Krok 2: kontrola ---------------- */

  let nahlad = null; // { obnov(), zvyrazni(k) }

  function skupiny() {
    const map = new Map();
    for (const n of s.nalezy) {
      if (!map.has(n.k)) map.set(n.k, { k: n.k, kat: n.kat, text: n.text, pocet: 0, zapPocet: 0, zap: false, prvy: n });
      const g = map.get(n.k);
      g.pocet++;
      if (n.zap) g.zapPocet++;
      g.zap = g.zapPocet > 0;
    }
    return Array.from(map.values());
  }

  function nastavSkupinu(k, zap) {
    for (const n of s.nalezy) if (n.k === k) n.zap = zap;
  }

  function pridajNalezy(nove, opatrne) {
    // opatrne: nové nálezy (z modelu) neprepíšu existujúce, len doplnia
    for (const n of nove) {
      const kolizie = s.nalezy.filter((x) => x.start < n.end && n.start < x.end);
      if (opatrne) {
        if (kolizie.some((x) => x.zdroj !== "slovník" || x.start < n.start || x.end > n.end)) continue;
      }
      let start = n.start;
      let end = n.end;
      for (const x of kolizie) { start = Math.min(start, x.start); end = Math.max(end, x.end); }
      s.nalezy = s.nalezy.filter((x) => !kolizie.includes(x));
      const nn = Object.assign({}, n, { start, end, text: s.dok.text.slice(start, end), zap: true });
      nn.k = kluc(nn);
      s.nalezy.push(nn);
    }
    s.nalezy.sort((a, b) => a.start - b.start);
    zjednotKluce(s.nalezy);
  }

  function kontrola() {
    const dok = s.dok;
    const h = el("h2", { class: "gg-title", tabindex: "-1" }, "Skontrolujte, čo sa začierni");
    const zhrnutie = el("p", { class: "ga-zhrnutie" });

    const obnovZhrnutie = () => {
      const zap = s.nalezy.filter((n) => n.zap).length;
      const sk = skupiny().filter((g) => g.zap).length;
      const obd = dok.typ === "pdf" ? dok.strany.reduce((a, x) => a + x.obdlzniky.length, 0) : 0;
      zhrnutie.textContent = (zap
        ? `Začierni sa ${pocet(zap, "výskyt", "výskyty", "výskytov")} (${pocet(sk, "rôzny údaj", "rôzne údaje", "rôznych údajov")})`
        : "Zatiaľ sa nič nezačierni") + (obd ? ` a ${pocet(obd, "ručne nakreslený obdĺžnik", "ručne nakreslené obdĺžniky", "ručne nakreslených obdĺžnikov")}.` : ".") +
        " Prejdite celý dokument v náhľade: nástroj nemusí nájsť všetko a môže označiť aj niečo, čo osobný údaj nie je.";
    };

    // skryté údaje
    const skryte = dok.skryte.length ? el("div", { class: "ga-box" },
      el("p", { class: "ga-box-title" }, "Pri uložení sa odstránia aj skryté údaje"),
      el("ul", null, dok.skryte.map((t) => el("li", null, t)))) : null;
    const varovania = dok.varovania.map((t) => el("div", { class: "ga-box ga-box-pozor" }, el("p", null, t)));

    // model
    const modelBox = el("div", { class: "ga-model", hidden: true });
    vykresliModel(modelBox, () => { obnovZoznam(); nahlad.obnov(); obnovZhrnutie(); });

    // pridanie výrazu
    const vyrazId = uid("vyraz");
    const vyraz = el("input", { type: "text", id: vyrazId, autocomplete: "off" });
    const pridaj = el("button", { type: "button", class: "md-button" }, "Pridať");
    const pridajVyraz = (t) => {
      const v = vsetkyVyskyty(dok.text, t, "rucne");
      if (!v.length) { oznam("Výraz „" + t + "“ sa v dokumente nenašiel."); return; }
      pridajNalezy(v, false);
      zapis(`Ručne začiernené všade: „${t.trim()}“ (${pocet(v.length, "výskyt", "výskyty", "výskytov")}).`);
      oznam("Pridané: " + pocet(v.length, "výskyt", "výskyty", "výskytov") + " výrazu „" + t.trim() + "“.");
      obnovZoznam(); nahlad.obnov(); obnovZhrnutie();
    };
    pridaj.addEventListener("click", () => { if (vyraz.value.trim()) { pridajVyraz(vyraz.value); vyraz.value = ""; } });
    vyraz.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); pridaj.click(); } });
    const pridanie = el("div", { class: "gg-field" },
      el("label", { for: vyrazId }, "Začierniť aj ďalší výraz"),
      el("p", { class: "gg-hint" }, "Napíšte meno, prezývku, názov obce či firmy. Začierni sa všade v dokumente."),
      el("div", { class: "ga-riadok" }, vyraz, pridaj));

    const nahladWrap = el("div", { class: "ga-nahlad-wrap" });

    // označený text v náhľade: začierniť len tento výskyt alebo všade
    const lenTu = el("button", { type: "button", class: "md-button", disabled: true }, "Začierniť len tu");
    const vsade = el("button", { type: "button", class: "md-button", disabled: true }, "Začierniť všade");
    let vyber = null; // { start, end, text }
    const pozicia = (uzol, off) => {
      const e = uzol.nodeType === 3 ? uzol.parentElement : uzol;
      const nos = e && e.closest ? e.closest("[data-o]") : null;
      if (!nos) return null;
      const zac = +nos.dataset.o;
      if (uzol.nodeType === 3) return zac + off;
      return off === 0 ? zac : zac + nos.textContent.length;
    };
    const sledujVyber = () => {
      vyber = null;
      const sel = window.getSelection();
      if (sel && sel.rangeCount && !sel.isCollapsed && nahladWrap.contains(sel.anchorNode) && nahladWrap.contains(sel.focusNode)) {
        const r = sel.getRangeAt(0);
        let a = pozicia(r.startContainer, r.startOffset);
        let b = pozicia(r.endContainer, r.endOffset);
        if (a != null && b != null) {
          if (a > b) [a, b] = [b, a];
          while (a < b && /\s/.test(dok.text[a])) a++;
          while (b > a && /\s/.test(dok.text[b - 1])) b--;
          if (b - a >= 1) vyber = { start: a, end: b, text: dok.text.slice(a, b) };
        }
      }
      lenTu.disabled = vsade.disabled = !vyber;
    };
    document.addEventListener("selectionchange", sledujVyber);

    // plávajúca lišta pri označenom texte (aj namiesto kontextového menu)
    const plLenTu = el("button", { type: "button", class: "ga-pl-tlacidlo" }, "Začierniť len tu");
    const plVsade = el("button", { type: "button", class: "ga-pl-tlacidlo" }, "Začierniť všade");
    const plZavri = el("button", { type: "button", class: "ga-pl-tlacidlo ga-pl-zavri", "aria-label": "Zavrieť" }, "×");
    const plavajuca = el("div", { class: "ga-plavajuca", role: "toolbar", "aria-label": "Označený text", hidden: true }, plLenTu, plVsade, plZavri);
    const skryListu = () => { plavajuca.hidden = true; };
    function ukazListu(x, y) {
      if (!vyber) { skryListu(); return; }
      const pocet = vsetkyVyskyty(dok.text, vyber.text, "rucne").length;
      plVsade.textContent = pocet > 1 ? `Začierniť všade (${pocet}×)` : "Začierniť všade";
      plavajuca.hidden = false;
      if (x == null) {
        const sel = window.getSelection();
        const rr = sel.rangeCount ? [...sel.getRangeAt(0).getClientRects()].filter((r) => r.width || r.height) : [];
        const r = rr.length ? rr[rr.length - 1] : sel.getRangeAt(0).getBoundingClientRect();
        x = r.right; y = r.bottom;
      }
      const w = plavajuca.offsetWidth, h = plavajuca.offsetHeight;
      let left = Math.min(Math.max(8, x - w / 2), window.innerWidth - w - 8);
      let top = y + 8;
      if (top + h > window.innerHeight - 8) top = Math.max(8, y - h - 28);
      plavajuca.style.left = left + "px";
      plavajuca.style.top = top + "px";
    }
    nahladWrap.addEventListener("mouseup", () => setTimeout(() => (vyber ? ukazListu() : skryListu()), 0));
    nahladWrap.addEventListener("keyup", (e) => { if (e.shiftKey || e.key === "Shift") setTimeout(() => (vyber ? ukazListu() : skryListu()), 0); });
    nahladWrap.addEventListener("contextmenu", (e) => {
      if (!vyber) return; // bez označenia ostáva bežné menu prehliadača
      e.preventDefault();
      ukazListu(e.clientX, e.clientY - 8);
      plLenTu.focus();
    });
    document.addEventListener("selectionchange", () => { if (!vyber && !plavajuca.contains(document.activeElement)) skryListu(); });
    nahladWrap.addEventListener("scroll", skryListu, true);
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && plavajuca.isConnected && !plavajuca.hidden) { e.preventDefault(); e.stopPropagation(); skryListu(); }
    }, true);
    plZavri.addEventListener("click", () => { window.getSelection().removeAllRanges(); skryListu(); });

    for (const t of [lenTu, vsade, plLenTu, plVsade, plZavri]) t.addEventListener("mousedown", (e) => e.preventDefault());
    const poVybere = () => { window.getSelection().removeAllRanges(); vyber = null; lenTu.disabled = vsade.disabled = true; skryListu(); };
    const zacierniLenTu = () => {
      if (!vyber) return;
      pridajNalezy([{ start: vyber.start, end: vyber.end, text: vyber.text, kat: "rucne", zdroj: "ručne" }], false);
      oznam("Začiernené: „" + vyber.text + "“ (len tento výskyt).");
      zapis(`Ručne začiernené len na jednom mieste: „${vyber.text.length > 60 ? vyber.text.slice(0, 60) + "…" : vyber.text}“.`);
      poVybere();
      obnovZoznam(); nahlad.obnov(); obnovZhrnutie();
    };
    const zacierniVsade = () => { if (vyber) { pridajVyraz(vyber.text); poVybere(); } };
    lenTu.addEventListener("click", zacierniLenTu);
    vsade.addEventListener("click", zacierniVsade);
    plLenTu.addEventListener("click", zacierniLenTu);
    plVsade.addEventListener("click", zacierniVsade);

    const nastroje = el("div", { class: "ga-nastroje" }, pridanie);
    if (dok.typ !== "pdf" || dok.text.trim()) {
      nastroje.append(el("div", { class: "gg-field" },
        el("p", { class: "ga-box-title" }, "Začierniť označený text"),
        el("p", { class: "gg-hint" }, "Označte v náhľade myšou slovo alebo celú pasáž, ktorú nástroj prehliadol. Pri označení sa zobrazí lišta, kde zvolíte, či sa má začierniť len tam, alebo všade, kde sa v dokumente opakuje. Tie isté tlačidlá sú aj tu."),
        el("div", { class: "ga-riadok" }, lenTu, vsade)));
    }

    // kreslenie v PDF
    if (dok.typ === "pdf") {
      const kresli = el("button", { type: "button", class: "md-button", "aria-pressed": String(s.kreslenie) }, "Kresliť obdĺžniky");
      kresli.addEventListener("click", () => {
        s.kreslenie = !s.kreslenie;
        kresli.setAttribute("aria-pressed", String(s.kreslenie));
        nahladWrap.classList.toggle("ga-kreslenie", s.kreslenie);
      });
      nastroje.append(el("div", { class: "gg-field" },
        el("p", { class: "ga-box-title" }, "Začierniť oblasť v PDF"),
        el("p", { class: "gg-hint" }, "Pre podpisy, pečiatky, fotky, skeny a polia formulárov. Zapnite kreslenie a ťahajte myšou po strane. Nakreslený obdĺžnik zrušíte kliknutím naň."),
        kresli));
    }

    // zoznam nálezov
    const zoznam = el("div", { class: "ga-zoznam" });
    function obnovZoznam() {
      zoznam.textContent = "";
      const sk = skupiny();
      if (!sk.length) {
        zoznam.append(el("p", null, dok.text.trim() ? "Nástroj nenašiel žiadne osobné údaje. To neznamená, že v dokumente nie sú: prejdite ho a doplňte ich ručne." : "V dokumente nie je text, ktorý by sa dal prehľadať."));
        return;
      }
      const poradie = Object.keys(KATEGORIE);
      for (const kat of poradie) {
        const g = sk.filter((x) => x.kat === kat);
        if (!g.length) continue;
        const hId = uid("kat");
        const ul = el("ul", { class: "ga-skupiny", "aria-labelledby": hId });
        for (const x of g) {
          const id = uid("n");
          const cb = el("input", { type: "checkbox", id, checked: x.zapPocet === x.pocet });
          cb.indeterminate = x.zapPocet > 0 && x.zapPocet < x.pocet;
          cb.addEventListener("change", () => {
            nastavSkupinu(x.k, cb.checked);
            nahlad.zvyrazni(x.k);
            obnovZoznam();
            obnovZhrnutie();
          });
          const ukaz = el("button", { type: "button", class: "ga-ukaz", "aria-label": "Ukázať v náhľade: " + x.text }, "Ukázať");
          ukaz.addEventListener("click", () => nahlad.ukaz(x.prvy));
          ul.append(el("li", null,
            el("label", { for: id }, cb, el("span", { class: "ga-hodnota" }, x.text.replace(/\s+/g, " ")),
              x.pocet > 1 ? el("span", { class: "ga-pocet" }, x.zapPocet > 0 && x.zapPocet < x.pocet ? `${x.zapPocet} z ${x.pocet}×` : x.pocet + "×") : null),
            ukaz));
        }
        const vsetkoZap = g.every((x) => x.zapPocet === x.pocet);
        const prepni = el("button", { type: "button", class: "ga-ukaz" }, vsetkoZap ? "Nič" : "Všetko");
        prepni.addEventListener("click", () => {
          for (const x of g) nastavSkupinu(x.k, !vsetkoZap);
          obnovZoznam(); nahlad.obnov(); obnovZhrnutie();
        });
        zoznam.append(el("div", { class: "ga-kat" },
          el("h3", { id: hId }, KATEGORIE[kat].nazov + " ", el("span", { class: "ga-pocet" }, "(" + g.length + ")"), prepni), ul));
      }
    }

    nahlad = dok.typ === "pdf" ? nahladPdf(nahladWrap, (k) => { if (k) obnovZoznam(); obnovZhrnutie(); }) : nahladText(nahladWrap, (n) => {
      // klik na označenie v náhľade prepne len tento jeden výskyt
      n.zap = !n.zap;
      nahlad.zvyrazni(n.k);
      obnovZoznam();
      obnovZhrnutie();
      oznam((n.zap ? "Začierni sa: „" : "Ponechá sa: „") + n.text + "“ (len tento výskyt).");
    });

    obnovZoznam();
    obnovZhrnutie();

    const spat = el("button", { type: "button", class: "md-button" }, "Späť");
    spat.addEventListener("click", () => { document.removeEventListener("selectionchange", sledujVyber); chod(0); });
    const dalej = el("button", { type: "button", class: "md-button md-button--primary" }, "Pokračovať na uloženie");
    dalej.addEventListener("click", () => { document.removeEventListener("selectionchange", sledujVyber); chod(2); });

    const info = el("div", { class: "ga-info" }, ...[h, zhrnutie, skryte, ...varovania, modelBox, panelZaznamu(false)].filter(Boolean));
    const bok = el("div", { class: "ga-bok" },
      el("section", { class: "ga-bok-sekcia ga-bok-nastroje", "aria-label": "Nástroje na začiernenie" }, nastroje),
      el("section", { class: "ga-bok-sekcia", "aria-labelledby": "ga-nadpis-zoznamu" },
        el("h3", { class: "ga-nadpis-zoznamu", id: "ga-nadpis-zoznamu" }, "Nájdené údaje"),
        el("p", { class: "gg-hint" }, "Zrušte začiarknutie pri tom, čo osobný údaj nie je: platí pre všetky výskyty. Jednotlivý výskyt prepnete kliknutím v náhľade."), zoznam));
    const mriezka = el("div", { class: "ga-mriezka" }, bok,
      el("div", { class: "ga-hlavny" },
        el("div", { class: "ga-nahlad-hlava" },
          el("p", { class: "gg-preview-label", id: uid("nahlad") }, "Náhľad dokumentu"),
          el("p", { class: "gg-hint ga-legenda" }, el("span", { class: "ga-n ga-zap" }, "takto"), " sa začierni, ", el("span", { class: "ga-n" }, "takto"), " ostane. Kliknutím na označenie prepnete len tento výskyt.")),
        nahladWrap));
    card.append(info, mriezka, el("div", { class: "gg-nav" }, spat, dalej), plavajuca);
    // v zväčšenom režime ide zhrnutie a upozornenia do bočného panela
    rozlozenie = (max) => { if (max) bok.prepend(info); else card.insertBefore(info, mriezka); };
    rozlozenie(root.classList.contains("ga-max"));
  }

  function nahladText(wrap, prepni) {
    const docx = s.dok.typ === "docx";
    const box = el("div", { class: "ga-nahlad" + (docx ? " ga-docx" : ""), tabindex: "0", role: "region", "aria-label": "Náhľad dokumentu s vyznačenými údajmi" });
    wrap.append(box);

    // vloží úsek textu [a, b) s označenými nálezmi
    function kusy(a, b, kam) {
      const text = s.dok.text;
      let pos = a;
      for (const n of s.nalezy) {
        if (n.end <= a || n.start >= b) continue;
        const z = Math.max(n.start, a);
        const k = Math.min(n.end, b);
        if (z > pos) kam.append(el("span", { "data-o": pos }, text.slice(pos, z)));
        const m = el("mark", { class: "ga-n" + (n.zap ? " ga-zap" : ""), "data-o": z, "data-f": n.start, "data-k": n.k, title: KATEGORIE[n.kat].nazov }, text.slice(z, k));
        m.addEventListener("click", () => { if (!window.getSelection().toString()) prepni(n); });
        kam.append(m);
        pos = k;
      }
      if (pos < b) kam.append(el("span", { "data-o": pos }, text.slice(pos, b)));
    }

    async function obnov() {
      const y = box.scrollTop;
      if (docx) {
        const nove = el("div");
        await vykresliDocx(s.dok, nove, (seg, kam) => kusy(seg.start, seg.end, kam));
        box.textContent = "";
        box.append(...nove.childNodes);
      } else {
        box.textContent = "";
        kusy(0, s.dok.text.length, box);
      }
      box.scrollTop = y;
    }
    function zvyrazni(k) {
      for (const m of box.querySelectorAll("mark")) {
        if (m.dataset.k !== k) continue;
        const n = s.nalezy.find((x) => x.start === +m.dataset.f);
        m.classList.toggle("ga-zap", !!(n && n.zap));
      }
    }
    function ukaz(n) {
      const m = box.querySelector(`mark[data-f="${n.start}"]`);
      if (!m) return;
      m.scrollIntoView({ behavior: "smooth", block: "center" });
      m.classList.add("ga-blik");
      setTimeout(() => m.classList.remove("ga-blik"), 1600);
    }
    obnov();
    return { obnov, zvyrazni, ukaz };
  }

  function nahladPdf(wrap, zmena) {
    const dok = s.dok;
    const strany = [];
    const box = el("div", { class: "ga-nahlad ga-pdf", role: "region", tabindex: "0", "aria-label": "Náhľad strán PDF s vyznačenými údajmi" });
    wrap.append(box);
    const pozoruj = "IntersectionObserver" in window ? new IntersectionObserver((zaznamy) => {
      for (const z of zaznamy) if (z.isIntersecting) { vykresli(z.target._strana); pozoruj.unobserve(z.target); }
    }, { rootMargin: "400px" }) : null;

    for (const st of dok.strany) {
      const platno = el("canvas", { "aria-hidden": "true" });
      const vrstva = el("div", { class: "ga-vrstva" });
      const textVrstva = el("div", { class: "ga-textvrstva" });
      const obal = el("div", { class: "ga-strana", style: `aspect-ratio: ${st.sirka} / ${st.vyska}` }, platno, textVrstva, vrstva);
      obal._strana = { st, platno, vrstva, textVrstva, obal, hotovo: false };
      strany.push(obal._strana);
      box.append(el("p", { class: "ga-cislo-strany" }, "Strana " + st.cislo), obal);
      if (pozoruj) pozoruj.observe(obal); else vykresli(obal._strana);
      nastavKreslenie(obal._strana);
    }

    async function vykresli(x) {
      if (x.hotovo) return;
      x.hotovo = true;
      const sirka = x.obal.clientWidth || 700;
      const mierka = Math.min(3, (sirka / x.st.sirka) * (window.devicePixelRatio || 1));
      await F.vykresliStranu(dok, x.st.cislo, mierka, x.platno);
      textovaVrstva(x);
    }

    // neviditeľný text nad obrázkom strany, aby sa dal označiť myšou
    function textovaVrstva(x) {
      const st = x.st;
      const sirka = x.obal.clientWidth;
      if (!sirka) return;
      const k = sirka / st.sirka;
      x.textVrstva.textContent = "";
      const kusy = [];
      for (const it of st.polozky) {
        const [a, b, c, d, e, f] = it.transform;
        if (Math.abs(b) > 0.01 || Math.abs(c) > 0.01 || !it.str) continue; // otočený text vynechať
        const vyska = Math.hypot(c, d) || it.height || 10;
        const sp = el("span", { "data-o": it.start, style: `left:${e * k}px;top:${(st.vyska - f - vyska * 0.85) * k}px;font-size:${vyska * k}px` }, it.str);
        x.textVrstva.append(sp);
        kusy.push([sp, it.width * k]);
      }
      for (const [sp, w] of kusy) {
        const skut = sp.getBoundingClientRect().width;
        if (skut > 0 && w > 0) sp.style.transform = `scaleX(${w / skut})`;
      }
    }

    let casovac = null;
    const priZmene = () => {
      clearTimeout(casovac);
      casovac = setTimeout(() => {
        if (!box.isConnected) { window.removeEventListener("resize", priZmene); return; }
        for (const x of strany) if (x.hotovo) textovaVrstva(x);
      }, 200);
    };
    window.addEventListener("resize", priZmene);

    function vrstvy() {
      for (const x of strany) {
        x.vrstva.textContent = "";
        const sx = 100 / x.st.sirka;
        const sy = 100 / x.st.vyska;
        const pos = (o) => `left:${o.x * sx}%;top:${o.y * sy}%;width:${o.w * sx}%;height:${o.h * sy}%`;
        for (const n of s.nalezy) {
          const rects = F.obdlznikyStrany(x.st, [{ start: n.start, end: n.end }]);
          for (const o of rects) {
            const d = el("div", { class: "ga-rect" + (n.zap ? " ga-zap" : ""), style: pos(o), "data-k": n.k, "data-o": n.start, title: n.text + " (" + KATEGORIE[n.kat].nazov + ")" });
            d.addEventListener("click", (e) => {
              if (s.kreslenie) return;
              e.stopPropagation();
              n.zap = !n.zap;
              zvyrazni(n.k);
              zmena(n.k);
            });
            x.vrstva.append(d);
          }
        }
        x.st.obdlzniky.forEach((o, i) => {
          const d = el("button", { type: "button", class: "ga-rect ga-zap ga-rucny", style: pos(o), "aria-label": "Zrušiť nakreslený obdĺžnik na strane " + x.st.cislo });
          d.addEventListener("click", (e) => {
            e.stopPropagation();
            x.st.obdlzniky.splice(i, 1);
            vrstvy();
            zmena();
          });
          x.vrstva.append(d);
        });
      }
    }

    function nastavKreslenie(x) {
      let zac = null;
      let ram = null;
      x.vrstva.addEventListener("pointerdown", (e) => {
        if (!s.kreslenie || e.button !== 0) return;
        e.preventDefault();
        const r = x.vrstva.getBoundingClientRect();
        zac = { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height, r };
        ram = el("div", { class: "ga-rect ga-zap ga-kreslim" });
        x.vrstva.append(ram);
        x.vrstva.setPointerCapture(e.pointerId);
      });
      x.vrstva.addEventListener("pointermove", (e) => {
        if (!zac) return;
        const r = zac.r;
        const px = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
        const py = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height));
        Object.assign(ram.style, {
          left: Math.min(px, zac.x) * 100 + "%", top: Math.min(py, zac.y) * 100 + "%",
          width: Math.abs(px - zac.x) * 100 + "%", height: Math.abs(py - zac.y) * 100 + "%"
        });
        zac.kon = { x: px, y: py };
      });
      const koniec = () => {
        if (!zac) return;
        const k = zac.kon;
        if (k && Math.abs(k.x - zac.x) > 0.005 && Math.abs(k.y - zac.y) > 0.003) {
          x.st.obdlzniky.push({
            x: Math.min(k.x, zac.x) * x.st.sirka, y: Math.min(k.y, zac.y) * x.st.vyska,
            w: Math.abs(k.x - zac.x) * x.st.sirka, h: Math.abs(k.y - zac.y) * x.st.vyska
          });
          oznam("Obdĺžnik pridaný na strane " + x.st.cislo + ".");
          zapis("Nakreslený obdĺžnik na strane " + x.st.cislo + ".");
        }
        zac = null;
        vrstvy();
        zmena();
      };
      x.vrstva.addEventListener("pointerup", koniec);
      x.vrstva.addEventListener("pointercancel", koniec);
    }

    function zvyrazni(k) {
      for (const d of box.querySelectorAll(".ga-rect[data-k]")) {
        if (d.dataset.k !== k) continue;
        const n = s.nalezy.find((x) => x.start === +d.dataset.o);
        d.classList.toggle("ga-zap", !!(n && n.zap));
      }
    }
    function ukaz(n) {
      const d = box.querySelector(`.ga-rect[data-o="${n.start}"]`);
      if (!d) return;
      d.scrollIntoView({ behavior: "smooth", block: "center" });
      d.classList.add("ga-blik");
      setTimeout(() => d.classList.remove("ga-blik"), 1600);
    }
    if (s.kreslenie) wrap.classList.add("ga-kreslenie");
    vrstvy();
    return { obnov: vrstvy, zvyrazni, ukaz };
  }

  async function vykresliModel(box, poZmene) {
    if (!s.dok.text.trim()) return;
    if (s.modelInfo === undefined) s.modelInfo = await M.dostupnost();
    const info = s.modelInfo;
    if (!info) return; // model nie je na tejto verzii stránok
    box.hidden = false;
    box.textContent = "";
    const ulozeny = await M.jeUlozeny(info);
    const tlac = el("button", { type: "button", class: "md-button" }, s.modelPouzity ? "Jazykový model už prehľadal dokument" : ulozeny ? "Hľadať aj jazykovým modelom" : `Stiahnuť model (${velkost(info.velkost)}) a hľadať`);
    if (s.modelPouzity) tlac.disabled = true;
    const pruh = el("div", { class: "ga-pruh", hidden: true, role: "progressbar", "aria-valuemin": "0", "aria-valuemax": "100", "aria-valuenow": "0", "aria-label": "Priebeh jazykového modelu" }, el("span"));
    const nastavPruh = (x) => {
      const p = Math.max(0, Math.min(1, x));
      pruh.firstChild.style.width = (p * 100).toFixed(1) + "%";
      pruh.setAttribute("aria-valuenow", String(Math.round(p * 100)));
    };
    const stavP = el("p", { class: "gg-hint ga-stav" });
    box.append(
      el("p", { class: "ga-box-title" }, "Hľadať mená aj jazykovým modelom (voliteľné)"),
      el("p", { class: "gg-hint" }, "Slovník pozná bežné slovenské mená. Jazykový model rozpozná aj mená, ktoré v ňom nie sú, a názvy miest a organizácií. ",
        ulozeny
          ? "Model už máte uložený v prehliadači, beží bez internetu."
          : `Stiahne sa raz z týchto stránok (${velkost(info.velkost)}), uloží sa v prehliadači a potom beží bez internetu. Medzitým môžete pokračovať v kontrole.`,
        " Text dokumentu sa ani pri ňom nikam neposiela."),
      el("div", { class: "ga-riadok" }, tlac), pruh, stavP);
    if (ulozeny) {
      const zmaz = el("button", { type: "button", class: "ga-ukaz" }, "Zmazať model z prehliadača");
      zmaz.addEventListener("click", async () => { await M.zmazUlozeny(); vykresliModel(box, poZmene); oznam("Model bol z prehliadača zmazaný."); });
      box.append(zmaz);
    }
    tlac.addEventListener("click", async () => {
      tlac.disabled = true;
      pruh.hidden = false;
      nastavPruh(0);
      try {
        const t0 = performance.now();
        let posl = 0;
        stavP.textContent = ulozeny ? "Načítavam model z pamäte prehliadača…" : "Sťahujem model…";
        const zdroj = await M.nacitaj(info, (mam, spolu) => {
          const teraz = performance.now();
          if (teraz - posl < 150 && mam < spolu) return;
          posl = teraz;
          const cel = spolu || info.velkost;
          nastavPruh(mam / cel);
          const rychlost = mam / Math.max(0.001, (teraz - t0) / 1000);
          const zvysok = rychlost > 0 ? (cel - mam) / rychlost : 0;
          stavP.textContent = `Sťahujem model: ${velkost(mam)} z ${velkost(cel)} · ${Math.round((mam / cel) * 100)} %` +
            (zvysok > 1 && mam > 1e6 ? ` · ešte asi ${trvanie(zvysok * 1000)}` : "");
        });
        const tNac = performance.now() - t0;
        zapis(zdroj.zPamate
          ? `Jazykový model načítaný z pamäte prehliadača za ${trvanie(tNac)} (bez sťahovania).`
          : `Jazykový model stiahnutý z týchto stránok (${velkost(info.velkost)}) a pripravený za ${trvanie(tNac)}. Uložený v prehliadači na ďalšie použitie.`);
        const t1 = performance.now();
        stavP.textContent = "Model hľadá v dokumente… 0 %";
        nastavPruh(0);
        const najdene = await M.hladaj(s.dok.text, (x) => {
          nastavPruh(x);
          stavP.textContent = `Model hľadá v dokumente… ${Math.round(x * 100)} %`;
        });
        const pred = s.nalezy.length;
        const filtr = najdene.filter((n) => s.kategorie[n.kat] !== false);
        pridajNalezy(filtr.map((n) => Object.assign(n, { k: kluc(n) })), true);
        // ďalšie výskyty toho istého mena či miesta
        const ine = [];
        for (const t of new Set(filtr.map((n) => n.text))) {
          if (t.length < 3) continue;
          for (const v of vsetkyVyskyty(s.dok.text, t, filtr.find((n) => n.text === t).kat)) { v.zdroj = "model"; ine.push(v); }
        }
        pridajNalezy(ine.filter((v) => !s.nalezy.some((x) => x.start < v.end && v.start < x.end)), true);
        s.modelPouzity = true;
        const pribudlo = Math.max(0, s.nalezy.length - pred);
        zapis(`Jazykový model prehľadal ${pocet(M.posledneSlov(), "slovo", "slová", "slov")} za ${trvanie(performance.now() - t1)}: rozpoznal ${pocet(najdene.length, "entitu", "entity", "entít")}, nových nálezov ${pribudlo}.`);
        oznam("Jazykový model pridal " + pocet(pribudlo, "nález", "nálezy", "nálezov") + ".");
        poZmene();
        vykresliModel(box, poZmene);
      } catch (e) {
        pruh.hidden = true;
        tlac.disabled = false;
        stavP.textContent = "Model sa nepodarilo spustiť: " + (e.message || e) + ". Základné hľadanie funguje aj bez neho.";
        zapis("Jazykový model sa nepodarilo spustiť: " + (e.message || e) + ".", "chyba");
      }
    });
  }

  /* ---------------- Krok 3: uloženie ---------------- */

  function hotovo() {
    const dok = s.dok;
    const h = el("h2", { class: "gg-title", tabindex: "-1" }, "Uložte výsledok");
    const zap = s.nalezy.filter((n) => n.zap);
    const obd = dok.typ === "pdf" ? dok.strany.reduce((a, x) => a + x.obdlzniky.length, 0) : 0;

    const coSaStane = el("ul", null,
      el("li", null, zap.length ? `Začierni sa ${pocet(zap.length, "výskyt", "výskyty", "výskytov")} osobných údajov${obd ? " a " + pocet(obd, "obdĺžnik", "obdĺžniky", "obdĺžnikov") : ""}.` : (obd ? `Začierni sa ${pocet(obd, "obdĺžnik", "obdĺžniky", "obdĺžnikov")}.` : "Nezačierni sa nič.")),
      dok.typ === "text" ? el("li", null, "Výsledok bude obyčajný text v kódovaní UTF‑8.") : null,
      dok.typ === "docx" ? el("li", null, "Pôvodný text sa z Wordu naozaj vymaže, nielen prekryje. Formátovanie ostane.") : null,
      dok.typ === "docx" ? el("li", null, "Odstránia sa komentáre, sledované zmeny vrátane zmazaného textu, autor a ďalšie vlastnosti dokumentu, vložené súbory a skryté údaje v obrázkoch.") : null,
      dok.typ === "pdf" ? el("li", null, "Každá strana sa uloží ako obrázok so začiernenými miestami. Pod začiernením nezostane žiadny text, ale výsledok sa nebude dať prehľadávať ani kopírovať a súbor môže byť väčší.") : null,
      dok.typ === "pdf" ? el("li", null, "Odstránia sa metadáta, komentáre, záložky, prílohy a polia formulárov.") : null);

    let obrazky = null;
    if (dok.typ === "docx" && dok.maObrazky) {
      const id = uid("obr");
      const cb = el("input", { type: "checkbox", id, checked: s.bezObrazkov });
      cb.addEventListener("change", () => { s.bezObrazkov = cb.checked; });
      obrazky = el("label", { class: "gg-tile ga-tile-siroka", for: id }, cb, el("span", { class: "gg-tile-text" },
        el("span", { class: "gg-tile-title" }, "Odstrániť z dokumentu všetky obrázky"),
        el("span", { class: "gg-tile-desc" }, "Odporúčame, ak sú na nich ľudia, podpisy alebo snímky obrazovky s menami.")));
    }

    const pozor = el("div", { class: "ga-box ga-box-pozor" },
      el("p", { class: "ga-box-title" }, "Toto je začiernenie na kontrolu, nie zaručená anonymizácia"),
      el("p", null, "Údaje sú anonymné až vtedy, keď sa človek nedá spoznať ani nepriamo. Pred zdieľaním skontrolujte najmä:"),
      el("ul", null,
        el("li", null, "funkcie a opisy, podľa ktorých okolie spozná človeka („vedúca katedry“, „jediný doktorand z Rožňavy“),"),
        el("li", null, "kombinácie veku, pohlavia, pracoviska a obce,"),
        el("li", null, "neobvyklé udalosti, citácie a prezývky,"),
        el("li", null, "obrázky, podpisy, tabuľky a hlavičky.")),
      el("p", null, "Ak si uchovávate kľúč, podľa ktorého viete označenia ([OSOBA 1]) priradiť ľuďom, ide o pseudonymizáciu a údaje sú stále osobné."));

    const potvrdId = uid("potvrd");
    const potvrd = el("input", { type: "checkbox", id: potvrdId, checked: s.potvrdene });
    const stiahni = el("button", { type: "button", class: "md-button md-button--primary", disabled: !s.potvrdene }, "Stiahnuť upravený súbor");
    const stiahniText = dok.typ !== "text" ? el("button", { type: "button", class: "md-button", disabled: !s.potvrdene }, "Stiahnuť len text (.txt)") : null;
    potvrd.addEventListener("change", () => {
      s.potvrdene = potvrd.checked;
      stiahni.disabled = !potvrd.checked;
      if (stiahniText) stiahniText.disabled = !potvrd.checked;
    });
    const stav = el("p", { class: "gg-hint", "aria-live": "polite" });
    const zaznamPanel = panelZaznamu(false);

    const nahrada = () => {
      if (s.rezim === "cierne" || dok.typ === "pdf") return () => "█████";
      const cisla = {};
      const pridelene = new Map();
      // čísla podľa poradia prvého výskytu
      for (const n of s.nalezy.filter((x) => x.zap)) {
        if (!pridelene.has(n.k)) {
          cisla[n.kat] = (cisla[n.kat] || 0) + 1;
          pridelene.set(n.k, cisla[n.kat]);
        }
      }
      return (n) => n.kat === "rucne" ? "[…]" : `[${KATEGORIE[n.kat].znacka} ${pridelene.get(n.k)}]`;
    };

    stiahni.addEventListener("click", async () => {
      stiahni.disabled = true;
      stav.textContent = "Pripravujem súbor…";
      const t0 = performance.now();
      try {
        const us = F.useky(s.nalezy, nahrada());
        let blob;
        let meno;
        if (dok.typ === "text") {
          blob = F.ulozText(dok, us);
          meno = menoVysledku(dok.nazov, /\.(md|csv|tsv)$/i.test(dok.nazov) ? dok.nazov.split(".").pop() : "txt");
        } else if (dok.typ === "docx") {
          // načítať znova, aby sa dal súbor uložiť aj viackrát
          const cerstvy = await F.nacitajDocx(s.subor);
          blob = await F.ulozDocx(cerstvy, us, { bezObrazkov: s.bezObrazkov, hodnoty: s.nalezy.filter((n) => n.zap).map((n) => n.text) });
          meno = menoVysledku(dok.nazov, "docx");
        } else {
          blob = await F.ulozPdf(dok, us, (i, n) => { stav.textContent = `Pripravujem stranu ${i} z ${n}…`; });
          meno = menoVysledku(dok.nazov, "pdf");
        }
        zapis(`Pripravený súbor „${meno}“ (${velkost(blob.size)}) za ${trvanie(performance.now() - t0)}.`);
        for (const z of blob.zaznam || []) zapis(z);
        // kontrola výsledku: súbor sa znova prečíta a prehľadá
        stav.textContent = "Kontrolujem uložený súbor…";
        const skupinyVsetky = skupiny().filter((g) => g.zapPocet === g.pocet);
        const hodnoty = Array.from(new Set(s.nalezy.filter((n) => n.zap && skupinyVsetky.some((g) => g.k === n.k)).map((n) => n.text.replace(/\s+/g, " ").trim())));
        const kontrola = await F.overVysledok(dok.typ, blob, dok.typ === "pdf" ? [] : hodnoty);
        for (const sp of kontrola.spravy) zapis("Kontrola výsledku: " + sp, kontrola.ok ? "ok" : "pozor");
        stiahnut(blob, meno);
        stav.textContent = kontrola.ok
          ? `Hotovo: ${meno} (${velkost(blob.size)}). Kontrola uloženého súboru prešla. Otvorte ho a pozrite sa naň ešte sami. Pôvodný súbor ostal nezmenený.`
          : `Súbor ${meno} je stiahnutý, ale kontrola našla problém. Pozrite si záznam nižšie.`;
        zaznamPanel.open = !kontrola.ok || zaznamPanel.open;
      } catch (e) {
        stav.textContent = "Súbor sa nepodarilo pripraviť: " + (e.message || e);
        zapis("Súbor sa nepodarilo pripraviť: " + (e.message || e), "chyba");
      }
      stiahni.disabled = false;
    });
    if (stiahniText) {
      stiahniText.addEventListener("click", () => {
        const us = F.useky(s.nalezy, nahrada());
        const t = F.nahradVTexte(dok.text, us).replace(/\n{3,}/g, "\n\n").trim() + "\n";
        stiahnut(new Blob([t], { type: "text/plain;charset=utf-8" }), menoVysledku(dok.nazov, "txt"));
        stav.textContent = "Text bol stiahnutý.";
      });
    }

    const spat = el("button", { type: "button", class: "md-button" }, "Späť na kontrolu");
    spat.addEventListener("click", () => chod(1));
    const znova = el("button", { type: "button", class: "md-button" }, "Anonymizovať ďalší dokument");
    znova.addEventListener("click", () => {
      s.subor = null; s.dok = null; s.nalezy = []; s.vlozenyText = ""; s.potvrdene = false; s.bezObrazkov = false;
      chod(0);
    });

    card.append(h,
      el("div", { class: "gg-body" },
        el("div", null, el("p", { class: "ga-box-title" }, "Čo sa stane"), coSaStane),
        obrazky, pozor,
        el("label", { class: "gg-tile ga-tile-siroka", for: potvrdId }, potvrd, el("span", { class: "gg-tile-text" },
          el("span", { class: "gg-tile-title" }, "Prešiel/prešla som celý dokument"),
          el("span", { class: "gg-tile-desc" }, "Rozumiem, že za výsledok zodpovedám ja, nie nástroj."))),
        el("div", { class: "gg-actions" }, stiahni, stiahniText), stav, zaznamPanel),
      el("div", { class: "gg-nav" }, spat, znova));
  }

  chod(0, false);
}
