/*
 * Náhľad dokumentu Word „ako vo Worde“
 *
 * Vykreslí odseky, nadpisy, zoznamy, tabuľky, tučné a šikmé písmo,
 * obrázky, hlavičky a päty z tých istých uzlov, z ktorých nástroj berie
 * text. Každý kúsok textu nesie svoju pozíciu (data-o), takže kliknutie
 * aj označenie myšou v náhľade presne zodpovedá tomu, čo sa začierni.
 */

const W = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";
const R = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
const A = "http://schemas.openxmlformats.org/drawingml/2006/main";
const WP = "http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing";

function h(tag, cls) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  return e;
}

function dieta(e, meno) {
  for (let c = e.firstChild; c; c = c.nextSibling) if (c.nodeType === 1 && c.namespaceURI === W && c.localName === meno) return c;
  return null;
}

function hodnota(e, meno) {
  const c = e && dieta(e, meno);
  if (!c) return null;
  const v = c.getAttributeNS(W, "val");
  return v === null ? true : v;
}

function zap(v) { return v === true || (v && v !== "false" && v !== "0" && v !== "none"); }

async function obrazkyCasti(dok, cast) {
  const rels = cast.replace(/^(.*\/)?([^/]+)$/, (m, d, f) => (d || "") + "_rels/" + f + ".rels");
  const out = new Map();
  const subor = dok.zip.file(rels);
  if (!subor) return out;
  const d = new DOMParser().parseFromString(await subor.async("string"), "application/xml");
  for (const r of Array.from(d.getElementsByTagName("Relationship"))) {
    if (!/\/image$/.test(r.getAttribute("Type") || "") || r.getAttribute("TargetMode") === "External") continue;
    const ciel = ("word/" + r.getAttribute("Target")).replace(/\/[^/]+\/\.\.\//g, "/");
    const f = dok.zip.file(ciel);
    if (!f || !/\.(png|jpe?g|gif|bmp|webp)$/i.test(ciel)) continue;
    const typ = /\.png$/i.test(ciel) ? "image/png" : /\.gif$/i.test(ciel) ? "image/gif" : "image/jpeg";
    out.set(r.getAttribute("Id"), URL.createObjectURL(new Blob([await f.async("uint8array")], { type: typ })));
  }
  return out;
}

/**
 * Vykreslí .docx do kontajnera.
 * @param {object} dok dokument z nacitajDocx
 * @param {HTMLElement} kam
 * @param {(seg, kusy:HTMLElement)=>void} textSegmentu vloží text segmentu (s označeniami)
 */
export async function vykresliDocx(dok, kam, textSegmentu) {
  const segPodlaUzla = new Map(dok.segmenty.map((s) => [s.uzol, s]));
  const strana = h("div", "ga-docx-strana");
  kam.append(strana);

  const casti = Object.keys(dok.dom);
  const hlavicky = casti.filter((n) => /header\d*\.xml$/.test(n));
  const paty = casti.filter((n) => /footer\d*\.xml$/.test(n));
  const poznamky = casti.filter((n) => /(footnotes|endnotes)\.xml$/.test(n));

  async function cast(n, cls) {
    const obr = await obrazkyCasti(dok, n);
    const obal = h("div", cls);
    const koren = dok.dom[n].documentElement;
    const telo = n === "word/document.xml" ? (koren.getElementsByTagNameNS(W, "body")[0] || koren) : koren;
    bloky(telo, obal, obr);
    return obal;
  }

  function bloky(e, kam, obr) {
    const zoznamCisla = {};
    for (let c = e.firstChild; c; c = c.nextSibling) {
      if (c.nodeType !== 1) continue;
      if (c.namespaceURI !== W) continue;
      const m = c.localName;
      if (m === "p") kam.append(odsek(c, obr, zoznamCisla));
      else if (m === "tbl") kam.append(tabulka(c, obr));
      else if (m === "sdt") { const o = dieta(c, "sdtContent"); if (o) bloky(o, kam, obr); }
      else if (m === "footnote" || m === "endnote") {
        if (+c.getAttributeNS(W, "id") > 0) { const d = h("div", "ga-docx-poznamka"); bloky(c, d, obr); kam.append(d); }
      } else if (m === "customXml" || m === "ins" || m === "moveTo") bloky(c, kam, obr);
    }
  }

  function odsek(p, obr, zoznamCisla) {
    const pPr = dieta(p, "pPr");
    const styl = String(hodnota(pPr, "pStyle") || "");
    let tag = "p";
    const nad = /^(heading|nadpis)\s?(\d)$/i.exec(styl) || /^(Heading|Nadpis)(\d)/.exec(styl);
    if (nad) tag = "h" + Math.min(6, +nad[2] + 1);
    else if (/^(Title|Nzov|Názov)$/i.test(styl)) tag = "h1";
    const e = h(tag, "ga-docx-p");
    const jc = hodnota(pPr, "jc");
    if (jc === "center") e.style.textAlign = "center";
    else if (jc === "right" || jc === "end") e.style.textAlign = "right";
    else if (jc === "both" || jc === "distribute") e.style.textAlign = "justify";
    const ind = pPr && dieta(pPr, "ind");
    if (ind) {
      const l = +(ind.getAttributeNS(W, "left") || ind.getAttributeNS(W, "start") || 0);
      if (l) e.style.marginLeft = (l / 20) + "pt";
    }
    const num = pPr && dieta(pPr, "numPr");
    if (num || /List|Zoznam/i.test(styl)) {
      e.classList.add("ga-docx-li");
      const uroven = +(hodnota(num, "ilvl") || 0);
      e.style.marginLeft = (1.5 + uroven * 1.5) + "em";
    }
    obsah(p, e, obr, {});
    if (!e.textContent.trim() && !e.querySelector("img")) e.append(document.createElement("br"));
    return e;
  }

  function obsah(e, kam, obr, format) {
    for (let c = e.firstChild; c; c = c.nextSibling) {
      if (c.nodeType !== 1) continue;
      if (c.namespaceURI !== W) {
        // obrázky a textové polia (DrawingML) – hľadať vnútri
        if (c.localName === "AlternateContent") {
          const vol = Array.from(c.children).find((x) => x.localName === "Choice") || c.firstElementChild;
          if (vol) obsah(vol, kam, obr, format);
        }
        continue;
      }
      const m = c.localName;
      if (m === "r") beh(c, kam, obr);
      else if (m === "hyperlink" || m === "ins" || m === "moveTo" || m === "smartTag" || m === "fldSimple" || m === "customXml" || m === "dir" || m === "bdo") {
        const o = m === "hyperlink" ? h("span", "ga-docx-odkaz") : kam;
        obsah(c, o, obr, format);
        if (o !== kam) kam.append(o);
      } else if (m === "sdt") { const o = dieta(c, "sdtContent"); if (o) obsah(o, kam, obr, format); }
    }
  }

  function beh(r, kam, obr) {
    const rPr = dieta(r, "rPr");
    let ciel = kam;
    const stylovy = h("span");
    let maStyl = false;
    if (rPr) {
      if (zap(hodnota(rPr, "b"))) { stylovy.style.fontWeight = "700"; maStyl = true; }
      if (zap(hodnota(rPr, "i"))) { stylovy.style.fontStyle = "italic"; maStyl = true; }
      if (zap(hodnota(rPr, "u"))) { stylovy.style.textDecoration = "underline"; maStyl = true; }
      if (zap(hodnota(rPr, "strike"))) { stylovy.style.textDecoration = "line-through"; maStyl = true; }
      const sz = hodnota(rPr, "sz");
      if (sz && sz !== true) { stylovy.style.fontSize = Math.max(7, Math.min(28, +sz / 2)) + "pt"; maStyl = true; }
      if (zap(hodnota(rPr, "vanish"))) { stylovy.className = "ga-docx-skryty"; stylovy.title = "Skrytý text (vo Worde nie je vidieť, ale v súbore je)"; maStyl = true; }
      const va = hodnota(rPr, "vertAlign");
      if (va === "superscript" || va === "subscript") { stylovy.style.verticalAlign = va === "superscript" ? "super" : "sub"; stylovy.style.fontSize = "0.75em"; maStyl = true; }
    }
    if (maStyl) { kam.append(stylovy); ciel = stylovy; }
    for (let c = r.firstChild; c; c = c.nextSibling) {
      if (c.nodeType !== 1) continue;
      const m = c.localName;
      if (c.namespaceURI === W && m === "t") {
        const seg = segPodlaUzla.get(c);
        if (seg) textSegmentu(seg, ciel);
      } else if (c.namespaceURI === W && m === "tab") ciel.append(h("span", "ga-docx-tab"));
      else if (c.namespaceURI === W && (m === "br" || m === "cr")) ciel.append(document.createElement("br"));
      else if (c.namespaceURI === W && (m === "drawing" || m === "pict")) obrazok(c, ciel, obr);
      else if (m === "AlternateContent") {
        const vol = Array.from(c.children).find((x) => x.localName === "Choice") || c.firstElementChild;
        if (vol) for (const d of Array.from(vol.children)) obrazok(d, ciel, obr);
      }
    }
  }

  function obrazok(e, kam, obr) {
    // textové polia v kresbe
    for (const t of Array.from(e.getElementsByTagNameNS(W, "txbxContent"))) {
      const d = h("div", "ga-docx-pole");
      bloky(t, d, obr);
      kam.append(d);
    }
    const blip = e.getElementsByTagNameNS(A, "blip")[0];
    const id = blip ? blip.getAttributeNS(R, "embed") : (e.getElementsByTagName("v:imagedata")[0] || { getAttribute: () => null }).getAttribute("r:id");
    const url = id && obr.get(id);
    if (!url) return;
    const img = h("img", "ga-docx-img");
    img.src = url;
    const docPr = e.getElementsByTagNameNS(WP, "docPr")[0];
    img.alt = (docPr && (docPr.getAttribute("descr") || docPr.getAttribute("title"))) || "Obrázok z dokumentu";
    const ext = e.getElementsByTagNameNS(WP, "extent")[0];
    if (ext) img.style.width = Math.round(+ext.getAttribute("cx") / 9525) + "px";
    kam.append(img);
  }

  function tabulka(t, obr) {
    const tab = h("table", "ga-docx-tab-tabulka");
    for (const tr of Array.from(t.children).filter((x) => x.localName === "tr")) {
      const riadok = h("tr");
      for (const tc of Array.from(tr.children).filter((x) => x.localName === "tc" || x.localName === "sdt")) {
        const bunka = h("td");
        const tcPr = dieta(tc, "tcPr");
        const span = tcPr && hodnota(tcPr, "gridSpan");
        if (span && span !== true) bunka.colSpan = +span;
        bloky(tc.localName === "sdt" ? (dieta(tc, "sdtContent") || tc) : tc, bunka, obr);
        riadok.append(bunka);
      }
      tab.append(riadok);
    }
    const obal = h("div", "ga-docx-tabulka-obal");
    obal.append(tab);
    return obal;
  }

  for (const n of hlavicky) {
    const c = await cast(n, "ga-docx-hlavicka");
    if (c.textContent.trim() || c.querySelector("img")) { c.setAttribute("data-popis", "Hlavička"); strana.append(c); }
  }
  if (dok.dom["word/document.xml"]) strana.append(await cast("word/document.xml", "ga-docx-telo"));
  for (const n of poznamky) {
    const c = await cast(n, "ga-docx-poznamky");
    if (c.textContent.trim()) { c.setAttribute("data-popis", "Poznámky pod čiarou"); strana.append(c); }
  }
  for (const n of paty) {
    const c = await cast(n, "ga-docx-pata");
    if (c.textContent.trim() || c.querySelector("img")) { c.setAttribute("data-popis", "Päta"); strana.append(c); }
  }
}
