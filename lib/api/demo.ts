// Demo režim: sve u pregledaču, ostali igrači su izmišljeni (ali dosledni iz dana u dan).
// Uključuje se sam kad nema Supabase podešavanja.
import questionsData from '@/data/questions.json';
import { tierOf, type EmojiKey, type Tier } from '../content';
import { addDays, diffDays, todayBg, weekdayIndex } from '../date';
import type { Api, ArchiveMonth, Day, DaySummary, LeagueDetail, LeagueSummary, Leaderboard, Me, Pearls, Period, Reveal, Stats } from './types';

type Q = { day: number; position: number; category: string; short_title: string; question: string; subtitle: string; unit: string; answer: number; steps: string[]; source: string; credit?: string };
const QS = questionsData as Q[];
const CYCLE = Math.max(...QS.map((q) => q.day));
const KEY = 'odoka.demo.v1';

interface Ans { guess: number; factor: number; direction: number; points: number; tier: Tier; is_replay: boolean; date: string }
interface DemoLeague { id: string; name: string; code: string; period: Period; include_before: boolean; show_pearls: boolean; owner: boolean; created: string; members: string[] }
interface State {
  userId: string; nickname: string; public: boolean; reminder: boolean; isAnon: boolean; email: string | null;
  plus: boolean; created: string; launch: string;
  answers: Record<string, Ans>; reactions: Record<string, EmojiKey>; leagues: DemoLeague[];
}

const NAMES = ['Odokativni Mile', 'Kalkulator iz Kraljeva', 'tetka_smilja', 'Zemunka', 'MerimOkom', 'Pera Palidrvce', 'Jovana N.', 'Šef', 'Lala sa Liman', 'Nišlija u Beogradu', 'Čačak_Čačak', 'Baba Ruža', 'Profesor Baltazar', 'Lepi Mića', 'Gile sa Dorćola', 'Užička kosa'];

function rng(seed: string) {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) { h = Math.imul(h ^ seed.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  let a = h >>> 0;
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function normal(r: () => number) { return Math.sqrt(-2 * Math.log(r() || 1e-9)) * Math.cos(2 * Math.PI * r()); }
function pointsOf(f: number) {
  const l = Math.log10(Math.max(f, 1)), l2 = Math.log10(2);
  if (l <= l2) return Math.round(100 - (15 * l) / l2);
  if (l <= 1) return Math.round(85 - (35 * (l - l2)) / (1 - l2));
  if (l <= 2) return Math.round(50 - 50 * (l - 1));
  return 0;
}
/** Promašaj izmišljenog igrača i na pitanju q */
function fakeFactor(i: number, qid: string) { const r = rng(qid + ':' + i); return Math.exp(Math.abs(normal(r)) * (1.0 + (i % 7) * 0.12)); }
const FAKE_N = 400;
/** Grupa procene po log10(procena/tačno): 0 = 100× manje … 4 = pogodak … 8 = 100× više */
export function spreadBucket(guess: number, answer: number) {
  const l = Math.log10(guess / answer);
  if (l <= -2) return 0; if (l <= -1) return 1; if (l <= -0.4771) return 2; if (l < -0.1761) return 3;
  if (l <= 0.1761) return 4; if (l < 0.4771) return 5; if (l < 1) return 6; if (l < 2) return 7; return 8;
}
function playersOn(date: string) { return 1800 + Math.floor(rng('n' + date)() * 1400); }
const wait = <T,>(v: T) => new Promise<T>((r) => setTimeout(() => r(v), 120));

export class DemoApi implements Api {
  readonly demo = true;
  private s!: State;

  private load() {
    try { const raw = localStorage.getItem(KEY); if (raw) { this.s = JSON.parse(raw); return; } } catch { /* novo */ }
    const today = todayBg();
    this.s = { userId: 'demo-' + Math.random().toString(36).slice(2, 10), nickname: 'Odokativni Zemunac 42', public: true, reminder: false, isAnon: true, email: null, plus: false, created: today, launch: addDays(today, -CYCLE), answers: {}, reactions: {}, leagues: [] };
    this.save();
  }
  private save() { localStorage.setItem(KEY, JSON.stringify(this.s)); }
  private today() { return todayBg(); }
  private dayNumber(d: string) { return diffDays(d, this.s.launch) + 1; }
  private questionsOn(date: string) {
    const n = diffDays(date, this.s.launch);
    if (n < 0) return [];
    const day = (n % CYCLE) + 1;
    return QS.filter((q) => q.day === day).sort((a, b) => a.position - b.position).map((q) => ({ ...q, id: `${date}_${q.position}`, date }));
  }
  private q(id: string) { const [date] = id.split('_'); return this.questionsOn(date).find((x) => x.id === id) ?? null; }
  private myDay(date: string) { return Object.entries(this.s.answers).filter(([, a]) => a.date === date); }
  private complete(date: string, liveOnly = true) { const a = this.myDay(date); return a.length === 3 && (!liveOnly || a.every(([, x]) => !x.is_replay)); }
  private fakeDayPoints(i: number, date: string) { return this.questionsOn(date).reduce((s, q) => s + pointsOf(fakeFactor(i, q.id)), 0); }
  private streak() {
    let d = this.today(); if (!this.complete(d)) d = addDays(d, -1);
    let n = 0; while (this.complete(d)) { n++; d = addDays(d, -1); } return n;
  }

  async init() { this.load(); return this.me(); }
  async me(): Promise<Me> {
    const days = [...new Set(Object.values(this.s.answers).filter((a) => !a.is_replay).map((a) => a.date))].filter((d) => this.complete(d));
    const pts = days.map((d) => this.myDay(d).reduce((s, [, a]) => s + a.points, 0));
    return wait({
      id: this.s.userId, nickname: this.s.nickname, public_leaderboard: this.s.public, email_reminder: this.s.reminder,
      is_plus: this.s.plus, plus_until: null, is_anon: this.s.isAnon, email: this.s.email, device_secret: 'demo', created_at: this.s.created,
      first_play: days.sort()[0] ?? null, streak: this.streak(), avg_points: pts.length ? Math.round(pts.reduce((a, b) => a + b, 0) / pts.length) : 0,
      leagues: this.s.leagues.length, today: this.today(), day_number: this.dayNumber(this.today()),
    });
  }

  async getDay(date?: string): Promise<Day> {
    const d = date ?? this.today();
    if (d > this.today()) throw new Error('Taj dan još nije stigao.');
    return wait({ date: d, day_number: this.dayNumber(d), today: this.today(), questions: this.questionsOn(d).map((q) => ({ id: q.id, position: q.position, category: q.category, short_title: q.short_title, question: q.question, subtitle: q.subtitle || null, unit: q.unit, credit: q.credit ?? null, answered: !!this.s.answers[q.id] })) });
  }

  async submit(qid: string, guess: number): Promise<Reveal> {
    const q = this.q(qid); if (!q) throw new Error('Nema tog pitanja.');
    if (!(guess > 0)) throw new Error('Procena mora biti broj veći od nule.');
    const t = this.today();
    if (q.date > t) throw new Error('Taj dan još nije stigao.');
    let replay = false;
    if (q.date < t) {
      replay = true;
      if (this.s.isAnon) throw new Error('Arhiva je samo za prijavljene igrače.');
      const yFree = q.date === addDays(t, -1) && !this.myDay(q.date).some(([, a]) => !a.is_replay);
      if (!this.s.plus && !yFree) throw new Error('Ovaj dan je deo arhive Od oka+.');
    }
    if (!this.s.answers[qid]) {
      const f = Math.max(guess / q.answer, q.answer / guess);
      this.s.answers[qid] = { guess, factor: f, direction: Math.sign(guess - q.answer), points: pointsOf(f), tier: tierOf(f), is_replay: replay, date: q.date };
      this.save();
    }
    return (await this.reveal(qid))!;
  }

  async reveal(qid: string): Promise<Reveal | null> {
    const a = this.s.answers[qid]; const q = this.q(qid);
    if (!a || !q) return wait(null);
    let worse = 0; const spread = Array(9).fill(0);
    for (let i = 0; i < FAKE_N; i++) {
      const f = fakeFactor(i, qid); if (f > a.factor) worse++;
      const dir = rng('d' + qid + i)() < 0.55 ? -1 : 1;
      spread[spreadBucket(q.answer * Math.pow(f, dir), q.answer)]++;
    }
    const scale = playersOn(q.date) / FAKE_N;
    return wait({ question_id: qid, position: q.position, play_date: q.date, question: q.question, short_title: q.short_title, unit: q.unit, answer: q.answer, steps: q.steps, source: q.source || null, guess: a.guess, factor: a.factor, direction: a.direction, points: a.points, tier: a.tier, is_replay: a.is_replay, percentile: Math.round((100 * worse) / FAKE_N), players: playersOn(q.date), spread: spread.map((n) => Math.round(n * scale)), my_spread: spreadBucket(a.guess, q.answer) });
  }

  async daySummary(date?: string): Promise<DaySummary | null> {
    const d = date ?? this.today(); const mine = this.myDay(d);
    if (mine.length < 3) return wait(null);
    const pts = mine.reduce((s, [, a]) => s + a.points, 0);
    const geo = Math.exp(mine.reduce((s, [, a]) => s + Math.log(a.factor), 0) / 3);
    const edges = [1.5, 2, 3, 5, 10, 20, 30];
    const bucket = (g: number) => { const i = edges.findIndex((e) => g <= e); return i === -1 ? 7 : i; };
    const hist = Array(8).fill(0); let below = 0;
    const qs = this.questionsOn(d);
    for (let i = 0; i < FAKE_N; i++) {
      const fs = qs.map((q) => fakeFactor(i, q.id));
      const p = fs.reduce((s, f) => s + pointsOf(f), 0);
      if (p < pts) below++;
      hist[bucket(Math.exp(fs.reduce((s, f) => s + Math.log(f), 0) / 3))]++;
    }
    const players = playersOn(d);
    const scale = players / FAKE_N;
    return wait({
      date: d, day_number: this.dayNumber(d), points: pts, geo_factor: geo, tier: tierOf(geo), is_replay: mine.some(([, a]) => a.is_replay),
      percentile: Math.round((100 * below) / FAKE_N), players, histogram: hist.map((h) => Math.round(h * scale)), my_bucket: bucket(geo),
      rows: mine.map(([id, a]) => { const q = this.q(id)!; return { position: q.position, short_title: q.short_title, factor: a.factor, tier: a.tier, points: a.points, question_id: id }; }).sort((x, y) => x.position - y.position),
    });
  }

  async leaderboard(scope: 'today' | 'week'): Promise<Leaderboard> {
    const t = this.today();
    const from = scope === 'week' ? addDays(t, -weekdayIndex(t)) : t;
    const dates: string[] = []; for (let d = from; d <= t; d = addDays(d, 1)) dates.push(d);
    const fake = Array.from({ length: 120 }, (_, i) => dates.reduce((s, d) => s + this.fakeDayPoints(i, d), 0)).sort((a, b) => b - a);
    const mineAns = Object.values(this.s.answers).filter((a) => !a.is_replay && dates.includes(a.date));
    const myPts = mineAns.reduce((s, a) => s + a.points, 0);
    const players = playersOn(t) * (scope === 'week' ? 2 : 1) + 1; // + ti
    const top = fake.slice(0, 5).map((p, i) => ({ rank: i + 1, nickname: NAMES[i], points: p, me: false }));
    const better = fake.filter((p) => p > myPts).length;
    return wait({ scope, players, top, me: mineAns.length ? { rank: Math.min(players, Math.max(1, Math.round((better / fake.length) * (players - 1)) + 1)), points: myPts } : null });
  }

  async pearls(date?: string): Promise<Pearls> {
    const d = date ?? this.today();
    if (d === this.today() && this.myDay(d).length < 3) return wait({ locked: true });
    const qs = this.questionsOn(d); if (!qs.length) return wait({ locked: false, items: [] });
    const r = rng('pearl' + d);
    const qo = qs[Math.floor(r() * 3)], qu = qs[Math.floor(r() * 3)];
    const fo = Math.round(5000 + r() * 40000), fu = Math.round(80 + r() * 400);
    const mk = (kind: 'over' | 'under', q: typeof qo, f: number) => {
      const id = `${d}_${kind}`; const rr = rng(id);
      const counts = { smeh: Math.floor(rr() * 400), sok: Math.floor(rr() * 120), facepalm: Math.floor(rr() * 140), aplauz: Math.floor(rr() * 30) } as Record<EmojiKey, number>;
      const mine = this.s.reactions[id] ?? null; if (mine) counts[mine]++;
      return { answer_id: id, kind, guess: kind === 'over' ? q.answer * f : q.answer / f, answer: q.answer, factor: f, short_title: q.short_title, unit: q.unit, counts, mine };
    };
    return wait({ locked: false, items: [mk('over', qo, fo), mk('under', qu, fu)] });
  }

  async react(id: string, emoji: EmojiKey | null) { if (emoji) this.s.reactions[id] = emoji; else delete this.s.reactions[id]; this.save(); }

  async archive(year: number, month: number): Promise<ArchiveMonth> {
    const t = this.today(); const days = [];
    const last = new Date(Date.UTC(year, month, 0)).getUTCDate();
    for (let i = 1; i <= last; i++) {
      const d = `${year}-${String(month).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
      const mine = this.myDay(d);
      const geo = mine.length === 3 ? Math.exp(mine.reduce((s, [, a]) => s + Math.log(a.factor), 0) / 3) : null;
      days.push({ date: d, day_number: this.dayNumber(d), has_questions: d >= this.s.launch, answered: mine.length, tier: geo ? tierOf(geo) : null });
    }
    const y = addDays(t, -1);
    return wait({ year, month, today: t, launch_date: this.s.launch, is_plus: this.s.plus, is_anon: this.s.isAnon, yesterday_free: !this.s.isAnon && !this.s.plus && !this.myDay(y).some(([, a]) => !a.is_replay), days });
  }

  async stats(): Promise<Stats> {
    const all = Object.values(this.s.answers);
    const dates = [...new Set(all.map((a) => a.date))].sort();
    const full = dates.filter((d) => this.myDay(d).length === 3);
    const pts = (d: string) => this.myDay(d).reduce((s, [, a]) => s + a.points, 0);
    let best = 0, cur = 0, prev: string | null = null;
    for (const d of full.filter((x) => this.complete(x))) { cur = prev && diffDays(d, prev) === 1 ? cur + 1 : 1; best = Math.max(best, cur); prev = d; }
    const bestDay = full.slice().sort((a, b) => pts(b) - pts(a))[0];
    const t = this.today();
    return wait({
      first_play: dates[0] ?? null, questions: all.length, days_played: full.length, days_possible: dates[0] ? diffDays(t, dates[0]) + 1 : 0,
      streak: this.streak(), best_streak: best, avg_points: full.length ? Math.round(full.reduce((s, d) => s + pts(d), 0) / full.length) : null,
      best_day: bestDay ? { points: pts(bestDay), date: bestDay, day_number: this.dayNumber(bestDay) } : null,
      tiers: [0, 1, 2, 3].map((k) => all.filter((a) => a.tier === k).length) as Stats['tiers'],
      last14: Array.from({ length: 14 }, (_, i) => { const d = addDays(t, i - 13); return { date: d, points: this.myDay(d).length === 3 ? pts(d) : null }; }),
    });
  }

  async updateProfile(p: { nickname?: string; public_leaderboard?: boolean; email_reminder?: boolean }) {
    if (p.nickname !== undefined) { const n = p.nickname.trim(); if (n.length < 2 || n.length > 30) throw new Error('Nadimak mora imati od 2 do 30 znakova.'); this.s.nickname = n; }
    if (p.public_leaderboard !== undefined) this.s.public = p.public_leaderboard;
    if (p.email_reminder !== undefined) this.s.reminder = p.email_reminder;
    this.save(); return this.me();
  }
  async signInEmail(email: string) { this.s.isAnon = false; this.s.email = email; this.save(); await wait(0); }
  async providers() { return { google: true, apple: false }; }
  async signInOAuth(provider: 'google' | 'apple') { this.s.isAnon = false; this.s.email = provider === 'google' ? 'igrac@gmail.com' : 'igrac@icloud.com'; this.save(); location.href = '/?prijava=1'; }
  async signOut() { this.s.isAnon = true; this.s.email = null; this.s.plus = false; this.save(); }
  async deleteAccount() { localStorage.removeItem(KEY); this.load(); }
  async exportData() { return { ...this.s, napomena: 'Demo režim: podaci postoje samo u ovom pregledaču.' }; }
  async subscribe() { if (this.s.isAnon) throw new Error('Prvo napravi nalog.'); this.s.plus = true; this.save(); }

  private leagueRows(l: DemoLeague, from: string, to: string) {
    const ids = l.members;
    const rows = ids.map((name, i) => {
      let p = 0; for (let d = from; d <= to; d = addDays(d, 1)) p += this.fakeDayPoints(50 + i * 7 + l.code.length, d);
      return { nickname: name, points: p, me: false, played_today: rng(l.id + name + to)() > 0.3, user_id: name };
    });
    let mp = 0; for (const a of Object.values(this.s.answers)) if (!a.is_replay && a.date >= from && a.date <= to) mp += a.points;
    rows.push({ nickname: this.s.nickname, points: mp, me: true, played_today: this.myDay(this.today()).some(([, a]) => !a.is_replay), user_id: this.s.userId });
    rows.sort((a, b) => b.points - a.points);
    return rows.map((r) => ({ ...r, rank: 1 + rows.filter((x) => x.points > r.points).length }));
  }
  private windowStart(l: DemoLeague) {
    const t = this.today();
    if (l.period === 'week') return addDays(t, -weekdayIndex(t));
    if (l.period === 'month') return t.slice(0, 8) + '01';
    return l.created;
  }

  async myLeagues(): Promise<LeagueSummary[]> {
    const me = this.myDay(this.today()).some(([, a]) => !a.is_replay);
    return wait(this.s.leagues.map((l) => {
      const rows = this.leagueRows(l, this.windowStart(l), this.today());
      return { id: l.id, name: l.name, period: l.period, code: l.code, members: rows.length, played_today: rows.filter((r) => r.played_today).length, me_played: me, standings: rows.map((r) => ({ nickname: r.nickname, points: r.points, me: r.me })) };
    }));
  }

  async createLeague(p: { name: string; period: Period; include_before: boolean; show_pearls: boolean }) {
    if (this.s.isAnon) throw new Error('Za lige ti treba nalog.');
    if (!this.s.plus && this.s.leagues.some((l) => l.owner)) throw new Error('Besplatno možeš da imaš jednu ligu. Sa Od oka+ neograničeno.');
    const words = ['MIRIJEVO', 'KARABURMA', 'DORCOL', 'ZVEZDARA', 'BANJICA', 'VRACAR', 'ZEMUN', 'LIMAN'];
    const code = words[Math.floor(Math.random() * words.length)] + (1 + Math.floor(Math.random() * 98));
    const l: DemoLeague = { id: 'l' + Date.now(), name: p.name.trim(), code, period: p.period, include_before: p.include_before, show_pearls: p.show_pearls, owner: true, created: this.today(), members: NAMES.slice(2, 5) };
    this.s.leagues.push(l); this.save(); return { id: l.id, code };
  }
  async joinLeague(code: string) {
    if (this.s.isAnon) throw new Error('Za lige ti treba nalog.');
    const c = code.trim().toUpperCase(); if (c.length < 3) throw new Error('Nema lige sa tim kodom.');
    const ex = this.s.leagues.find((l) => l.code === c); if (ex) return { id: ex.id, already: true };
    const l: DemoLeague = { id: 'l' + Date.now(), name: 'Liga ' + c, code: c, period: 'week', include_before: false, show_pearls: true, owner: false, created: this.today(), members: NAMES.slice(0, 8) };
    this.s.leagues.push(l); this.save(); return { id: l.id, already: false };
  }
  async league(id: string, scope: 'period' | 'today' | 'all'): Promise<LeagueDetail> {
    const l = this.s.leagues.find((x) => x.id === id); if (!l) throw new Error('Nisi član ove lige.');
    const t = this.today();
    const from = scope === 'today' ? t : scope === 'all' ? l.created : this.windowStart(l);
    const now = this.leagueRows(l, from, t);
    const old = from < t ? this.leagueRows(l, from, addDays(t, -1)) : now;
    const rows = now.map((r) => ({ ...r, delta: scope === 'today' || from >= t ? 0 : (old.find((o) => o.user_id === r.user_id)?.rank ?? r.rank) - r.rank }));
    const yq = this.questionsOn(addDays(t, -1))[0];
    const reset = l.period === 'week' ? 7 - weekdayIndex(t) : l.period === 'month' ? diffDays(addDays(t.slice(0, 8) + '28', 4).slice(0, 8) + '01', t) : null;
    return wait({ id: l.id, name: l.name, code: l.code, period: l.period, include_before: l.include_before, show_pearls: l.show_pearls, is_owner: l.owner, scope, members: rows.length, days_to_reset: reset,
      pearl: l.show_pearls && yq ? { nickname: l.members[l.members.length - 1], guess: yq.answer * 3125, answer: yq.answer, factor: 3125, direction: 1, short_title: yq.short_title } : null, rows });
  }
  async updateLeague(id: string, p: { name?: string; show_pearls?: boolean }) { const l = this.s.leagues.find((x) => x.id === id); if (l && l.owner) { if (p.name) l.name = p.name; if (p.show_pearls !== undefined) l.show_pearls = p.show_pearls; this.save(); } }
  async leaveLeague(id: string) { this.s.leagues = this.s.leagues.filter((l) => l.id !== id); this.save(); }
  async kick(id: string, userId: string) { const l = this.s.leagues.find((x) => x.id === id); if (l) { l.members = l.members.filter((m) => m !== userId); this.save(); } }
  async suggest() { await wait(0); }
}
