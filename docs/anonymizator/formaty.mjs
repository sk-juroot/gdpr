/*
 * Čítanie a zápis dokumentov pre anonymizačný nástroj
 *
 * Každý formát vracia objekt dokumentu:
 *   { typ, nazov, text, skryte: [..], varovania: [..], ... }
 * kde `text` je čistý text na vyhľadávanie a `skryte` je zoznam skrytých
 * údajov (autor, komentáre…), ktoré nástroj pri uložení odstráni.
 *
 * Všetko prebieha v pamäti prehliadača. Knižnice (pdf.js, JSZip) sa
 * načítavajú z tej istej adresy ako manuál.
 */

let ZAKLAD = "";
export function nastavZaklad(url) { ZAKLAD = url; }

/** Načíta knižnice vopred, aby nástroj fungoval aj po odpojení od internetu. */
export function predNacitaj() {
  nacitajJSZip().catch(() => {});
  nacitajPdfjs().catch(() => {});
}

/* ------------------------------------------------------------------ */
/* Spoločné: nahradenie úsekov textu                                  */

/**
 * Z nálezov urobí neprekrývajúce sa úseky na nahradenie.
 * @returns {{start:number,end:number,nahrada:string}[]}
 */
export function useky(nalezy, nahradaFn) {
  const zap = nalezy.filter((n) => n.zap).sort((a, b) => a.start - b.start || b.end - a.end);
  const out = [];
  for (const n of zap) {
    const p = out[out.length - 1];
    if (p && n.start < p.end) {
      if (n.end > p.end) p.end = n.end;
      continue;
    }
    out.push({ start: n.start, end: n.end, nahrada: nahradaFn(n) });
  }
  return out;
}

/** Nahradí úseky v jednom reťazci. */
export function nahradVTexte(text, us) {
  let out = "";
  let pos = 0;
  for (const u of us) {
    out += text.slice(pos, u.start) + u.nahrada;
    pos = u.end;
  }
  return out + text.slice(pos);
}

/**
 * Nahradí úseky v texte rozdelenom na segmenty (napr. behy textu vo
 * Worde). Náhrada sa vloží do segmentu, kde úsek začína; zvyšok úseku
 * sa zo segmentov vymaže.
 * @param {{start:number,end:number,text:string,nastav?:(s:string)=>void}[]} segmenty
 */
export function nahradVSegmentoch(segmenty, us) {
  for (const s of segmenty) {
    if (!s.nastav) continue;
    const dotknute = us.filter((u) => u.start < s.end && s.start < u.end);
    if (!dotknute.length) continue;
    let out = "";
    let pos = s.start;
    for (const u of dotknute) {
      const a = Math.max(u.start, s.start);
      out += s.text.slice(pos - s.start, a - s.start);
      if (u.start >= s.start) out += u.nahrada;
      pos = Math.min(u.end, s.end);
    }
    out += s.text.slice(pos - s.start);
    s.nastav(out);
  }
}

/* ------------------------------------------------------------------ */
/* Čistý text                                                         */

export async function nacitajText(subor) {
  const buf = await subor.arrayBuffer();
  let text;
  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(buf);
  } catch (e) {
    text = new TextDecoder("windows-1250").decode(buf);
  }
  text = text.replace(/^﻿/, "").replace(/\r\n?/g, "\n");
  return { typ: "text", nazov: subor.name, text, skryte: [], varovania: [] };
}

export function ulozText(dok, us) {
  const vysledok = nahradVTexte(dok.text, us);
  return new Blob([vysledok], { type: "text/plain;charset=utf-8" });
}

/* ------------------------------------------------------------------ */
/* Word (.docx)                                                       */

const W = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";
const R = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";

let jszipSlub = null;
function nacitajJSZip() {
  if (window.JSZip) return Promise.resolve(window.JSZip);
  if (!jszipSlub) {
    jszipSlub = new Promise((ok, chyba) => {
      const s = document.createElement("script");
      s.src = ZAKLAD + "lib/jszip.min.js";
      s.onload = () => ok(window.JSZip);
      s.onerror = () => chyba(new Error("Knižnicu na čítanie Wordu sa nepodarilo načítať."));
      document.head.appendChild(s);
    });
  }
  return jszipSlub;
}

const OBSAHOVE_CASTI = /^word\/(document|header\d*|footer\d*|footnotes|endnotes)\.xml$/;

function xml(s) { return new DOMParser().parseFromString(s, "application/xml"); }
function serial(d) { return new XMLSerializer().serializeToString(d); }
function vsetky(d, ns, meno) { return Array.from(d.getElementsByTagNameNS(ns, meno)); }
function odstran(e) { if (e && e.parentNode) e.parentNode.removeChild(e); }
function rozbal(e) {
  const p = e.parentNode;
  if (!p) return;
  while (e.firstChild) p.insertBefore(e.firstChild, e);
  p.removeChild(e);
}
function textUzla(d, ns, meno) {
  const e = d.getElementsByTagNameNS(ns, meno)[0];
  return e ? e.textContent.trim() : "";
}

export async function nacitajDocx(subor) {
  const JSZip = await nacitajJSZip();
  const zip = await JSZip.loadAsync(await subor.arrayBuffer());
  const skryte = [];
  const varovania = [];

  // metadáta
  const core = zip.file("docProps/core.xml");
  if (core) {
    const d = xml(await core.async("string"));
    const DC = "http://purl.org/dc/elements/1.1/";
    const CP = "http://schemas.openxmlformats.org/package/2006/metadata/core-properties";
    const a = textUzla(d, DC, "creator");
    const b = textUzla(d, CP, "lastModifiedBy");
    const t = textUzla(d, DC, "title");
    if (a) skryte.push(`autor dokumentu „${a}“`);
    if (b && b !== a) skryte.push(`naposledy upravil(a) „${b}“`);
    if (t) skryte.push(`názov vo vlastnostiach „${t}“`);
  }
  const app = zip.file("docProps/app.xml");
  if (app) {
    const d = xml(await app.async("string"));
    const firma = d.getElementsByTagName("Company")[0];
    if (firma && firma.textContent.trim()) skryte.push(`organizácia „${firma.textContent.trim()}“`);
  }
  if (zip.file("docProps/custom.xml")) skryte.push("vlastné vlastnosti dokumentu");

  const casti = Object.keys(zip.files).filter((n) => OBSAHOVE_CASTI.test(n));
  const dom = {};
  let pocetKoment = 0;
  let pocetZmien = 0;
  for (const n of casti) {
    dom[n] = xml(await zip.file(n).async("string"));
    pocetZmien += vsetky(dom[n], W, "del").length + vsetky(dom[n], W, "ins").length +
      vsetky(dom[n], W, "moveFrom").length + vsetky(dom[n], W, "rPrChange").length + vsetky(dom[n], W, "pPrChange").length;
  }
  const kom = zip.file("word/comments.xml");
  if (kom) pocetKoment = vsetky(xml(await kom.async("string")), W, "comment").length;
  if (pocetKoment) skryte.push(`komentáre (${pocetKoment})`);
  if (pocetZmien) skryte.push(`sledované zmeny vrátane zmazaného textu (${pocetZmien})`);

  const nastavenia = zip.file("word/settings.xml");
  if (nastavenia) {
    const d = xml(await nastavenia.async("string"));
    if (vsetky(d, W, "attachedTemplate").length) skryte.push("cesta k šablóne (často obsahuje meno používateľa)");
    if (vsetky(d, W, "rsids").length) skryte.push("identifikátory relácií úprav");
  }
  const media = Object.keys(zip.files).filter((n) => /^word\/media\//.test(n));
  if (media.length) {
    varovania.push(`Dokument obsahuje obrázky (${media.length}). Nástroj z nich odstráni skryté údaje (napr. polohu a dátum fotenia), ale nevidí, čo je na nich. Ak je na nich človek alebo text s menom, zvoľte nižšie odstránenie obrázkov.`);
  }
  const vlozene = Object.keys(zip.files).filter((n) => /^word\/embeddings\//.test(n));
  if (vlozene.length) skryte.push(`vložené súbory a podkladové dáta grafov (${vlozene.length})`);
  if (Object.keys(zip.files).some((n) => /^word\/charts\//.test(n))) {
    varovania.push("Dokument obsahuje grafy. Popisy a hodnoty v grafoch nástroj nekontroluje, skontrolujte ich sami.");
  }

  // text na vyhľadávanie: odstavce zo všetkých obsahových častí
  // (zmazaný text zo sledovaných zmien sa do textu nedáva, pri uložení sa vymaže)
  const segmenty = [];
  let pocetZmazanych = 0;
  let text = "";
  for (const n of casti) {
    const d = dom[n];
    for (const del of vsetky(d, W, "del").concat(vsetky(d, W, "moveFrom"))) { odstran(del); pocetZmazanych++; }
    const uzly = [];
    const prechod = (e) => {
      for (let c = e.firstChild; c; c = c.nextSibling) {
        if (c.nodeType !== 1) continue;
        if (c.namespaceURI === W && (c.localName === "t" || c.localName === "tab" || c.localName === "br" || c.localName === "cr" || c.localName === "p")) {
          uzly.push(c);
          if (c.localName === "p") prechod(c);
        } else prechod(c);
      }
    };
    prechod(d.documentElement);
    let prvy = true;
    for (const u of uzly) {
      if (u.localName === "p") {
        if (!prvy) text += "\n";
        prvy = false;
        continue;
      }
      if (u.localName === "t") {
        const t = u.textContent;
        const seg = { start: text.length, end: text.length + t.length, text: t, uzol: u };
        seg.nastav = (s) => { u.textContent = s; u.setAttributeNS("http://www.w3.org/XML/1998/namespace", "xml:space", "preserve"); };
        segmenty.push(seg);
        text += t;
      } else text += u.localName === "tab" ? "\t" : "\n";
    }
    text += "\n\n";
  }

  return { typ: "docx", nazov: subor.name, text, skryte, varovania, zip, dom, segmenty, maObrazky: media.length > 0, pocetZmazanych };
}

function ciel(relsCesta, target) {
  // word/_rels/document.xml.rels + "media/a.png" → word/media/a.png
  const zakl = relsCesta.replace(/_rels\/[^/]*\.rels$/, "");
  const parts = (target.startsWith("/") ? target.slice(1) : zakl + target).split("/");
  const out = [];
  for (const p of parts) {
    if (p === "..") out.pop();
    else if (p !== "." && p !== "") out.push(p);
  }
  return out.join("/");
}

async function vycistiObrazok(blob, typ) {
  try {
    const bmp = await createImageBitmap(blob);
    const c = document.createElement("canvas");
    c.width = bmp.width;
    c.height = bmp.height;
    c.getContext("2d").drawImage(bmp, 0, 0);
    const out = await new Promise((ok) => c.toBlob(ok, typ, 0.92));
    return out;
  } catch (e) {
    return null;
  }
}

const PRAZDNY_PNG = Uint8Array.from(atob("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII="), (c) => c.charCodeAt(0));

/**
 * Uloží vyčistený .docx.
 * @param {object} dok výsledok nacitajDocx
 * @param {{start,end,nahrada}[]} us úseky na nahradenie
 * @param {{bezObrazkov:boolean, hodnoty:string[]}} volby
 */
export async function ulozDocx(dok, us, volby) {
  const zip = dok.zip;
  const zmazane = new Set();
  const zmaz = (n) => { if (zip.file(n)) { zip.remove(n); zmazane.add(n); if (st) st.casti.push(n); } };

  // 1. text
  const st = { useky: us.length, behy: 0, vlozky: 0, komentare: 0, objekty: 0, obrazky: 0, prekreslene: 0, casti: [], odkazy: 0, nastavenia: [] };
  for (const sg of dok.segmenty) if (sg.nastav && us.some((u) => u.start < sg.end && sg.start < u.end)) st.behy++;
  nahradVSegmentoch(dok.segmenty, us);
  const hodnoty = (volby.hodnoty || []).filter((h) => h && h.length > 2).sort((a, b) => b.length - a.length);
  const zacierni = (s) => {
    let out = s;
    for (const h of hodnoty) {
      const re = new RegExp(h.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi");
      out = out.replace(re, "█████");
    }
    return out;
  };

  // 2. čistenie obsahových častí
  for (const [n, d] of Object.entries(dok.dom)) {
    for (const e of vsetky(d, W, "ins").concat(vsetky(d, W, "moveTo"))) { rozbal(e); st.vlozky++; }
    for (const meno of ["rPrChange", "pPrChange", "sectPrChange", "tblPrChange", "trPrChange", "tcPrChange",
      "tblGridChange", "numberingChange", "cellIns", "cellDel", "cellMerge", "moveFromRangeStart", "moveFromRangeEnd",
      "moveToRangeStart", "moveToRangeEnd", "commentRangeStart", "commentRangeEnd", "customXmlInsRangeStart",
      "customXmlInsRangeEnd", "customXmlDelRangeStart", "customXmlDelRangeEnd", "proofErr"]) {
      for (const e of vsetky(d, W, meno)) odstran(e);
    }
    st.komentare += vsetky(d, W, "commentReference").length;
    for (const e of vsetky(d, W, "commentReference").concat(vsetky(d, W, "annotationRef"))) {
      const beh = e.parentNode;
      odstran(e);
      if (beh && beh.localName === "r" && !Array.from(beh.childNodes).some((c) => c.nodeType === 1 && c.localName !== "rPr")) odstran(beh);
    }
    // vložené objekty (OLE) sa odstránia celé
    for (const e of vsetky(d, W, "object")) { odstran(e); st.objekty++; }
    if (volby.bezObrazkov) {
      for (const e of vsetky(d, W, "drawing").concat(vsetky(d, W, "pict"))) { odstran(e); st.obrazky++; }
    }
    // popisy obrázkov (alternatívny text) môžu obsahovať mená
    for (const e of Array.from(d.getElementsByTagName("*"))) {
      if (e.localName === "docPr" || e.localName === "cNvPr") {
        if (e.hasAttribute("descr")) e.setAttribute("descr", zacierni(e.getAttribute("descr")));
        if (e.hasAttribute("title")) e.setAttribute("title", zacierni(e.getAttribute("title")));
      }
      // identifikátory relácií úprav (rsid)
      for (const a of Array.from(e.attributes)) {
        if (/^rsid/.test(a.localName)) e.removeAttributeNode(a);
      }
    }
    // kódy polí (napr. HYPERLINK "mailto:…", AUTHOR)
    for (const e of vsetky(d, W, "instrText")) e.textContent = zacierni(e.textContent);
    for (const e of vsetky(d, W, "fldSimple")) {
      const a = e.getAttributeNS(W, "instr");
      if (a) e.setAttributeNS(W, "w:instr", zacierni(a));
    }
    zip.file(n, serial(d));
  }

  // 3. časti, ktoré sa celé odstránia
  for (const n of Object.keys(zip.files)) {
    if (/^word\/(comments|commentsExtended|commentsIds|commentsExtensible|people)\.xml$/.test(n)) zmaz(n);
    if (/^customXml\//.test(n)) zmaz(n);
    if (/^word\/embeddings\//.test(n)) zmaz(n);
    if (n === "docProps/custom.xml" || n === "docProps/thumbnail.jpeg" || n === "docProps/thumbnail.emf" || n === "docProps/thumbnail.wmf") zmaz(n);
  }

  // 4. vlastnosti dokumentu
  if (zip.file("docProps/core.xml")) {
    zip.file("docProps/core.xml", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
      '<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" ' +
      'xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" ' +
      'xmlns:dcmitype="http://purl.org/dc/dcmitype/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"></cp:coreProperties>');
  }
  if (zip.file("docProps/app.xml")) {
    zip.file("docProps/app.xml", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
      '<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties" ' +
      'xmlns:vt="http://schemas.openxmlformats.org/officeDocument/2006/docPropsVTypes"></Properties>');
  }

  // 5. nastavenia: šablóna, rsid, premenné, hromadná korešpondencia
  const zmazaneRelId = {};
  if (zip.file("word/settings.xml")) {
    const d = xml(await zip.file("word/settings.xml").async("string"));
    for (const meno of ["rsids", "attachedTemplate", "docVars", "mailMerge", "trackRevisions", "documentProtection", "writeProtection"]) {
      for (const e of vsetky(d, W, meno)) {
        const rid = e.getAttributeNS(R, "id");
        st.nastavenia.push(meno);
        if (rid) (zmazaneRelId["word/_rels/settings.xml.rels"] = zmazaneRelId["word/_rels/settings.xml.rels"] || new Set()).add(rid);
        odstran(e);
      }
    }
    zip.file("word/settings.xml", serial(d));
  }

  // 6. obrázky: odstrániť skryté údaje (prekreslením), prípadne nahradiť prázdnym
  for (const n of Object.keys(zip.files).filter((x) => /^word\/media\/.+\.(jpe?g|png)$/i.test(x))) {
    if (volby.bezObrazkov) {
      zip.file(n, PRAZDNY_PNG);
      continue;
    }
    const typ = /\.png$/i.test(n) ? "image/png" : "image/jpeg";
    const blob = new Blob([await zip.file(n).async("uint8array")], { type: typ });
    const cisty = await vycistiObrazok(blob, typ);
    if (cisty) { zip.file(n, new Uint8Array(await cisty.arrayBuffer())); st.prekreslene++; }
  }
  if (volby.bezObrazkov) {
    for (const n of Object.keys(zip.files).filter((x) => /^word\/media\//.test(x) && !/\.(jpe?g|png)$/i.test(x))) zip.file(n, PRAZDNY_PNG);
  }

  // 7. vzťahy (rels): odstrániť odkazy na zmazané časti, vyčistiť externé odkazy
  for (const n of Object.keys(zip.files).filter((x) => /\.rels$/.test(x))) {
    if (zmazane.has(n)) continue;
    const d = xml(await zip.file(n).async("string"));
    for (const r of Array.from(d.getElementsByTagName("Relationship"))) {
      const t = r.getAttribute("Target") || "";
      const ext = r.getAttribute("TargetMode") === "External";
      if ((zmazaneRelId[n] && zmazaneRelId[n].has(r.getAttribute("Id"))) || (!ext && zmazane.has(ciel(n, t)))) {
        odstran(r);
      } else if (ext) {
        let dek = t;
        try { dek = decodeURIComponent(t); } catch (e) { /* nič */ }
        const nove = zacierni(dek);
        if (nove !== dek || /^file:|^[a-z]:\\|^\\\\/i.test(t)) { r.setAttribute("Target", "#"); st.odkazy++; }
        // cesta k šablóne alebo zdroju dát na disku prezrádza meno používateľa
        if (/attachedTemplate|mailMergeSource|dataSource/i.test(r.getAttribute("Type") || "")) odstran(r);
      }
    }
    zip.file(n, serial(d));
  }
  const ct = zip.file("[Content_Types].xml");
  if (ct) {
    const d = xml(await ct.async("string"));
    for (const o of Array.from(d.getElementsByTagName("Override"))) {
      if (zmazane.has((o.getAttribute("PartName") || "").replace(/^\//, ""))) odstran(o);
    }
    zip.file("[Content_Types].xml", serial(d));
  }

  // dátumy v zip archíve nastaviť na pevnú hodnotu (neprezradia čas úprav)
  const datum = new Date(Date.UTC(2000, 0, 1));
  for (const f of Object.values(zip.files)) f.date = datum;

  const blob = await zip.generateAsync({
    type: "blob",
    compression: "DEFLATE",
    mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  });
  const kom = st.casti.filter((n) => /comments|people/.test(n)).length;
  const zaznam = [
    `Text: nahradené úseky ${st.useky} v ${st.behy} behoch textu (telo, hlavičky, päty, poznámky).`,
    dok.pocetZmazanych ? `Sledované zmeny: natrvalo vymazaný zmazaný text (${dok.pocetZmazanych}×), vložený text prijatý (${st.vlozky}×).` : (st.vlozky ? `Sledované zmeny: vložený text prijatý (${st.vlozky}×).` : null),
    kom || st.komentare ? `Komentáre: odstránené (${st.komentare} odkazov v texte, ${kom} súborov s komentármi a autormi).` : null,
    "Vlastnosti dokumentu (autor, upravil, názov, organizácia) vyprázdnené, dátumy v archíve nastavené na 1. 1. 2000.",
    st.nastavenia.length ? `Nastavenia: odstránené ${Array.from(new Set(st.nastavenia)).join(", ")}.` : null,
    st.casti.filter((n) => /embeddings|customXml|custom\.xml|thumbnail/.test(n)).length ? `Odstránené vložené súbory a skryté časti: ${st.casti.filter((n) => /embeddings|customXml|custom\.xml|thumbnail/.test(n)).length}.` : null,
    st.prekreslene ? `Obrázky prekreslené bez skrytých údajov (EXIF, poloha): ${st.prekreslene}.` : null,
    st.obrazky ? `Obrázky odstránené z textu: ${st.obrazky}.` : null,
    st.objekty ? `Vložené objekty (OLE) odstránené: ${st.objekty}.` : null,
    st.odkazy ? `Vyčistené odkazy (obsahovali začiernený údaj alebo cestu na disk): ${st.odkazy}.` : null
  ].filter(Boolean);
  blob.zaznam = zaznam;
  return blob;
}

/* ------------------------------------------------------------------ */
/* PDF                                                                */

let pdfjsSlub = null;
async function nacitajPdfjs() {
  if (!pdfjsSlub) {
    pdfjsSlub = import(ZAKLAD + "lib/pdfjs/pdf.min.mjs").then((m) => {
      m.GlobalWorkerOptions.workerSrc = ZAKLAD + "lib/pdfjs/pdf.worker.min.mjs";
      return m;
    });
  }
  return pdfjsSlub;
}

export async function nacitajPdf(subor) {
  const pdfjs = await nacitajPdfjs();
  const data = new Uint8Array(await subor.arrayBuffer());
  const pdf = await pdfjs.getDocument({
    data,
    isEvalSupported: false,
    enableXfa: false,
    standardFontDataUrl: ZAKLAD + "lib/pdfjs/standard_fonts/",
    wasmUrl: ZAKLAD + "lib/pdfjs/wasm/",
    useSystemFonts: false,
    disableAutoFetch: true,
    disableStream: true
  }).promise;

  const skryte = [];
  const varovania = [];
  try {
    const meta = await pdf.getMetadata();
    const i = {};
    for (const [k, v] of Object.entries(meta.info || {})) {
      if (typeof v === "string" && v.trim() && !/^(unspecified|anonymous|untitled|bez názvu)$/i.test(v.trim())) i[k] = v.trim();
    }
    if (i.Author) skryte.push(`autor „${i.Author}“`);
    if (i.Title) skryte.push(`názov vo vlastnostiach „${i.Title}“`);
    if (i.Subject) skryte.push(`predmet „${i.Subject}“`);
    if (i.Keywords) skryte.push(`kľúčové slová „${i.Keywords}“`);
    if (i.Creator || i.Producer) skryte.push(`program, v ktorom PDF vzniklo (${[i.Creator, i.Producer].filter(Boolean).join(", ")})`);
    if (meta.metadata) skryte.push("rozšírené metadáta XMP");
  } catch (e) { /* bez metadát */ }

  const strany = [];
  let text = "";
  let komentare = 0;
  let prazdne = 0;
  let formulare = 0;
  for (let p = 1; p <= pdf.numPages; p++) {
    const strana = await pdf.getPage(p);
    const vp = strana.getViewport({ scale: 1 });
    const tc = await strana.getTextContent();
    const polozky = [];
    let znakov = 0;
    let predX = null;
    let predY = null;
    let predEOL = true;
    for (const it of tc.items) {
      if (typeof it.str !== "string") continue;
      const [, , , , e, f] = it.transform;
      const h = Math.hypot(it.transform[2], it.transform[3]) || it.height || 10;
      if (it.str.length) {
        // medzera alebo nový riadok podľa polohy na strane
        if (!predEOL && predY !== null) {
          if (Math.abs(f - predY) > h * 0.5) text += "\n";
          else if (e - predX > h * 0.12 && !/\s$/.test(text)) text += " ";
        }
        const start = text.length;
        text += it.str;
        znakov += it.str.trim().length;
        polozky.push({ start, end: text.length, str: it.str, transform: it.transform, width: it.width, height: it.height });
        predX = e + it.width;
        predY = f;
        predEOL = false;
      }
      if (it.hasEOL) {
        text += "\n";
        predEOL = true;
      }
    }
    text += "\n\n";
    if (znakov < 5) prazdne++;
    try {
      const an = await strana.getAnnotations();
      for (const a of an) {
        if (a.subtype === "Widget") formulare++;
        else if (a.contentsObj && a.contentsObj.str) komentare++;
        else if (["Text", "FreeText", "Popup", "Highlight", "Underline", "StrikeOut", "Ink", "Square", "Circle"].includes(a.subtype)) komentare++;
      }
    } catch (e) { /* bez anotácií */ }
    strany.push({ cislo: p, sirka: vp.width, vyska: vp.height, polozky, obdlzniky: [] });
  }
  if (komentare) skryte.push(`komentáre a poznámky (${komentare})`);
  skryte.push("textová vrstva (výsledok bude obrázok strán, text sa nebude dať skopírovať)");
  if (prazdne) {
    varovania.push(prazdne === pdf.numPages
      ? "PDF nemá textovú vrstvu (pravdepodobne je to sken). Nástroj v ňom nič nenájde, údaje musíte začierniť ručne obdĺžnikmi."
      : `Na ${prazdne} ${prazdne === 1 ? "strane" : "stranách"} nie je text (pravdepodobne sken alebo obrázok). Tam musíte údaje začierniť ručne obdĺžnikmi.`);
  }
  if (formulare) varovania.push(`PDF obsahuje vyplniteľné polia (${formulare}). Ich obsah nástroj nevyhľadáva, skontrolujte ich v náhľade a prípadne začiernite obdĺžnikom.`);
  return { typ: "pdf", nazov: subor.name, text, skryte, varovania, pdf, strany };
}

let meracieCtx = null;
function sirkaTextu(t) {
  if (!t) return 0;
  if (!meracieCtx) {
    meracieCtx = document.createElement("canvas").getContext("2d");
    meracieCtx.font = "100px Arial, Helvetica, sans-serif";
  }
  return meracieCtx.measureText(t).width;
}

/**
 * Obdĺžniky na začiernenie na strane (v súradniciach PDF, bod = 1/72 palca,
 * počiatok vľavo hore ako na obrazovke).
 */
export function obdlznikyStrany(strana, us) {
  const out = [];
  for (const it of strana.polozky) {
    const dotk = us.filter((u) => u.start < it.end && it.start < u.end);
    if (!dotk.length || !it.str.length) continue;
    const [a, b, c, d, e, f] = it.transform;
    const vyska = Math.hypot(c, d) || it.height || 10;
    const rot = Math.abs(b) > 0.01 || Math.abs(c) > 0.01;
    for (const u of dotk) {
      const s = Math.max(u.start, it.start) - it.start;
      const k = Math.min(u.end, it.end) - it.start;
      // poloha znakov podľa šírky písmen (nie podľa ich počtu)
      const celk = sirkaTextu(it.str) || it.str.length;
      const x0 = (sirkaTextu(it.str.slice(0, s)) || s) / celk;
      const x1 = (sirkaTextu(it.str.slice(0, k)) || k) / celk;
      if (rot) {
        // otočený text: začierniť celú položku
        const w = Math.max(it.width, vyska);
        out.push({ x: e - vyska, y: strana.vyska - f - w, w: w + 2 * vyska, h: w + 2 * vyska });
        continue;
      }
      // rezerva pol znaku na každú stranu: radšej začierniť o kúsok viac ako nechať časť písmena
      const rez = Math.max(1.5, (it.width / it.str.length) * 0.5);
      const x = e + it.width * x0;
      const w = it.width * (x1 - x0);
      out.push({ x: x - rez, y: strana.vyska - f - vyska * 0.95, w: w + 2 * rez, h: vyska * 1.3 });
    }
  }
  return out;
}

/** Vykreslí stranu do plátna. */
export async function vykresliStranu(dok, cislo, mierka, platno) {
  const strana = await dok.pdf.getPage(cislo);
  const vp = strana.getViewport({ scale: mierka });
  platno.width = Math.ceil(vp.width);
  platno.height = Math.ceil(vp.height);
  const ctx = platno.getContext("2d");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, platno.width, platno.height);
  await strana.render({ canvasContext: ctx, canvas: platno, viewport: vp }).promise;
  return vp;
}

/**
 * Uloží PDF ako obrázky strán so začiernenými miestami. Výsledok nemá
 * textovú vrstvu, metadáta, komentáre ani formuláre.
 */
export async function ulozPdf(dok, us, priebeh) {
  const MIERKA = 2; // 144 dpi
  const obrazky = [];
  const platno = document.createElement("canvas");
  for (const s of dok.strany) {
    priebeh && priebeh(s.cislo, dok.strany.length);
    await vykresliStranu(dok, s.cislo, MIERKA, platno);
    const ctx = platno.getContext("2d");
    ctx.fillStyle = "#000";
    for (const o of obdlznikyStrany(s, us).concat(s.obdlzniky)) {
      ctx.fillRect(Math.floor(o.x * MIERKA), Math.floor(o.y * MIERKA), Math.ceil(o.w * MIERKA) + 1, Math.ceil(o.h * MIERKA) + 1);
    }
    const blob = await new Promise((ok) => platno.toBlob(ok, "image/jpeg", 0.88));
    obrazky.push({ data: new Uint8Array(await blob.arrayBuffer()), px: platno.width, py: platno.height, sirka: s.sirka, vyska: s.vyska });
  }
  platno.width = platno.height = 0;
  const blob = new Blob([zostavPdf(obrazky)], { type: "application/pdf" });
  const oblasti = dok.strany.reduce((a, x) => a + obdlznikyStrany(x, us).length + x.obdlzniky.length, 0);
  blob.zaznam = [
    `Strany vykreslené ako obrázok (144 dpi): ${dok.strany.length}. Začiernené oblasti vpálené priamo do obrázka: ${oblasti}.`,
    "Nové PDF bez textovej vrstvy, metadát, komentárov, záložiek, príloh a formulárových polí."
  ];
  return blob;
}

/** Minimálny PDF z obrázkov JPEG – bez metadát. */
function zostavPdf(strany) {
  const enc = new TextEncoder();
  const casti = [];
  let dlzka = 0;
  const offsety = [];
  const pis = (x) => {
    const b = typeof x === "string" ? enc.encode(x) : x;
    casti.push(b);
    dlzka += b.length;
  };
  const obj = (n, telo) => {
    offsety[n] = dlzka;
    pis(`${n} 0 obj\n`);
    for (const t of [].concat(telo)) pis(t);
    pis("\nendobj\n");
  };
  pis("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");
  const n = strany.length;
  const kids = [];
  for (let i = 0; i < n; i++) kids.push(`${3 + i * 3} 0 R`);
  obj(1, "<< /Type /Catalog /Pages 2 0 R >>");
  obj(2, `<< /Type /Pages /Kids [${kids.join(" ")}] /Count ${n} >>`);
  strany.forEach((s, i) => {
    const po = 3 + i * 3;
    const w = s.sirka.toFixed(2);
    const h = s.vyska.toFixed(2);
    const obsah = `q ${w} 0 0 ${h} 0 0 cm /Im0 Do Q`;
    obj(po, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${w} ${h}] /Resources << /XObject << /Im0 ${po + 2} 0 R >> >> /Contents ${po + 1} 0 R >>`);
    obj(po + 1, [`<< /Length ${obsah.length} >>\nstream\n`, obsah, "\nendstream"]);
    obj(po + 2, [`<< /Type /XObject /Subtype /Image /Width ${s.px} /Height ${s.py} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${s.data.length} >>\nstream\n`, s.data, "\nendstream"]);
  });
  const xref = dlzka;
  const pocet = 3 + n * 3;
  let x = `xref\n0 ${pocet}\n0000000000 65535 f \n`;
  for (let i = 1; i < pocet; i++) x += String(offsety[i]).padStart(10, "0") + " 00000 n \n";
  pis(x);
  pis(`trailer\n<< /Size ${pocet} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  const out = new Uint8Array(dlzka);
  let o = 0;
  for (const c of casti) { out.set(c, o); o += c.length; }
  return out;
}

/**
 * Overí uložený súbor: znova ho prečíta a zistí, či v ňom neostal
 * niektorý zo začiernených údajov a či nemá skryté údaje.
 * @returns {Promise<{ok:boolean, spravy:string[]}>}
 */
export async function overVysledok(typ, blob, hodnoty) {
  const spravy = [];
  let text = "";
  let ok = true;
  if (typ === "pdf") {
    const pdfjs = await nacitajPdfjs();
    const pdf = await pdfjs.getDocument({ data: new Uint8Array(await blob.arrayBuffer()), isEvalSupported: false }).promise;
    let znakov = 0;
    for (let p = 1; p <= pdf.numPages; p++) {
      const tc = await (await pdf.getPage(p)).getTextContent();
      znakov += tc.items.reduce((a, it) => a + (it.str || "").trim().length, 0);
    }
    const meta = await pdf.getMetadata();
    const info = Object.entries(meta.info || {}).filter(([k, v]) => typeof v === "string" && v.trim() && !/^PDFFormatVersion$/.test(k));
    if (znakov === 0) spravy.push(`Uložené PDF neobsahuje žiadny text, ktorý by sa dal skopírovať alebo vyhľadať (${pdf.numPages} ${pdf.numPages === 1 ? "strana" : "strany"}).`);
    else { ok = false; spravy.push(`Pozor: uložené PDF obsahuje ${znakov} znakov textu.`); }
    if (!info.length && !meta.metadata) spravy.push("Uložené PDF nemá metadáta (autor, názov, program).");
    else { ok = false; spravy.push("Pozor: uložené PDF má metadáta: " + info.map(([k]) => k).join(", ")); }
    return { ok, spravy };
  }
  if (typ === "docx") {
    const subor = new File([blob], "kontrola.docx");
    const d = await nacitajDocx(subor);
    text = d.text;
    const zostalo = d.skryte.filter((x) => !/identifikátory relácií/.test(x));
    if (zostalo.length) { ok = false; spravy.push("Pozor: v súbore ostali skryté údaje: " + zostalo.join(", ") + "."); }
    else spravy.push("Uložený Word nemá autora, komentáre, sledované zmeny ani ďalšie skryté vlastnosti.");
    const nazvy = Object.keys(d.zip.files);
    if (nazvy.some((n) => /comments|people\.xml|customXml|embeddings/.test(n))) { ok = false; spravy.push("Pozor: v balíku ostali súbory s komentármi alebo vloženými dátami."); }
    // surový obsah všetkých XML častí (aj mimo viditeľného textu)
    let surovy = "";
    for (const n of nazvy) if (/\.(xml|rels)$/.test(n)) surovy += "\n" + (await d.zip.file(n).async("string"));
    text += "\n" + surovy.replace(/<[^>]+>/g, " ");
  } else {
    text = await blob.text();
  }
  const male = text.toLowerCase();
  const nasla = hodnoty.filter((h) => h.trim().length >= 3 && male.includes(h.trim().toLowerCase()));
  if (nasla.length) {
    ok = false;
    spravy.push("Pozor: v uloženom súbore sa ešte nachádza: " + nasla.slice(0, 5).map((h) => "„" + h + "“").join(", ") + (nasla.length > 5 ? " a ďalšie" : "") + ".");
  } else if (hodnoty.length) {
    spravy.push(`Žiadny z ${hodnoty.length} začiernených údajov sa v uloženom súbore už nenachádza (kontrolovaný bol aj skrytý obsah súboru).`);
  }
  return { ok, spravy };
}
