import type { EmojiKey, Tier } from '../content';

export interface Me {
  id: string;
  nickname: string;
  public_leaderboard: boolean;
  email_reminder: boolean;
  is_plus: boolean;
  plus_until: string | null;
  is_anon: boolean;
  email: string | null;
  device_secret: string;
  created_at: string;
  first_play: string | null;
  streak: number;
  avg_points: number;
  leagues: number;
  today: string;
  day_number: number;
}

export interface DayQuestion {
  id: string;
  position: number;
  category: string;
  short_title: string;
  question: string;
  subtitle: string | null;
  unit: string;
  credit: string | null;
  answered: boolean;
}

export interface Day {
  date: string;
  day_number: number;
  today: string;
  questions: DayQuestion[];
}

export interface Reveal {
  question_id: string;
  position: number;
  play_date: string;
  question: string;
  short_title: string;
  unit: string;
  answer: number;
  steps: string[];
  source: string | null;
  guess: number;
  factor: number;
  direction: number;
  points: number;
  tier: Tier;
  is_replay: boolean;
  percentile: number | null;
  players: number;
  /** Raspodela procena svih igrača (9 grupa, od „100× manje” do „100× više”). Nema je dok se ne pokrene migracija 0002. */
  spread?: number[];
  my_spread?: number;
}

export interface DaySummary {
  date: string;
  day_number: number;
  points: number;
  geo_factor: number;
  tier: Tier;
  is_replay: boolean;
  percentile: number;
  players: number;
  histogram: number[];
  my_bucket: number;
  rows: { position: number; short_title: string; factor: number; tier: Tier; points: number; question_id: string }[];
}

export interface Leaderboard {
  scope: 'today' | 'week';
  players: number;
  top: { rank: number; nickname: string; points: number; me: boolean }[];
  me: { rank: number; points: number } | null;
}

export interface Pearl {
  answer_id: string;
  kind: 'over' | 'under';
  guess: number;
  answer: number;
  factor: number;
  short_title: string;
  unit: string;
  counts: Record<EmojiKey, number>;
  mine: EmojiKey | null;
}

export interface Pearls {
  locked: boolean;
  items?: Pearl[];
}

export interface ArchiveDay {
  date: string;
  day_number: number;
  has_questions: boolean;
  answered: number;
  tier: Tier | null;
}

export interface ArchiveMonth {
  year: number;
  month: number;
  today: string;
  launch_date: string;
  is_plus: boolean;
  is_anon: boolean;
  yesterday_free: boolean;
  days: ArchiveDay[];
}

export interface Stats {
  first_play: string | null;
  questions: number;
  days_played: number;
  days_possible: number;
  streak: number;
  best_streak: number;
  avg_points: number | null;
  best_day: { points: number; date: string; day_number: number } | null;
  tiers: [number, number, number, number];
  last14: { date: string; points: number | null }[];
}

export type Period = 'week' | 'month' | 'season';

export interface LeagueSummary {
  id: string;
  name: string;
  period: Period;
  code: string;
  members: number;
  played_today: number;
  me_played: boolean;
  standings: { nickname: string; points: number; me: boolean }[];
}

export interface LeagueRow {
  rank: number;
  nickname: string;
  points: number;
  me: boolean;
  played_today: boolean;
  user_id: string;
  delta: number;
}

export interface LeagueDetail {
  id: string;
  name: string;
  code: string;
  period: Period;
  include_before: boolean;
  show_pearls: boolean;
  is_owner: boolean;
  scope: 'period' | 'today' | 'all';
  members: number;
  days_to_reset: number | null;
  pearl: { nickname: string; guess: number; answer: number; factor: number; direction: number; short_title: string } | null;
  rows: LeagueRow[];
}

export interface Api {
  readonly demo: boolean;
  init(): Promise<Me>;
  me(): Promise<Me>;
  getDay(date?: string): Promise<Day>;
  submit(questionId: string, guess: number): Promise<Reveal>;
  reveal(questionId: string): Promise<Reveal | null>;
  daySummary(date?: string): Promise<DaySummary | null>;
  leaderboard(scope: 'today' | 'week'): Promise<Leaderboard>;
  pearls(date?: string): Promise<Pearls>;
  react(answerId: string, emoji: EmojiKey | null): Promise<void>;
  archive(year: number, month: number): Promise<ArchiveMonth>;
  stats(): Promise<Stats>;
  updateProfile(p: { nickname?: string; public_leaderboard?: boolean; email_reminder?: boolean }): Promise<Me>;
  signInEmail(email: string): Promise<void>;
  verifyEmailCode(email: string, code: string): Promise<void>;
  signInOAuth(provider: 'google' | 'apple'): Promise<void>;
  providers(): Promise<{ google: boolean; apple: boolean }>;
  signOut(): Promise<void>;
  deleteAccount(): Promise<void>;
  exportData(): Promise<unknown>;
  subscribe(): Promise<void>;
  myLeagues(): Promise<LeagueSummary[]>;
  createLeague(p: { name: string; period: Period; include_before: boolean; show_pearls: boolean }): Promise<{ id: string; code: string }>;
  joinLeague(code: string): Promise<{ id: string; already: boolean }>;
  league(id: string, scope: 'period' | 'today' | 'all'): Promise<LeagueDetail>;
  updateLeague(id: string, p: { name?: string; show_pearls?: boolean }): Promise<void>;
  leaveLeague(id: string): Promise<void>;
  kick(id: string, userId: string): Promise<void>;
  suggest(p: { question: string; unit: string; signature: string; reasoning: string }): Promise<void>;
}
