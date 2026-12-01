import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Api, Me } from './types';

const CLAIM_KEY = 'odoka.claim';

export class SupabaseApi implements Api {
  readonly demo = false;
  private sb: SupabaseClient;

  constructor(url: string, key: string) {
    this.sb = createClient(url, key, {
      auth: { flowType: 'pkce', persistSession: true, detectSessionInUrl: true, autoRefreshToken: true },
    });
  }

  private async rpc<T>(fn: string, args?: Record<string, unknown>): Promise<T> {
    const { data, error } = await this.sb.rpc(fn, args);
    if (error) throw new Error(error.message);
    return data as T;
  }

  async init(): Promise<Me> {
    const { data } = await this.sb.auth.getSession();
    if (!data.session) {
      const { error } = await this.sb.auth.signInAnonymously();
      if (error) throw new Error('Ne mogu da pokrenem igru: ' + error.message);
    }
    // posle prijave: prebaci rezultate sa ovog uređaja na nalog
    const pending = localStorage.getItem(CLAIM_KEY);
    if (pending) {
      const { data: u } = await this.sb.auth.getUser();
      if (u.user && !u.user.is_anonymous) {
        try {
          const c = JSON.parse(pending) as { id: string; secret: string };
          if (c.id !== u.user.id) await this.rpc('claim_device', { p_old: c.id, p_secret: c.secret });
        } catch { /* nastavljamo i bez prebacivanja */ }
        localStorage.removeItem(CLAIM_KEY);
      }
    }
    return this.me();
  }

  me() { return this.rpc<Me>('me'); }
  getDay(date?: string) { return this.rpc<any>('get_day', { p_date: date ?? null }); }
  submit(questionId: string, guess: number) { return this.rpc<any>('submit_answer', { p_question: questionId, p_guess: guess }); }
  reveal(questionId: string) { return this.rpc<any>('get_reveal', { p_question: questionId }); }
  daySummary(date?: string) { return this.rpc<any>('day_summary', { p_date: date ?? null }); }
  leaderboard(scope: 'today' | 'week') { return this.rpc<any>('leaderboard', { p_scope: scope }); }
  pearls(date?: string) { return this.rpc<any>('pearls', { p_date: date ?? null }); }
  async react(answerId: string, emoji: string | null) { await this.rpc('react', { p_answer: answerId, p_emoji: emoji }); }
  archive(year: number, month: number) { return this.rpc<any>('archive_month', { p_year: year, p_month: month }); }
  stats() { return this.rpc<any>('my_stats'); }
  updateProfile(p: { nickname?: string; public_leaderboard?: boolean; email_reminder?: boolean }) {
    return this.rpc<Me>('update_profile', { p_nickname: p.nickname ?? null, p_public: p.public_leaderboard ?? null, p_reminder: p.email_reminder ?? null });
  }

  private async rememberDevice() {
    const me = await this.me();
    if (me.is_anon) localStorage.setItem(CLAIM_KEY, JSON.stringify({ id: me.id, secret: me.device_secret }));
  }

  async signInEmail(email: string) {
    await this.rememberDevice();
    const { error } = await this.sb.auth.signInWithOtp({ email, options: { emailRedirectTo: location.origin + '/?prijava=1' } });
    if (error) throw new Error(error.message.includes('rate') ? 'Previše pokušaja. Probaj ponovo za minut.' : error.message);
  }

  async signInOAuth(provider: 'google' | 'apple') {
    await this.rememberDevice();
    const { error } = await this.sb.auth.signInWithOAuth({ provider, options: { redirectTo: location.origin + '/?prijava=1' } });
    if (error) throw new Error(error.message);
  }

  async signOut() {
    await this.sb.auth.signOut();
    await this.sb.auth.signInAnonymously();
  }

  async deleteAccount() {
    await this.rpc('delete_me');
    await this.sb.auth.signOut({ scope: 'local' });
    await this.sb.auth.signInAnonymously();
  }

  exportData() { return this.rpc<unknown>('export_my_data'); }
  async subscribe() { throw new Error('Naplata stiže uskoro. Javićemo ti čim pretplata proradi.'); }
  myLeagues() { return this.rpc<any>('my_leagues'); }
  createLeague(p: { name: string; period: string; include_before: boolean; show_pearls: boolean }) {
    return this.rpc<any>('create_league', { p_name: p.name, p_period: p.period, p_include_before: p.include_before, p_show_pearls: p.show_pearls });
  }
  joinLeague(code: string) { return this.rpc<any>('join_league', { p_code: code }); }
  league(id: string, scope: string) { return this.rpc<any>('league_detail', { p_league: id, p_scope: scope }); }
  async updateLeague(id: string, p: { name?: string; show_pearls?: boolean }) { await this.rpc('update_league', { p_league: id, p_name: p.name ?? null, p_show_pearls: p.show_pearls ?? null }); }
  async leaveLeague(id: string) { await this.rpc('leave_league', { p_league: id }); }
  async kick(id: string, userId: string) { await this.rpc('kick_member', { p_league: id, p_user: userId }); }
  async suggest(p: { question: string; unit: string; signature: string; reasoning: string }) {
    await this.rpc('submit_suggestion', { p_question: p.question, p_unit: p.unit, p_signature: p.signature, p_reasoning: p.reasoning });
  }
}
