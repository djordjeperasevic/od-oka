// Sve vreme po Beogradu: nova pitanja u ponoć.

const TZ = 'Europe/Belgrade';
const MONTHS_SHORT = ['jan', 'feb', 'mar', 'apr', 'maj', 'jun', 'jul', 'avg', 'sep', 'okt', 'nov', 'dec'];
export const MONTHS = ['Januar', 'Februar', 'Mart', 'April', 'Maj', 'Jun', 'Jul', 'Avgust', 'Septembar', 'Oktobar', 'Novembar', 'Decembar'];
const MONTHS_GEN = ['januara', 'februara', 'marta', 'aprila', 'maja', 'juna', 'jula', 'avgusta', 'septembra', 'oktobra', 'novembra', 'decembra'];

/** Današnji datum u Beogradu kao YYYY-MM-DD */
export function todayBg(now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}

export function addDays(iso: string, n: number): string {
  const d = new Date(iso + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export function diffDays(a: string, b: string): number {
  return Math.round((Date.parse(a + 'T12:00:00Z') - Date.parse(b + 'T12:00:00Z')) / 86400000);
}

export function shortDate(iso: string): string {
  const [, m, d] = iso.split('-').map(Number);
  return `${d}. ${MONTHS_SHORT[m - 1]}`;
}

export function longDate(iso: string): string {
  const [, m, d] = iso.split('-').map(Number);
  return `${d}. ${MONTHS_GEN[m - 1]}`;
}

/** Milisekunde do sledeće ponoći po Beogradu */
export function msToMidnight(now = new Date()): number {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' })
    .formatToParts(now).reduce<Record<string, number>>((o, p) => { if (p.type !== 'literal') o[p.type] = Number(p.value); return o; }, {});
  const passed = (parts.hour * 3600 + parts.minute * 60 + parts.second) * 1000;
  return 86400000 - passed;
}

export function countdownText(ms: number): string {
  const min = Math.max(0, Math.floor(ms / 60000));
  const h = Math.floor(min / 60), m = min % 60;
  return h > 0 ? `${h} h ${m} min` : `${m} min`;
}

/** Ponedeljak = 0 */
export function weekdayIndex(iso: string): number {
  return (new Date(iso + 'T12:00:00Z').getUTCDay() + 6) % 7;
}
