/*
 * Slovník krstných mien pre anonymizačný nástroj
 *
 * Mená zo slovenského kalendára a najčastejšie domácke podoby. Tvary
 * v pádoch (Jana, Jany, Janou; Peter, Petra, Petrovi) sa tvoria
 * automaticky, takže v zozname stačí základný tvar.
 */

const MUZSKE = `Adam Adolf Adrián Alan Albert Albín Aleš Alexander Alexej Alfonz Alfréd
Alojz Ambróz Andrej Anton Arnold Arpád Augustín Aurel Bartolomej Benedikt Benjamín
Bernard Blahoslav Blažej Bohdan Bohumil Bohumír Bohuslav Boleslav Bonifác Boris
Branislav Bruno Bystrík Ctibor Cyprián Cyril Dalibor Daniel Dávid Denis Dezider Dionýz
Dobroslav Dominik Drahomír Dušan Edmund Eduard Eduard Elemír Emanuel Emil Erik Ernest
Ervín Eugen Fedor Ferdinand Filip Florián František Fridrich Gabriel Gašpar Gejza Gregor
Gustáv Henrich Hubert Hugo Ignác Igor Imrich Ivan Izidor Jakub Ján Jarolím Jaromír
Jaroslav Jerguš Jozef Juraj Július Kamil Karol Kazimír Klement Koloman Konštantín
Kornel Kristián Krištof Ladislav Leonard Leopold Levoslav Libor Ľubomír Ľubor Ľuboš
Ľudomil Ľudovít Lukáš Marcel Marek Marián Mário Martin Matej Matúš Maximilián Medard
Metod Michal Mikuláš Milan Miloslav Miloš Miroslav Mojmír Móric Nikolaj Norbert Oldřich
Oliver Ondrej Oskar Oto Pankrác Patrik Pavol Peter Pravoslav Prokop Radomír Radoslav
Radovan Radúz Rastislav René Richard Róbert Roland Roman Rudolf Samuel Sebastián
Sergej Servác Severín Silvester Slavomír Stanislav Svätopluk Svetozár Šimon Štefan
Tadeáš Teodor Tibor Tichomír Timotej Tomáš Urban Václav Valentín Valér Vasil Vavrinec
Vendelín Viktor Viliam Vincent Vladimír Vladislav Vlastimil Vojtech Vratislav Vladimír
Zdenko Zoltán Žigmund Matias Sebastian Tobiáš Jonáš Alex Oliver Leo Teo Nikolas Lucas
Šimon Hugo Dušan Jaroslav Patrik Dominik Kristián Rastislav Stanislav Ľubomír Marcel
Erik Mário Igor Vladimír`;

const ZENSKE = `Adela Adriána Agáta Agnesa Alena Alexandra Alica Alžbeta Amália Anabela Anastázia
Andrea Anežka Angela Anna Antónia Aurélia Barbora Beáta Berta Bianka Blanka Blažena
Bohdana Bohumila Bohuslava Božena Brigita Dagmara Dana Daniela Darina Denisa Diana
Dobromila Dominika Dorota Drahomíra Drahoslava Edita Ela Elena Eleonóra Eliška Ema
Emília Erika Estera Eugénia Eva Filoména Františka Gabriela Galina Gertrúda Gizela
Hana Hedviga Helena Henrieta Hermína Ida Ivana Iveta Irena Jana Jarmila Jaroslava
Jolana Jozefína Judita Júlia Juliana Justína Kamila Karolína Katarína Klára Klaudia
Kristína Kvetoslava Laura Lea Lenka Lívia Liliana Lucia Ľubica Ľubomíra Ľudmila Ľudmila
Lujza Lýdia Magdaléna Malvína Marcela Margita Mária Marianna Marta Martina Matilda
Melánia Michaela Milada Milena Miloslava Miriama Miroslava Monika Nadežda Natália
Nataša Nikola Nina Nora Oľga Olívia Otília Patrícia Paulína Petra Petronela Radka
Radoslava Regína Renáta Rozália Romana Ružena Sabína Sandra Sára Silvia Simona Sláva
Slávka Soňa Stanislava Stela Svetlana Šarlota Štefánia Tamara Tatiana Terézia Timea
Uršuľa Valéria Vanda Vanesa Veronika Viktória Viola Vladimíra Vlasta Xénia Zdenka
Zita Zlatica Zora Zuzana Žaneta Žofia Ema Sofia Nela Natália Nina Viktória Rebeka
Laura Lucia Adela Dorota Karin Ingrid Dagmar Miriam Ester Ruth Edit Mariana Kristína`;

const DOMACKE = `Janko Jožko Jožo Ďuro Paľo Peťo Miro Mišo Maťo Tomi Fero Ferko Štefo Laco Lacko
Vlado Dušo Rasťo Braňo Ľubo Marťo Ondro Majo Jano Jaro Robo Rišo Stano Paťo Adamko
Zuzka Janka Katka Evka Majka Miška Lucka Danka Hanka Ivka Maja Mirka Peťka Paľka
Betka Anička Marienka Zuzanka Veronka Dominika Simonka Jarka Vierka Ľubka Táňa`;

// Mená, ktoré sú zároveň bežným slovom. Za meno sa považujú len vtedy,
// keď stoja pri priezvisku alebo oslovení.
export const DVOJZNACNE = new Set([
  "Viera", "Ruža", "Sláva", "Zora", "Nora", "Vlasta", "Urban", "Ester", "Bohdana", "Zlatica"
]);
// Samostatne stojace sa označia len vtedy, ak nie sú na začiatku vety
// („Viera v pokrok…“ sa neoznačí, „pani Viera“ áno).

function zoznam(s) {
  return Array.from(new Set(s.split(/\s+/).filter(Boolean)));
}

/** Vytvorí pádové tvary mužského mena. */
function tvaryMuzske(m) {
  const out = new Set([m]);
  const pridaj = (kmen) => {
    for (const k of ["a", "ovi", "om", "e", "u"]) out.add(kmen + k);
  };
  if (/o$/.test(m)) {
    // Janko, Jožo, Oto → Janka, Jožovi, Otom
    const k = m.slice(0, -1);
    for (const x of ["a", "ovi", "om"]) out.add(k + x);
  } else if (/a$/.test(m)) {
    // Nikola, Jožka
    const k = m.slice(0, -1);
    for (const x of ["u", "y", "ovi", "om", "ou"]) out.add(k + x);
  } else if (/[ie]$/.test(m)) {
    // René
    for (const x of ["ho", "mu", "m"]) out.add(m + x);
  } else {
    pridaj(m);
    // vypadávanie samohlásky: Peter → Petra, Pavol → Pavla, Marek → Marka
    const r = /^(.*[^aeiouyáéíóúý])([eo])([lrkcn])$/i.exec(m);
    if (r) pridaj(r[1] + r[3]);
  }
  return out;
}

/** Vytvorí pádové tvary ženského mena. */
function tvaryZenske(m) {
  const out = new Set([m]);
  if (/ia$/.test(m)) {
    const k = m.slice(0, -1); // Mári
    for (const x of ["e", "i", "u", "ou"]) out.add(k + x);
  } else if (/a$/.test(m)) {
    const k = m.slice(0, -1);
    for (const x of ["y", "e", "u", "ou", "i"]) out.add(k + x);
    // Ľubica → Ľubice, Zlatica → Zlatice (už pokryté „e“)
  }
  return out;
}

let cache = null;

/**
 * Mapa tvar → základný tvar pre všetky mená.
 * @returns {Map<string,string>}
 */
export function tvaryMien() {
  if (cache) return cache;
  cache = new Map();
  for (const m of zoznam(MUZSKE)) for (const t of tvaryMuzske(m)) if (!cache.has(t)) cache.set(t, m);
  for (const m of zoznam(ZENSKE)) for (const t of tvaryZenske(m)) if (!cache.has(t)) cache.set(t, m);
  for (const m of zoznam(DOMACKE)) {
    const tv = /a$/.test(m) ? tvaryZenske(m) : tvaryMuzske(m);
    for (const t of tv) if (!cache.has(t)) cache.set(t, m);
  }
  // Tvary, ktoré sú bežnými slovami, vynecháme úplne.
  for (const w of ["Jane", "Ivane", "Marte", "Dane", "Hane", "Ide", "Ele", "Nore", "Nine",
    "Leu", "Teu", "Roma", "Romu", "Romom", "Mila", "Edite", "Vasile", "Sáre", "Lee", "Leou",
    "Viole", "Zore", "Urbanu", "Matu", "Eriku", "Borisu", "Saru", "Hugu"]) {
    cache.delete(w);
  }
  return cache;
}
