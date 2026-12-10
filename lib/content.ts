// Ocene, fore i titule — izvor: dokument „Od oka — ocene i fore”

export type Tier = 0 | 1 | 2 | 3;

export const TIERS = [
  { name: 'Inženjer', stamp: 'Inženjer!', range: 'promašaj do 1,5×', color: '#2E7D4F', dot: '#2E7D4F', banner: '#2E7D4F', ink: '#FFFDF8' },
  { name: 'Majstor od oka', stamp: 'Majstor od oka!', range: 'od 1,5× do 3×', color: '#E6B325', dot: '#E6B325', banner: '#F3C64B', ink: '#1D1F24' },
  { name: 'Komšija stručnjak', stamp: 'Komšija stručnjak!', range: 'od 3× do 10×', color: '#E07B2A', dot: '#E07B2A', banner: '#E07B2A', ink: '#1D1F24' },
  { name: 'Tetka sa Fejsbuka', stamp: 'Tetka sa Fejsbuka!', range: 'preko 10×', color: '#C4401F', dot: '#C4401F', banner: '#C4401F', ink: '#FFFDF8' },
] as const;

export function tierOf(factor: number): Tier {
  if (factor <= 1.5) return 0;
  if (factor <= 3) return 1;
  if (factor <= 10) return 2;
  return 3;
}

// Svaki nivo je lik: ko ovako procenjuje. Fore su ono što bi taj lik rekao ili uradio.
export const QUESTION_JOKES: string[][] = [
  ['Izmerio si, nisi procenio.', 'Ovo bi potpisao i statičar.', 'Kalkulator je danas bio višak.', 'Još dve decimale i postaješ dosadan.', 'Fermi bi ti dao da vodiš čas.'],
  ['Majstor ne meri, majstor zna. Otprilike.', 'Na pijaci bi ti ovo priznali.', '„Biće to to, gazda.” I skoro je bilo.', 'Dovoljno blizu da kažeš „pa to sam i rekao”.', 'Malo je falilo, ali se uklapa.'],
  ['Znao si o čemu pričaš, samo ne i koliko.', 'Broj cifara dobar, same cifre ne baš.', 'Sa terase bi ovo zvučalo vrlo ubedljivo.', 'Pravac dobar, adresa pogrešna.', 'Pogledaj računicu: jedan korak je pobegao.'],
  ['Pročitala negde, podelila odmah, proverila nikad.', 'Broj je napisan sa puno samopouzdanja.', 'Ovaj odgovor ide pravo u bisere dana.', 'Hrabro. Netačno, ali hrabro.', 'Pogledaj računicu ispod: tačno se vidi gde je nula iskočila.'],
];

export const DAY_TITLES = [
  'Danas si Inženjer',
  'Danas si Majstor od oka',
  'Danas si Komšija stručnjak',
  'Danas si Tetka sa Fejsbuka',
];

export const DAY_JOKES: string[][] = [
  ['U proseku si promašio manje od 1,5×. Ovo se ne procenjuje, ovo se meri.', 'Sva tri pitanja kao po nacrtu.', 'Danas te ni kalkulator ne bi ispravio.', 'Ovakav dan se deli bez objašnjenja.', 'Komšije će te zvati da im proceniš kuhinju.'],
  ['U proseku si bio unutar 3× od tačnog. Nisi merio, ali si znao.', 'Rekao si „otprilike” i bio u pravu.', 'Ovo je rezultat kojim se mirno hvališ za ručkom.', 'Još jedna preciznija pretpostavka i bio bi Inženjer.', 'Majstorski, od oka, bez metra.'],
  ['U proseku si promašio između 3× i 10×. Zvučalo je ubedljivo, a bilo je otprilike.', 'Znao si o koliko cifara se radi. To je pola posla.', 'Imao si mišljenje o svemu, a pola je bilo tačno.', 'Sutra proveri računice pre nego što objasniš celoj zgradi.', 'Još malo i postaješ Majstor od oka.'],
  ['U proseku si promašio više od 10×, za celu nulu ili više.', 'Brojke su danas išle po principu „čula sam negde”.', 'Podeli rezultat, ali uz napomenu „nisam proverila”.', 'Bar su biseri dana dobili materijal.', 'Ponoć donosi nova pitanja i čist list.'],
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
