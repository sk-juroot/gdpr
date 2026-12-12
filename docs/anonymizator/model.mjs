/*
 * Voliteľný jazykový model na rozpoznanie mien, miest a organizácií
 *
 * Model SlovakBERT NER (licencia MIT) prevedený do formátu ONNX
 * a skomprimovaný na 8 bitov. Súbory sa sťahujú len z adresy manuálu
 * (adresár anonymizator/model/), prehliadač si ich uloží do svojej
 * vyrovnávacej pamäte a ďalej beží bez internetu na procesore.
 * Text dokumentu sa nikam neposiela.
 */

const CACHE = "gdpr-anonymizator-model-v1";

let ZAKLAD = "";
let stav = null; // { session, tokenizer, ort, id2label }
let slov = 0;
export function posledneSlov() { return slov; }

export function nastavZaklad(url) { ZAKLAD = url; }

/** Zistí, či sú súbory modelu na tomto webe a aký je model veľký. */
export async function dostupnost() {
  try {
    const r = await fetch(ZAKLAD + "model/info.json", { cache: "no-cache" });
    if (!r.ok) return null;
    return await r.json();
  } catch (e) {
    return null;
  }
}

/** Je model už uložený v prehliadači? */
export async function jeUlozeny(info) {
  if (!("caches" in window)) return false;
  try {
    const c = await caches.open(CACHE);
    return !!(await c.match(ZAKLAD + "model/" + info.subor));
  } catch (e) {
    return false;
  }
}

/** Zmaže uložený model z prehliadača. */
export async function zmazUlozeny() {
  stav = null;
  if ("caches" in window) await caches.delete(CACHE);
}

async function stiahni(url, priebeh, zPamateFn) {
  let c = null;
  try { c = "caches" in window ? await caches.open(CACHE) : null; } catch (e) { c = null; }
  if (c) {
    const ulozene = await c.match(url);
    if (ulozene) { zPamateFn && zPamateFn(); return new Uint8Array(await ulozene.arrayBuffer()); }
  }
  const r = await fetch(url);
  if (!r.ok) throw new Error("Súbor modelu sa nepodarilo stiahnuť (" + r.status + ").");
  const spolu = +r.headers.get("Content-Length") || 0;
  const citac = r.body.getReader();
  const kusy = [];
  let mam = 0;
  for (;;) {
    const { done, value } = await citac.read();
    if (done) break;
    kusy.push(value);
    mam += value.length;
    priebeh && priebeh(mam, spolu);
  }
  const data = new Uint8Array(mam);
  let o = 0;
  for (const k of kusy) { data.set(k, o); o += k.length; }
  if (c) {
    try { await c.put(url, new Response(data, { headers: { "Content-Type": "application/octet-stream" } })); } catch (e) { /* bez uloženia */ }
  }
  return data;
}

/**
 * Načíta model (pri prvom použití ho stiahne).
 * @param {(mam:number, spolu:number)=>void} priebeh
 */
export async function nacitaj(info, priebeh) {
  if (stav) return Object.assign(stav, { zPamate: true });
  const ort = await import(ZAKLAD + "ort/ort.wasm.min.mjs");
  ort.env.wasm.wasmPaths = new URL(ZAKLAD + "ort/", location.href).href;
  ort.env.wasm.numThreads = 1;
  ort.env.wasm.proxy = false;
  const { Tokenizer } = await import(ZAKLAD + "lib/tokenizers.min.mjs");
  const [tokJson, tokCfg, cfg] = await Promise.all(
    ["tokenizer.json", "tokenizer_config.json", "config.json"].map((f) => fetch(ZAKLAD + "model/" + f).then((r) => r.json())));
  const tokenizer = new Tokenizer(tokJson, tokCfg);
  let zPamate = false;
  const data = await stiahni(ZAKLAD + "model/" + info.subor, priebeh, () => { zPamate = true; });
  const session = await ort.InferenceSession.create(data, { executionProviders: ["wasm"], graphOptimizationLevel: "all" });
  stav = { ort, session, tokenizer, id2label: cfg.id2label, bos: tokenizer.token_to_id("<s>"), eos: tokenizer.token_to_id("</s>") };
  return Object.assign({}, stav, { zPamate });
}

const TYPY = { PER: "osoba", OSOBA: "osoba", LOC: "miesto", LOKALITA: "miesto", ORG: "organizacia", "ORGANIZÁCIA": "organizacia" };

function typZoZnacky(z) {
  const m = /^([BI])-(.+)$/.exec(z || "");
  if (!m) return null;
  return { bi: m[1], typ: TYPY[m[2].toUpperCase()] || TYPY[m[2]] || null };
}

/**
 * Nájde mená, miesta a organizácie.
 * @param {string} text
 * @param {(hotovo:number)=>void} priebeh podiel 0–1
 */
export async function hladaj(text, priebeh) {
  const { ort, session, tokenizer, id2label, bos, eos } = stav;
  // slová s pozíciami v texte
  const slova = [];
  const re = /[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*|[^\s\p{L}\p{N}]/gu;
  let m;
  while ((m = re.exec(text))) {
    const medzera = m.index > 0 && /\s/.test(text[m.index - 1]);
    slova.push({ s: m[0], start: m.index, end: m.index + m[0].length, medzera });
  }
  slov = slova.length;
  const MAX = 500;
  const out = [];
  let i = 0;
  while (i < slova.length) {
    // poskladať úsek do 500 tokenov, ideálne na konci vety
    const tk = [];
    let dlzka = 1;
    let j = i;
    let posledneKoniecVety = -1;
    while (j < slova.length) {
      const w = slova[j];
      const t = tokenizer.encode((w.medzera && j !== i ? " " : "") + w.s, { add_special_tokens: false }).ids;
      if (dlzka + t.length + 1 > MAX) break;
      tk.push(t);
      dlzka += t.length;
      const dalsie = slova[j + 1];
      if (/^[.!?]$/.test(w.s) || (dalsie && /\n/.test(text.slice(w.end, dalsie.start)))) posledneKoniecVety = j;
      j++;
    }
    if (j === i) { i++; continue; } // jediné slovo dlhšie ako limit
    if (j < slova.length && posledneKoniecVety > i + 20) {
      tk.length = posledneKoniecVety - i + 1;
      j = posledneKoniecVety + 1;
    }
    const ids = [bos];
    const prve = [];
    for (const t of tk) {
      prve.push(ids.length);
      for (const x of t) ids.push(x);
    }
    ids.push(eos);
    const n = ids.length;
    const feeds = {
      input_ids: new ort.Tensor("int64", BigInt64Array.from(ids, (x) => BigInt(x)), [1, n]),
      attention_mask: new ort.Tensor("int64", new BigInt64Array(n).fill(1n), [1, n])
    };
    if (session.inputNames.includes("token_type_ids")) feeds.token_type_ids = new ort.Tensor("int64", new BigInt64Array(n), [1, n]);
    const res = await session.run(feeds);
    const logits = res[session.outputNames[0]];
    const L = logits.dims[2];
    const d = logits.data;
    let aktual = null;
    for (let k = 0; k < prve.length; k++) {
      const off = prve[k] * L;
      let best = 0;
      for (let c = 1; c < L; c++) if (d[off + c] > d[off + best]) best = c;
      const z = typZoZnacky(id2label[best] || id2label[String(best)]);
      const w = slova[i + k];
      if (z && z.typ && (z.bi === "B" || !aktual || aktual.kat !== z.typ)) {
        if (aktual) out.push(aktual);
        aktual = { start: w.start, end: w.end, kat: z.typ, zdroj: "model" };
      } else if (z && z.typ && aktual && aktual.kat === z.typ) {
        aktual.end = w.end;
      } else if (aktual) {
        out.push(aktual);
        aktual = null;
      }
    }
    if (aktual) out.push(aktual);
    i = j;
    priebeh && priebeh(i / slova.length);
    await new Promise((ok) => setTimeout(ok, 0)); // nechať stránku dýchať
  }
  for (const n of out) {
    // bez interpunkcie na okrajoch (napr. „. Jana Kováčová“)
    while (n.start < n.end && /[^\p{L}\p{N}]/u.test(text[n.start])) n.start++;
    while (n.end > n.start && /[^\p{L}\p{N}.]/u.test(text[n.end - 1])) n.end--;
    n.text = text.slice(n.start, n.end);
  }
  // jednopísmenové a čisto interpunkčné nálezy zahodiť
  return out.filter((n) => /\p{L}{2,}/u.test(n.text));
}
