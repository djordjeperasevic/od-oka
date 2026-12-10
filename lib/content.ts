import { fmtShort } from './format';
// Ocene, fore i titule — izvor: dokument „Od oka — ocene i fore”

export type Tier = 0 | 1 | 2 | 3;

export const TIERS = [
  { name: 'Pogodak', stamp: 'Pogodak!', range: 'promašaj do 1,5×', color: '#2E7D4F', dot: '#2E7D4F', banner: '#2E7D4F', ink: '#FFFDF8' },
  { name: 'Tu negde', stamp: 'Tu negde!', range: 'od 1,5× do 3×', color: '#E6B325', dot: '#E6B325', banner: '#F3C64B', ink: '#1D1F24' },
  { name: 'Dobar red veličine', stamp: 'Dobar red veličine!', range: 'od 3× do 10×', color: '#E07B2A', dot: '#E07B2A', banner: '#E07B2A', ink: '#1D1F24' },
  { name: 'Daleko', stamp: 'Daleko!', range: 'preko 10×', color: '#C4401F', dot: '#C4401F', banner: '#C4401F', ink: '#FFFDF8' },
] as const;

export function tierOf(factor: number): Tier {
  if (factor <= 1.5) return 0;
  if (factor <= 3) return 1;
  if (factor <= 10) return 2;
  return 3;
}

/**
 * Duhoviti naslovi u kontekstu: zavise od toga koliko si promašio I u kom smeru.
 * „Zvao desetoro, došlo 150” = rekao si premalo; „Spremio za 50, došlo petoro” = rekao si previše.
 * [nivo][0 = premalo, 1 = previše]
 */
const STAMPS: [string, string][] = [
  ['U rašlje!', 'U rašlje!'],
  ['Malo uštedeo!', 'Malo zabiberio!'],
  ['„Stižem za 5 minuta”!', 'Kao priča o ulovu!'],
  ['Zvao 10, došlo 150!', 'Spremio za 50, došlo 5!'],
];

/** Natpis na pečatu posle pitanja. */
export function stampOf(tier: Tier, _factor: number, direction: number): string {
  return STAMPS[tier][direction > 0 ? 1 : 0];
}

export const QUESTION_JOKES: string[][] = [
  ['Ovo bi Fermi potpisao.', 'Računica od oka, rezultat kao sa vage.', 'Ni sa kalkulatorom ne bi bilo bliže.', 'Mirno možeš da kažeš da si znao.', 'Brojke su te danas slušale.'],
  ['Dovoljno blizu da kažeš „pa to sam i rekao”.', 'Na pijaci bi ti ovo priznali.', 'Jedna pretpostavka je malo lutala, ostale su držale pravac.', 'Za procenu od oka, ovo je odlična brojka.', 'Fermi bi klimnuo glavom.'],
  ['Broj cifara je dobar, same cifre još nisu.', 'Okvir je pogođen. U računici ispod vidi koji je korak pobegao.', 'Pravac dobar, adresa pogrešna.', 'Ovo je i dalje procena sa kojom može da se radi.', 'Između tebe i pogotka stoji jedna pretpostavka.'],
  ['Jedna pretpostavka je povukla ceo broj sa sobom.', 'Pogrešan red veličine, pravi entuzijazam.', 'Hrabro. Netačno, ali hrabro.', 'Ovaj odgovor ide pravo u bisere dana.', 'Pogledaj računicu ispod: tačno se vidi gde je nula iskočila.'],
];

/**
 * Titula dana: jedna duhovita rečenica o najvećem promašaju dana, sa imenom pitanja,
 * da se vidi na šta se fora odnosi. [nivo][0 = premalo, 1 = previše]
 */
const DAY_LINES: [string, string][] = [
  ['', ''],
  ['Kao majstor: rekao sutra, došao prekosutra.', 'Malo naduvano, kao cena na buvljaku.'],
  ['Kao „stižem za 5 minuta”, a stigao za pola sata.', 'Kao ribolovac kad priča o ulovu.'],
  ['Kao da si zvao desetoro na slavu, a došlo 150.', 'Kao da si spremio za 50 gostiju, a došlo petoro.'],
];
const DAY_LINES_NEUTRAL = ['', 'Tu negde, ali ne baš.', 'Pravac dobar, adresa pogrešna.', 'Nule su otišle svojim putem.'];

/** Titula dana iz redova: najveći promašaj, imenovan, sa forom koja odgovara smeru. */
export function dayTitle(rows: { factor: number; tier: Tier; short_title: string; direction?: number; guess?: number; answer?: number; unit?: string }[]): string {
  const worst = rows.reduce((w, r) => (r.factor > w.factor ? r : w), rows[0]);
  if (!worst || worst.tier === 0) return 'Sva tri pitanja u rašlje. Ovo se deli bez objašnjenja.';
  const line = worst.direction === undefined || worst.direction === 0
    ? DAY_LINES_NEUTRAL[worst.tier]
    : DAY_LINES[worst.tier][worst.direction > 0 ? 1 : 0];
  if (worst.guess === undefined || worst.answer === undefined) return `${worst.short_title}: ${line}`;
  // npr. „Malina za izvoz: rekao si 500, a tačno je 28,5 mlrd malina. Kao da si zvao desetoro na slavu, a došlo 150.”
  return `${worst.short_title}: rekao si ${fmtShort(worst.guess)}, a tačno je ${fmtShort(worst.answer)}${worst.unit ? ` ${worst.unit}` : ""}. ${line}`;
}

export const DAY_JOKES: string[][] = [
  ['U proseku si promašio manje od 1,5×. To se zove osećaj za brojke.', 'Danas si procenjivao kao da imaš vagu u oku.', 'Ovakav dan se deli bez objašnjenja.', 'Bliže od ovoga se ne procenjuje, samo meri.', 'Fermi bi ti danas dao da vodiš čas.'],
  ['U proseku si bio unutar 3× od tačnog. Za procenu od oka, to je dobro.', 'Pretpostavke su držale pravac, samo su malo zaokruživale.', 'Ovo je rezultat kojim se mirno hvališ za ručkom.', 'Dovoljno blizu da tvoje „otprilike” ima težinu.', 'Još jedna preciznija pretpostavka i bio bi u dlaku.'],
  ['U proseku si promašio između 3× i 10×. Broj cifara je tvoj, same cifre nisu.', 'Okvir je bio dobar. Sutra proveri svaki korak računice.', 'Pogledaj računice: obično jedan korak napravi najveću razliku.', 'Znao si o koliko cifara se radi. To je pola posla.', 'Solidna osnova. Sutra samo stegni pretpostavke.'],
  ['U proseku si promašio više od 10×, odnosno za celu nulu.', 'Danas je bar jedna nula otišla svojim putem.', 'Računice tačno pokazuju gde je nula iskočila.', 'Bar su biseri dana dobili materijal.', 'Ponoć donosi nova pitanja i čist list.'],
];

export const PEARL_KINDS = {
  over: {
    title: 'Dodao nule za svaki slučaj',
    color: '#E07B2A',
    word: 'previše',
    jokes: ['Ovo nije procena, ovo je želja.', 'Nule su besplatne, pa što ne bi.', 'Kalkulator je ovde odustao.', 'Ko pita, ne skita. Ko dodaje nule, skita.', 'Optimizam na kvadrat. Ili na kub.'],
  },
  under: {
    title: 'Štedi na brojkama',
    color: '#F3C64B',
    word: 'premalo',
    jokes: ['Skromnost je vrlina, ali ne u ovoj igri.', 'Štedi na brojkama kao na struji u januaru.', 'Mali broj, velika hrabrost.', 'Brojke su na popustu, a ovaj je uzeo najmanju.', 'Kao da je brojao samo svoju ulicu.'],
  },
} as const;

export const EMOJIS = [
  { key: 'smeh', char: '😂', label: 'Smešno' },
  { key: 'sok', char: '🤯', label: 'Šok' },
  { key: 'facepalm', char: '🤦', label: 'Facepalm' },
  { key: 'aplauz', char: '👏', label: 'Aplauz' },
] as const;
export type EmojiKey = (typeof EMOJIS)[number]['key'];

/** Stabilan izbor iz liste (isti igrač, isto pitanje → ista fora; različita pitanja → rotacija) */
export function pick<T>(list: readonly T[], seed: string): T {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  return list[Math.abs(h) % list.length];
}

/** Precizna rečenica o promašaju */
export function missSentence(factor: number, direction: number): { pre: string; bold: string; post: string } {
  if (direction === 0 || factor < 1.005) return { pre: 'Pogodio si ', bold: 'tačno u dlaku', post: '.' };
  const word = direction > 0 ? 'veća' : 'manja';
  if (factor < 1.1) {
    const pct = Math.max(1, Math.round((factor - 1) * 100));
    return { pre: 'Tvoja procena je ', bold: `samo ${pct}% ${word}`, post: ' od tačnog odgovora.' };
  }
  const f = factor < 10 ? (Math.round(factor * 10) / 10).toLocaleString('sr-Latn-RS') : Math.round(factor).toLocaleString('sr-Latn-RS');
  return { pre: 'Tvoja procena je ', bold: `${f} puta ${word}`, post: ' od tačnog odgovora.' };
}

export const PERIOD_LABEL = { week: 'nedeljno', month: 'mesečno', season: 'sezona' } as const;
