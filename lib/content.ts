// Ocene, fore i titule — izvor: dokument „Od oka — ocene i fore”

export type Tier = 0 | 1 | 2 | 3;

export const TIERS = [
  { name: 'Pogodak', stamp: 'Pogodak!', range: 'promašaj do 1,5×', color: '#2E7D4F', dot: '#2E7D4F', banner: '#2E7D4F', ink: '#FFFDF8' },
  { name: 'Tu negde', stamp: 'Tu negde!', range: 'od 1,5× do 3×', color: '#E6B325', dot: '#E6B325', banner: '#F3C64B', ink: '#1D1F24' },
  { name: 'Promašio stanicu', stamp: 'Promašio stanicu!', range: 'od 3× do 10×', color: '#E07B2A', dot: '#E07B2A', banner: '#E07B2A', ink: '#1D1F24' },
  { name: 'Ode u Surčin', stamp: 'Ode u Surčin!', range: 'preko 10×', color: '#C4401F', dot: '#C4401F', banner: '#C4401F', ink: '#FFFDF8' },
] as const;

export function tierOf(factor: number): Tier {
  if (factor <= 1.5) return 0;
  if (factor <= 3) return 1;
  if (factor <= 10) return 2;
  return 3;
}

export const QUESTION_JOKES: string[][] = [
  ['Ti si ovo izmerio, ne procenio.', 'Ajnštajn iz komšiluka.', 'Pogodio kao baba brašno — bez vage.', 'Kao da si brojao jedan po jedan.', 'Oko sokolovo.'],
  ['Nije pogodak, ali bi te baba pohvalila.', 'Za majstora — dovoljno precizno.', 'Kao kad kažeš „stižem za pet minuta” i stigneš za deset.', 'Na pijaci bi ti ovo priznali.', "Blizu, al' nema cigare."],
  ['Zadremao si u busu i produžio par stanica.', 'Kao kad majstor kaže: gotovo do petka.', 'Pravac dobar, adresa pogrešna.', 'Kao bus u špicu: stiže, ali ne kad treba.', 'Ni navigacija ne bi ovo spasla.'],
  ['Ovo nije procena, ovo je želja.', 'Pogrešan red veličine, pravi entuzijazam.', 'Krenuo si peške, završio u avionu.', 'Ovaj odgovor ide pravo u bisere dana.', 'Hrabro. Netačno, ali hrabro.'],
];

export const DAY_TITLES = [
  'Pogodio od oka, kao da si merio',
  'Tu negde, sasvim pristojno',
  'Promašio stanicu, ali si u pravom autobusu',
  'Ode u Surčin, pravo na pistu',
];

export const DAY_JOKES: string[][] = [
  ['Danas si bio živi kalkulator.', 'Tri pitanja, nula panike.', 'Komšije već pitaju za savet.', 'Dan za pamćenje — i za skrinšot.', 'Oko te danas nije prevarilo.'],
  ['Solidan dan, bez velikih iznenađenja.', 'Nije savršeno, ali je pošteno.', 'Dan kao topla pogača — dobar, ne savršen.', 'Bio si blizu, sva tri puta otprilike.', 'Prosečno? Ne. Pristojno? Da.'],
  ['Krenuo si dobro, pa produžio dve stanice.', 'Jedno pitanje te je odvezlo na okretnicu.', 'Vozio si po osećaju, a osećaj je kasnio.', 'Polazak na vreme, dolazak — kako kad.', 'Sutra nova linija, nova šansa.'],
  ['Danas si leteo, ali ne na pravu destinaciju.', 'Pasoš spakovan, odgovori nisu.', 'Bar su biseri dana zahvalni.', 'Danas brojke nisu bile tvoj teren.', 'Ponoć donosi nova pitanja. I oproštaj.'],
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
