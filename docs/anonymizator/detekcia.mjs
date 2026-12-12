/*
 * Vyhľadanie osobných údajov v texte – základ bez jazykového modelu
 *
 * Vzory (rodné čísla, e‑maily, telefóny, IBAN, doklady, adresy, dátumy
 * narodenia, IP adresy) a slovník mien. Výsledkom je zoznam nálezov
 * { start, end, text, kat, zdroj }, ktoré používateľ ešte skontroluje.
 * Všetko beží v prehliadači, text sa nikam neposiela.
 */
import { tvaryMien, DVOJZNACNE } from "./mena.mjs";

export const KATEGORIE = {
  osoba: { nazov: "Mená osôb", znacka: "OSOBA", zap: true },
  email: { nazov: "E‑mailové adresy", znacka: "E-MAIL", zap: true },
  telefon: { nazov: "Telefónne čísla", znacka: "TELEFÓN", zap: true },
  rc: { nazov: "Rodné čísla", znacka: "RODNÉ ČÍSLO", zap: true },
  narodenie: { nazov: "Dátumy narodenia", znacka: "DÁTUM NARODENIA", zap: true },
  ucet: { nazov: "Čísla účtov (IBAN)", znacka: "ÚČET", zap: true },
  doklad: { nazov: "Čísla dokladov", znacka: "DOKLAD", zap: true },
  adresa: { nazov: "Adresy", znacka: "ADRESA", zap: true },
  ip: { nazov: "IP adresy", znacka: "IP ADRESA", zap: true },
  datum: { nazov: "Ostatné dátumy", znacka: "DÁTUM", zap: false },
  miesto: { nazov: "Miesta (jazykový model)", znacka: "MIESTO", zap: true },
  organizacia: { nazov: "Organizácie (jazykový model)", znacka: "ORGANIZÁCIA", zap: false },
  rucne: { nazov: "Pridané ručne", znacka: "ZAČIERNENÉ", zap: true }
};

// Kategórie, ktoré hľadá základ bez modelu (zvyšné pridá model alebo človek)
export const ZAKLADNE = ["osoba", "email", "telefon", "rc", "narodenie", "ucet", "doklad", "adresa", "ip", "datum"];

const L = "\\p{Lu}";
const l = "\\p{Ll}";

/* ------------------------------------------------------------------ */
/* Kontroly platnosti                                                 */

function platneRodneCislo(cisla) {
  if (!/^\d{9,10}$/.test(cisla)) return false;
  const rr = +cisla.slice(0, 2);
  let mm = +cisla.slice(2, 4);
  const dd = +cisla.slice(4, 6);
  if (mm > 70) mm -= 70; else if (mm > 50) mm -= 50; else if (mm > 20) mm -= 20;
  if (mm < 1 || mm > 12 || dd < 1 || dd > 31) return false;
  if (cisla.length === 9) return rr < 54;
  const n = BigInt(cisla);
  if (n % 11n === 0n) return true;
  // výnimka pre čísla pred rokom 1986: zvyšok 10 a posledná číslica 0
  return (BigInt(cisla.slice(0, 9)) % 11n === 10n) && cisla[9] === "0";
}

function platnyIban(s) {
  const x = s.replace(/\s+/g, "").toUpperCase();
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{10,30}$/.test(x)) return false;
  const r = x.slice(4) + x.slice(0, 4);
  let zv = 0;
  for (const ch of r) {
    const v = /\d/.test(ch) ? ch : String(ch.charCodeAt(0) - 55);
    for (const d of v) zv = (zv * 10 + +d) % 97;
  }
  return zv === 1;
}

/* ------------------------------------------------------------------ */
/* Pomocné                                                            */

function kontextPred(text, i, dlzka) {
  return text.slice(Math.max(0, i - dlzka), i).toLowerCase();
}

function zaciatokVety(text, i) {
  const pred = text.slice(Math.max(0, i - 4), i);
  return i === 0 || /(^|[.!?…:"„“]\s*|\n\s*|^\s+)$/.test(pred) || /\n\s*[-–•*\d.)]*\s*$/.test(text.slice(Math.max(0, i - 8), i));
}

function pridajVzor(out, text, re, kat, overenie, skupina) {
  re.lastIndex = 0;
  let m;
  while ((m = re.exec(text))) {
    const g = skupina ? m[skupina] : m[0];
    if (!g) continue;
    const start = m.index + (skupina ? m[0].indexOf(g) : 0);
    if (overenie && !overenie(g, m, start)) continue;
    out.push({ start, end: start + g.length, text: g, kat, zdroj: "vzor" });
  }
}

/* ------------------------------------------------------------------ */
/* Vzory                                                              */

function hladajVzory(text) {
  const out = [];

  pridajVzor(out, text, /[\p{L}\p{N}._%+'-]+@[\p{L}\p{N}-]+(?:\.[\p{L}\p{N}-]+)*\.\p{L}{2,}/gu, "email");

  // rodné číslo: s lomkou vždy podozrivé, bez lomky len platné
  pridajVzor(out, text, /(?<![\d/]|\d[.,])(\d{6})\s?(\/)?\s?(\d{3,4})(?![\d/]|[.,]\d)/g, "rc", (g, m) => {
    const c = m[1] + m[3];
    if (m[2]) return /^\d{2}[0-35-8]\d[0-3]\d/.test(m[1]);
    return platneRodneCislo(c);
  });

  pridajVzor(out, text, /\b[A-Z]{2}\d{2}(?:[ ]?[A-Z0-9]{4}){2,7}(?:[ ]?[A-Z0-9]{1,4})?\b/g, "ucet", (g, m, i) =>
    platnyIban(g) || /iban|účet|účtu|č\.\s?ú\./.test(kontextPred(text, i, 20)));
  // staršie číslo účtu 000000-1234567890/0900, len pri slove účet
  pridajVzor(out, text, /(?<![\d/])(?:\d{1,6}-)?\d{2,10}\/\d{4}(?!\d)/g, "ucet", (g, m, i) =>
    /(účet|účtu|účte|č\.\s?ú\.|banka|banky|iban|bankové spojenie)/.test(kontextPred(text, i, 40)));

  // telefóny: medzinárodné (+421, 00421) a domáce (09xx, 02/…)
  pridajVzor(out, text, /(?<![\p{L}\p{N}+])(?:(?:\+|00)\s?\d{1,3}[\s ./-]?)?(?:\(?0?\d{1,4}\)?[\s ./-]?)(?:\d[\s ./-]?){5,9}\d(?![\p{L}\p{N}])/gu, "telefon", (g, m, i) => {
    const cisla = g.replace(/\D/g, "");
    const medz = /^(\+|00)/.test(g.trim());
    if (medz) return cisla.length >= 10 && cisla.length <= 15;
    if (!/^\(?0/.test(g)) return false;
    if (cisla.length < 9 || cisla.length > 10) return false;
    // vylúčiť dátumy typu 01.02.2024
    if (/^\d{1,2}\.\s?\d{1,2}\.\s?\d{2,4}$/.test(g.trim())) return false;
    return true;
  });

  // doklady: občiansky preukaz (2 písmená + 6 číslic), pas; len pri kľúčovom slove
  pridajVzor(out, text, /\b[A-Z]{1,2}\s?\d{6,8}\b/g, "doklad", (g, m, i) =>
    /(op|občiansk|preukaz|pas|doklad|č\. dokladu|totožnost)/.test(kontextPred(text, i, 40)));

  // IP adresy
  pridajVzor(out, text, /\b(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)\b/g, "ip");

  // dátumy: 1. 2. 1990, 1.2.1990, 1. februára 1990
  const MES = "januára|februára|marca|apríla|mája|júna|júla|augusta|septembra|októbra|novembra|decembra";
  const reDatum = new RegExp(`\\b\\d{1,2}\\.\\s?(?:\\d{1,2}\\.\\s?|(?:${MES})\\s)(?:19|20)\\d{2}\\b`, "gu");
  pridajVzor(out, text, reDatum, "datum", null);
  for (const n of out) {
    if (n.kat === "datum" && /(narod|nar\.|dátum nar|\*\s*$)/.test(kontextPred(text, n.start, 30))) n.kat = "narodenie";
  }

  // adresy
  hladajAdresy(text, out);
  return out;
}

function hladajAdresy(text, out) {
  // PSČ a obec: 811 08 Bratislava, 040 01 Košice‑Juh
  const rePsc = new RegExp(`(?<![\\d])\\d{3}[ \\u00a0]?\\d{2}[ \\u00a0]+${L}[${l}]+(?:(?:[ \\u00a0]+|-)(?:${L}[${l}]+|nad|pod|pri|\\d{1,2}))*`, "gu");
  // ulica s číslom: Mlynská dolina 12, Šafárikovo nám. 6, Hlavná 12/A
  const reUlica = new RegExp(
    `(?:\\b(?:ul\\.|ulica|ulici|nám\\.|námestie|námestí|trieda|cesta)\\s+)?` +
    `${L}[${l}]+(?:[ \\u00a0](?:${L}[${l}]+|nám\\.|ul\\.|dolina|námestie|nábrežie|cesta|trieda|ulica)){0,3}[ \\u00a0]\\d{1,4}(?:\\/\\d{1,4}[a-zA-Z]?|\\/[A-Z])?[a-zA-Z]?\\b`, "gu");
  const kluc = /(bytom|bydlisk|adres|trvalý pobyt|trvalého pobytu|sídl|ulica|ulici|ul\.|býva)/;
  const ulicaPripona = /(ská|cká|ná|ova|ovo|ho|ia|ie|ého|á|é|ová)$/;
  const nazvyVecne = /^(Kapitola|Tabuľka|Obrázok|Graf|Príloha|Článok|Strana|Bod|Odsek|Rok|Verzia|Krok|Otázka|Skupina|Trieda|Miestnosť|Číslo|Zákon|Vyhláška|Nariadenie)$/;
  let m;
  rePsc.lastIndex = 0;
  while ((m = rePsc.exec(text))) {
    out.push({ start: m.index, end: m.index + m[0].length, text: m[0], kat: "adresa", zdroj: "vzor" });
  }
  reUlica.lastIndex = 0;
  while ((m = reUlica.exec(text))) {
    const g = m[0];
    const prveSlovo = g.replace(/^(ul\.|ulica|ulici|nám\.|námestie|námestí|trieda|cesta)\s+/, "").split(/\s/)[0];
    if (nazvyVecne.test(prveSlovo)) continue;
    const slova = g.split(/\s+/);
    const nazov = slova.slice(0, -1).join(" ");
    const maKluc = kluc.test(kontextPred(text, m.index, 40)) || /^(ul\.|ulica|ulici|nám\.|námestie|námestí|trieda|cesta)\s/.test(g);
    const maLomku = /\d+\/\d+/.test(slova[slova.length - 1]);
    const vyzeraAkoUlica = ulicaPripona.test(slova[slova.length - 2] || "") || /nám\.|námestie|trieda|cesta|dolina|nábrežie/.test(nazov);
    if (!(maKluc || maLomku || vyzeraAkoUlica)) continue;
    // číslo za ulicou nesmie byť rok alebo dátum
    if (/\s(19|20)\d{2}$/.test(g) && !maKluc) continue;
    out.push({ start: m.index, end: m.index + g.length, text: g, kat: "adresa", zdroj: "vzor" });
  }
}

/* ------------------------------------------------------------------ */
/* Mená bez modelu                                                    */

const TITULY = "Bc|Mgr|Ing|MUDr|MVDr|MDDr|PhDr|RNDr|JUDr|PaedDr|ThDr|ThLic|PharmDr|PhMr|Dr|doc|prof|akad|arch|art";
const OSLOVENIA = "pán|pána|pánovi|pánom|páni|pani|slečna|slečny|slečne|slečnou|kolega|kolegu|kolegovi|kolegom|kolegyňa|kolegyne|kolegyni|kolegyňou|študent|študenta|študentovi|študentom|študentka|študentky|študentke|študentku|študentkou|respondent|respondenta|respondentka|respondentky|doktor|doktora|doktorka|docent|docenta|docentka|profesor|profesora|profesorka|riaditeľ|riaditeľa|riaditeľka|dekan|dekana|dekanka|vedúci|vedúca|vedúceho|vedúcej|menom|meno|priezvisko|priezviskom";
const PRIEZVISKO_PRIPONY = /(ová|ovej|ovú|ovou|ský|ského|skému|skom|ským|ská|skej|skú|skou|cký|ckého|ckému|ckom|ckým|cká|ckej|ckú|ckou|ák|áka|ákovi|ákom|ík|íka|íkovi|íkom|ek|ka|kovi|kom|ec|ca|covi|com|ič|iča|ičovi|ičom|uch|ucha|ár|ára|árovi|árom|ár|ny|ný|ného|nému|ným|nská|ová)$/;

const SLOVO = new RegExp(`${L}[${l}']+(?:-${L}[${l}']+)?`, "gu");

function jeVelke(s) { return /^\p{Lu}\p{Ll}/u.test(s); }

function hladajMena(text) {
  const out = [];
  const tvary = tvaryMien();
  const slova = [];
  let m;
  SLOVO.lastIndex = 0;
  while ((m = SLOVO.exec(text))) slova.push({ s: m[0], start: m.index, end: m.index + m[0].length });

  const susedia = (a, b) => b && /^[  ]+$/.test(text.slice(a.end, b.start)) && text.slice(a.end, b.start).length <= 2;
  const oznacene = new Set();

  function pridaj(i, j, zdroj) {
    // slová i..j vrátane, s prípadnými titulmi pred a za
    let start = slova[i].start;
    let end = slova[j].end;
    const pred = text.slice(Math.max(0, start - 40), start);
    const t = new RegExp(`((?:\\b(?:${TITULY})\\.\\s?)+)$`, "u").exec(pred);
    if (t) start -= t[1].length;
    const za = /^(,?\s?(?:PhD|CSc|DrSc|ArtD|MBA|LL\.M|MPH)\.?)+/u.exec(text.slice(end, end + 30));
    if (za) end += za[0].length;
    for (let k = i; k <= j; k++) oznacene.add(k);
    out.push({ start, end, text: text.slice(start, end), kat: "osoba", zdroj });
  }

  for (let i = 0; i < slova.length; i++) {
    if (oznacene.has(i)) continue;
    const w = slova[i];
    const zakl = tvary.get(w.s);
    const predText = text.slice(Math.max(0, w.start - 25), w.start);
    const poTitule = new RegExp(`\\b(?:${TITULY})\\.\\s?$`, "u").test(predText);
    const poOsloveni = new RegExp(`(?:^|[^\\p{L}])(?:${OSLOVENIA})\\s+$`, "iu").test(predText);

    if (zakl) {
      // krstné meno: pridaj susediace slová s veľkým písmenom (priezvisko)
      let j = i;
      while (j + 1 < slova.length && j - i < 2 && susedia(slova[j], slova[j + 1]) && jeVelke(slova[j + 1].s)) j++;
      let k = i;
      if (k > 0 && susedia(slova[k - 1], slova[k]) && !oznacene.has(k - 1) && !tvary.has(slova[k - 1].s)) {
        const p = slova[k - 1];
        const jeOslovenie = new RegExp(`^(?:${OSLOVENIA})$`, "iu").test(p.s);
        if (!jeOslovenie && (!zaciatokVety(text, p.start) || PRIEZVISKO_PRIPONY.test(p.s))) k--;
      }
      const viacSlov = j > i || k < i;
      if (!viacSlov && DVOJZNACNE.has(zakl) && !poTitule && !poOsloveni && zaciatokVety(text, w.start)) continue;
      pridaj(k, j, "slovník");
      i = j;
      continue;
    }

    if ((poTitule || poOsloveni) && jeVelke(w.s)) {
      let j = i;
      while (j + 1 < slova.length && j - i < 2 && susedia(slova[j], slova[j + 1]) && jeVelke(slova[j + 1].s)) j++;
      pridaj(i, j, "slovník");
      i = j;
      continue;
    }

    // samostatné priezvisko typu Kováčová, Novákovej (nie na začiatku vety)
    if (/(ová|ovej|ovú|ovou)$/.test(w.s) && !zaciatokVety(text, w.start) && w.s.length > 5) {
      let j = i;
      while (j + 1 < slova.length && j - i < 1 && susedia(slova[j], slova[j + 1]) && jeVelke(slova[j + 1].s)) j++;
      pridaj(i, j, "slovník");
      i = j;
    }
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Spájanie nálezov                                                   */

const PRIORITA = { rc: 9, email: 9, ucet: 9, ip: 8, telefon: 8, doklad: 8, narodenie: 7, datum: 6, adresa: 5, osoba: 4, miesto: 3, organizacia: 2, rucne: 10 };

/**
 * Odstráni prekryvy: pri kolízii ostane nález s vyššou prioritou,
 * pri rovnakej dlhší.
 */
export function zlucNalezy(nalezy) {
  const zor = nalezy.slice().sort((a, b) =>
    (PRIORITA[b.kat] || 0) - (PRIORITA[a.kat] || 0) || (b.end - b.start) - (a.end - a.start) || a.start - b.start);
  const prijate = [];
  for (const n of zor) {
    if (n.end <= n.start) continue;
    if (prijate.some((p) => p.start < n.end && n.start < p.end)) continue;
    prijate.push(n);
  }
  return prijate.sort((a, b) => a.start - b.start);
}

/**
 * Nájde osobné údaje v texte bez modelu.
 * @param {string} text
 * @returns {{start:number,end:number,text:string,kat:string,zdroj:string}[]}
 */
export function hladaj(text) {
  const vzory = hladajVzory(text);
  const mena = hladajMena(text).filter((n) => !vzory.some((v) => v.kat !== "adresa" && v.start < n.end && n.start < v.end));
  // adresa nesmie pohltiť meno (napr. „Ján Novák 12“) – prednosť má meno
  const adresy = vzory.filter((v) => v.kat === "adresa");
  const ostatne = vzory.filter((v) => v.kat !== "adresa");
  const adresyBezMien = adresy.filter((a) => !mena.some((n) => n.start < a.end && a.start < n.end) || /\d{3}\s?\d{2}/.test(a.text));
  const vsetko = zlucNalezy(ostatne.concat(mena, adresyBezMien));
  // ak sú tie isté mená v texte aj inde (napr. samotné priezvisko „Novák“), nájdi všetky výskyty
  return doplnVyskyty(text, vsetko);
}

/**
 * Ku každému nájdenému priezvisku (posledné slovo mena) dohľadá jeho
 * samostatné výskyty v texte, aby neostali neoznačené.
 */
function doplnVyskyty(text, nalezy) {
  const extra = [];
  const videne = new Set();
  for (const n of nalezy) {
    if (n.kat !== "osoba") continue;
    const slova = n.text.replace(/(,?\s?(PhD|CSc|DrSc|ArtD|MBA)\.?)+$/u, "").split(/\s+/).filter((s) => /^\p{Lu}\p{Ll}{2,}/u.test(s));
    if (slova.length < 2) continue;
    const priezvisko = slova[slova.length - 1];
    const kmen = priezvisko.replace(/(ová|ovej|ovú|ovou|ého|ému|om|ým|ovi|a|u|y|e|ou)$/u, "");
    if (kmen.length < 3 || videne.has(kmen)) continue;
    videne.add(kmen);
    const re = new RegExp(`(?<![\\p{L}])${kmen.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\p{Ll}{0,4}(?![\\p{L}])`, "gu");
    let m;
    while ((m = re.exec(text))) {
      extra.push({ start: m.index, end: m.index + m[0].length, text: m[0], kat: "osoba", zdroj: "slovník" });
    }
  }
  return zlucNalezy(nalezy.concat(extra));
}

/** Nájde všetky výskyty výrazu (bez ohľadu na veľkosť písmen). */
export function vsetkyVyskyty(text, vyraz, kat = "rucne") {
  const v = vyraz.trim();
  if (!v) return [];
  const re = new RegExp(v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+"), "giu");
  const out = [];
  let m;
  while ((m = re.exec(text))) {
    out.push({ start: m.index, end: m.index + m[0].length, text: m[0], kat, zdroj: "ručne" });
    if (m[0].length === 0) re.lastIndex++;
  }
  return out;
}
