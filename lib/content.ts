// Ocene, fore i titule — izvor: dokument „Od oka — ocene i fore”

export type Tier = 0 | 1 | 2 | 3;

export const TIERS = [
  { name: 'Pogodak', stamp: 'Pogodak!', range: 'promašaj do 1,5×', color: '#2E7D4F', dot: '#2E7D4F', banner: '#2E7D4F', ink: '#FFFDF8' },
  { name: 'Tu negde', stamp: 'Tu negde!', range: 'od 1,5× do 3×', color: '#E6B325', dot: '#E6B325', banner: '#F3C64B', ink: '#1D1F24' },
  { name: 'Dobar red veličine', stamp: 'Dobar red veličine!', range: 'od 3× do 10×', color: '#E07B2A', dot: '#E07B2A', banner: '#E07B2A', ink: '#1D1F24' },
  { name: 'Promašena nula', stamp: 'Promašena nula!', range: 'preko 10×', color: '#C4401F', dot: '#C4401F', banner: '#C4401F', ink: '#FFFDF8' },
] as const;

export function tierOf(factor: number): Tier {
  if (factor <= 1.5) return 0;
  if (factor <= 3) return 1;
  if (factor <= 10) return 2;
  return 3;
}

const ZERO_WORDS = ['', 'jedna', 'dve', 'tri', 'četiri', 'pet', 'šest', 'sedam', 'osam', 'devet'];

/** Natpis na pečatu posle pitanja. Za promašaj preko 10× kaže tačno koliko nula fali ili je višak. */
export function stampOf(tier: Tier, factor: number, direction: number): string {
  if (tier !== 3) return TIERS[tier].stamp;
  const n = Math.max(1, Math.floor(Math.log10(factor)));
  if (n === 1) return direction > 0 ? 'Nula viška!' : 'Fali jedna nula!';
  const w = ZERO_WORDS[n] ?? String(n);
  const few = n < 5;
  const cap = w.charAt(0).toUpperCase() + w.slice(1);
  return direction > 0 ? `${cap} ${few ? 'nule' : 'nula'} viška!` : `${few ? 'Fale' : 'Fali'} ${w} ${few ? 'nule' : 'nula'}!`;
}

export const QUESTION_JOKES: string[][] = [
  ['Ovo bi Fermi potpisao.', 'Računica od oka, rezultat kao sa vage.', 'Ni sa kalkulatorom ne bi bilo bliže.', 'Mirno možeš da kažeš da si znao.', 'Brojke su te danas slušale.'],
  ['Dovoljno blizu da kažeš „pa to sam i rekao”.', 'Na pijaci bi ti ovo priznali.', 'Jedna pretpostavka je malo lutala, ostale su držale pravac.', 'Za procenu od oka, ovo je odlična brojka.', 'Fermi bi klimnuo glavom.'],
  ['Broj cifara je dobar, same cifre još nisu.', 'Okvir je pogođen. U računici ispod vidi koji je korak pobegao.', 'Pravac dobar, adresa pogrešna.', 'Ovo je i dalje procena sa kojom može da se radi.', 'Između tebe i pogotka stoji jedna pretpostavka.'],
  ['Jedna pretpostavka je povukla ceo broj sa sobom.', 'Pogrešan red veličine, pravi entuzijazam.', 'Hrabro. Netačno, ali hrabro.', 'Ovaj odgovor ide pravo u bisere dana.', 'Pogledaj računicu ispod: tačno se vidi gde je nula iskočila.'],
];

export const DAY_TITLES = [
  'Kao baba so u sarmi: bez vage, a tačno',
  'Kao majstor: rekao sutra, došao prekosutra',
  'Kao „stižem za 5 minuta”, a stigao za pola sata',
  'Zvao desetoro na slavu, došlo 150',
];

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
