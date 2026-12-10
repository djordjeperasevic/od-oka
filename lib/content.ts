// Ocene, fore i titule — izvor: dokument „Od oka — ocene i fore”

export type Tier = 0 | 1 | 2 | 3;

export const TIERS = [
  { name: 'Pogodak', who: 'Inženjer', stamp: 'Pogodak!', range: 'promašaj do 1,5×', color: '#2E7D4F', dot: '#2E7D4F', banner: '#2E7D4F', ink: '#FFFDF8' },
  { name: 'Blizu', who: 'Majstor od oka', stamp: 'Blizu!', range: 'od 1,5× do 3×', color: '#E6B325', dot: '#E6B325', banner: '#F3C64B', ink: '#1D1F24' },
  { name: 'Promašaj', who: 'Komšija stručnjak', stamp: 'Promašaj!', range: 'od 3× do 10×', color: '#E07B2A', dot: '#E07B2A', banner: '#E07B2A', ink: '#1D1F24' },
  { name: 'Daleko', who: 'Tetka sa Fejsbuka', stamp: 'Daleko!', range: 'preko 10×', color: '#C4401F', dot: '#C4401F', banner: '#C4401F', ink: '#FFFDF8' },
] as const;

export function tierOf(factor: number): Tier {
  if (factor <= 1.5) return 0;
  if (factor <= 3) return 1;
  if (factor <= 10) return 2;
  return 3;
}

// Prvo jasan rezultat (Pogodak / Blizu / Promašaj / Daleko), pa lik kao objašnjenje:
// „Ovako procenjuje Tetka sa Fejsbuka: pročitala negde, podelila odmah, proverila nikad.”
// Lik se nikad ne pojavljuje sam, uvek uz „ovako procenjuje” / „procenjivao si kao”.
export const QUESTION_JOKES: string[][] = [
  ['meri dvaput, procenjuje jednom.', 'kalkulator nosi samo za ukras.', 'ne kaže „otprilike” ni kad bi smeo.', 'ima rezervni metar i u kolima.', 'brojke ga slušaju.'],
  ['ne meri, nego zna. Otprilike.', '„biće to to, gazda”, i skoro bude.', 'metar mu stoji u kutiji, nije mu ni trebao.', 'malo omaši, ali se sve uklopi.', 'na pijaci bi mu ovo priznali.'],
  ['zna o čemu priča, samo ne i koliko.', 'sa terase zvuči vrlo ubedljivo.', 'broj cifara pogodi, same cifre ne.', 'ima mišljenje o svemu, a pola je tačno.', 'pravac dobar, adresa pogrešna.'],
  ['pročitala negde, podelila odmah, proverila nikad.', 'piše broj sa puno samopouzdanja.', 'čula je od jedne žene da je baš tako.', 'nule dodaje i briše po osećaju.', 'kaže „to svi znaju”, a ne zna niko.'],
];

/** Rečenica ispod pečata: lik uvek dolazi sa objašnjenjem. */
export function questionJoke(tier: Tier, seed: string): string {
  return `Ovako procenjuje ${TIERS[tier].who}: ${pick(QUESTION_JOKES[tier], seed)}`;
}

export const DAY_TITLES = [
  'Danas si procenjivao kao Inženjer',
  'Danas si procenjivao kao Majstor od oka',
  'Danas si procenjivao kao Komšija stručnjak',
  'Danas si procenjivao kao Tetka sa Fejsbuka',
];

export const DAY_JOKES: string[][] = [
  ['Ovo se ne procenjuje, ovo se meri.', 'Sva tri pitanja kao po nacrtu.', 'Danas te ni kalkulator ne bi ispravio.', 'Ovakav dan se deli bez objašnjenja.', 'Komšije će te zvati da im proceniš kuhinju.'],
  ['Nisi merio, ali si znao.', 'Rekao si „otprilike” i bio u pravu.', 'Ovo je rezultat kojim se mirno hvališ za ručkom.', 'Još jedna preciznija pretpostavka i bio bi pogodak.', 'Majstorski, od oka, bez metra.'],
  ['Zvučalo je ubedljivo, a bilo je otprilike.', 'Znao si o koliko cifara se radi. To je pola posla.', 'Imao si mišljenje o svemu, a pola je bilo tačno.', 'Sutra proveri računice pre nego što objasniš celoj zgradi.', 'Sutra samo stegni jednu pretpostavku.'],
  ['Danas je bar jedna nula otišla svojim putem.', 'Brojke su danas išle po principu „čula sam negde”.', 'Podeli rezultat, ali uz napomenu „nisam proverila”.', 'Bar su biseri dana dobili materijal.', 'Ponoć donosi nova pitanja i čist list.'],
];

const DAY_FACTS = [
  'U proseku si promašio manje od 1,5×.',
  'U proseku si bio unutar 3× od tačnog.',
  'U proseku si promašio između 3× i 10×.',
  'U proseku si promašio više od 10×, za celu nulu ili više.',
];

/** Rečenica ispod titule dana: prvo jasna činjenica, pa fora. */
export function dayJoke(tier: Tier, seed: string): string {
  return `${DAY_FACTS[tier]} ${pick(DAY_JOKES[tier], seed)}`;
}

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
