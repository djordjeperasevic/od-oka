// Brojevi na srpski način: 6.600.000 i 2,5

export function fmt(n: number, maxDecimals = 1): string {
  if (!isFinite(n)) return '—';
  const abs = Math.abs(n);
  let d = maxDecimals;
  if (abs >= 100) d = 0;
  else if (abs < 1) d = Math.max(maxDecimals, 3);
  const s = n.toLocaleString('sr-Latn-RS', { maximumFractionDigits: d, minimumFractionDigits: 0 });
  return s;
}

/** Kratko, za velike brojeve: 2,5 mil, 1,3 mlrd */
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
/** Ogromni brojevi kao 6,3·10¹⁹, da ne razvale raspored */
export function fmtSci(n: number): string {
  const e = Math.floor(Math.log10(Math.abs(n)));
  let m = Math.round((n / Math.pow(10, e)) * 10) / 10, ex = e;
  if (Math.abs(m) >= 10) { m /= 10; ex++; }
  return `${fmt(m, 1)}·10${String(ex).split('').map((c) => (c === '-' ? '⁻' : SUP[Number(c)])).join('')}`;
}

export function fmtShort(n: number): string {
  const a = Math.abs(n);
  if (a >= 1e15) return fmtSci(n);
  if (a >= 1e12) return fmt(n / 1e12, 1) + ' bil';
  if (a >= 1e9) return fmt(n / 1e9, 1) + ' mlrd';
  if (a >= 1e6) return fmt(n / 1e6, 1) + ' mil';
  return fmt(n);
}

export function fmtFactor(f: number): string {
  if (f >= 1e5) return fmtSci(f) + '×';
  return (f < 10 ? fmt(Math.round(f * 10) / 10, 1) : fmt(Math.round(f), 0)) + '×';
}

const SUFFIXES: [RegExp, number][] = [
  [/^(bilion(a)?|bil)$/, 1e12],
  [/^(milijard[aeiu]?|mlrd|mld|b)$/, 1e9],
  [/^(milion(a|i)?|mil|m|mn)$/, 1e6],
  [/^(hiljad[aeu]?|hilj|k|h)$/, 1e3],
];

/** Pretvara unos igrača u broj. Prima: 2.500.000 · 2,5 mil · 8k · 3 mlrd · 3e13 · 1 500 */
export function parseGuess(raw: string): number | null {
  let s = raw.trim().toLowerCase().replace(/\s+/g, ' ');
  if (!s) return null;
  let mult = 1;
  const m = s.match(/^([0-9.,\s e+-]+?)\s*([a-zčćšđž]+)\.?$/);
  if (m) {
    const word = m[2];
    const found = SUFFIXES.find(([re]) => re.test(word));
    if (!found) return null;
    mult = found[1];
    s = m[1].trim();
  }
  s = s.replace(/\s/g, '');
  if (/^\d+(\.\d+)?e[+-]?\d+$/.test(s)) return Number(s) * mult;
  let num: number;
  if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) {
    num = Number(s.replace(/\./g, '').replace(',', '.'));
  } else if (/^\d{1,3}(,\d{3})+$/.test(s) && mult === 1) {
    num = Number(s.replace(/,/g, '')); // 2,500,000 (engleski zapis)
  } else if (/^\d+([.,]\d*)?$/.test(s)) {
    num = Number(s.replace(',', '.'));
  } else if (/^[.,]\d+$/.test(s)) {
    num = Number('0' + s.replace(',', '.'));
  } else return null;
  const v = num * mult;
  return isFinite(v) ? v : null;
}

export const MAGNITUDES = ['jedinice', 'desetine', 'stotine', 'hiljade', 'milioni', 'milijarde'];

/** Indeks za od oka-metar (6 polja) */
export function magnitudeIndex(v: number | null): number | null {
  if (v === null || v <= 0) return null;
  if (v < 10) return 0;
  if (v < 100) return 1;
  if (v < 1000) return 2;
  if (v < 1e6) return 3;
  if (v < 1e9) return 4;
  return 5;
}

export function plural(n: number, one: string, few: string, many: string): string {
  const n10 = n % 10, n100 = n % 100;
  if (n10 === 1 && n100 !== 11) return one;
  if (n10 >= 2 && n10 <= 4 && (n100 < 12 || n100 > 14)) return few;
  return many;
}
