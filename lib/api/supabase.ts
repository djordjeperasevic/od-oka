import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Api, Me } from './types';

const CLAIM_KEY = 'odoka.claim';

/** Supabase greške na srpskom */
function authError(m: string): string {
  if (/email rate limit/i.test(m)) return 'Trenutno ne možemo da pošaljemo još mejlova. Probaj ponovo kasnije, a ako ti je već stigao kod, upiši njega.';
  if (/rate|too many|security purposes/i.test(m)) return 'Previše pokušaja. Probaj ponovo za minut.';
  if (/not authorized|not allowed/i.test(m)) return 'Slanje mejla na ovu adresu još nije uključeno. Probaj kasnije ili se prijavi drugom adresom.';
  if (/provider is not enabled|unsupported provider/i.test(m)) return 'Ovaj način prijave još nije uključen.';
  if (/invalid.*email|email.*invalid/i.test(m)) return 'Imejl adresa nije ispravna.';
  if (/signups? not allowed/i.test(m)) return 'Nove registracije su trenutno isključene.';
  return 'Prijava nije uspela: ' + m;
}

export class SupabaseApi implements Api {
  readonly demo = false;
  private sb: SupabaseClient;

  constructor(url: string, key: string) {
    this.sb = createClient(url, key, {
      // Link iz mejla obrađujemo sami u init(), pre bilo čega drugog (vidi handleAuthRedirect).
      // 'implicit': link iz podrazumevanog Supabase mejla vraća tokene u adresi, pa prijava radi
      // i kad se link otvori u drugom pregledaču ili u Gmail aplikaciji (PKCE radi samo u istom pregledaču,
      // a sopstveni šablon mejla traži sopstveni SMTP).
      auth: { flowType: 'implicit', persistSession: true, detectSessionInUrl: false, autoRefreshToken: true },
    });
    this.url = url; this.key = key;
    // Pamtimo poslednju sesiju i u memoriji. Ako je pregledač izgubi iz skladišta (iOS Safari to ume,
    // npr. kad počisti podatke sajta ili kad je skladište blokirano), vraćamo je umesto da igrač
    // odjednom postane „neprijavljen” usred igre.
    // Samo gostujuću sesiju: prijavljeni nalog posle odjave (i u drugom tabu) ne vraćamo.
    this.sb.auth.onAuthStateChange((_event, session) => {
      this.lastSession = session?.user?.is_anonymous
        ? { access_token: session.access_token, refresh_token: session.refresh_token }
        : session ? null : this.lastSession;
    });
  }
  private url: string;
  private key: string;
  private lastSession: { access_token: string; refresh_token: string } | null = null;
  private signingOut = false;
  private ensuring: Promise<void> | null = null;

  /**
   * Gost uvek mora imati sesiju. Ako je nema (izgubljena iz skladišta), prvo pokušaj da vratiš
   * poslednju poznatu (isti igrač, isti odgovori), a tek onda napravi novog gosta.
   */
  private ensureSession(): Promise<void> {
    if (!this.ensuring) {
      this.ensuring = (async () => {
        const { data } = await this.sb.auth.getSession();
        if (data.session) return;
        if (this.lastSession) {
          const { data, error } = await this.sb.auth.setSession(this.lastSession);
          if (!error && data.session) return;
        }
        const { error } = await this.sb.auth.signInAnonymously();
        if (error) throw new Error('Ne mogu da pokrenem igru: ' + error.message);
      })().finally(() => { this.ensuring = null; });
    }
    return this.ensuring;
  }

  /**
   * Povratak sa linka za prijavu. Podržava:
   *  - ?token_hash=…&type=email  (naš šablon mejla; radi i kad se link otvori u drugom pregledaču, npr. u Gmail aplikaciji)
   *  - #access_token=…&refresh_token=…  (implicit, podrazumevani Supabase šablon i Google)
   *  - ?code=…                   (PKCE, stari linkovi; radi samo u istom pregledaču)
   *  - ?error_description=… ili #error_description=…  (istekao ili već iskorišćen link)
   * Posle obrade parametri se brišu iz adrese.
   */
  private async handleAuthRedirect(): Promise<void> {
    const u = new URL(location.href);
    const hash = new URLSearchParams(u.hash.replace(/^#/, ''));
    const q = (k: string) => u.searchParams.get(k) ?? hash.get(k);
    const tokenHash = q('token_hash'), type = q('type'), code = q('code'), errDesc = q('error_description');
    const access = hash.get('access_token'), refresh = hash.get('refresh_token');
    if (!tokenHash && !code && !errDesc && !access) return;
    const clean = () => {
      for (const k of ['token_hash', 'type', 'code', 'error', 'error_code', 'error_description']) u.searchParams.delete(k);
      history.replaceState(history.state, '', u.pathname + (u.search || '') );
    };
    try {
      if (errDesc) throw new Error(errDesc);
      if (access && refresh) {
        const { error } = await this.sb.auth.setSession({ access_token: access, refresh_token: refresh });
        if (error) throw error;
      } else if (tokenHash) {
        const { error } = await this.sb.auth.verifyOtp({ token_hash: tokenHash, type: (type as 'email' | 'signup' | 'magiclink') || 'email' });
        if (error) throw error;
      } else if (code) {
        const { error } = await this.sb.auth.exchangeCodeForSession(code);
        if (error) throw error;
      }
    } catch (e) {
      const m = String((e as Error).message || e);
      sessionStorage.setItem('odoka.loginError',
        /expired|invalid|not found|already/i.test(m) ? 'Link za prijavu je istekao ili je već iskorišćen. Zatraži novi.'
        : /code verifier|code_verifier|flow state/i.test(m) ? 'Link je otvoren u drugom pregledaču. Otvori ga u pregledaču u kom igraš ili zatraži novi.'
        : 'Prijava nije uspela: ' + m);
    } finally { clean(); }
  }

  /** Koji načini prijave su uključeni u Supabase-u (da ne nudimo dugme koje ne radi) */
  async providers(): Promise<{ google: boolean; apple: boolean }> {
    try {
      const r = await fetch(this.url + '/auth/v1/settings', { headers: { apikey: this.key } });
      const s = await r.json();
      return { google: !!s?.external?.google, apple: !!s?.external?.apple };
    } catch { return { google: false, apple: false }; }
  }

  private async rpc<T>(fn: string, args?: Record<string, unknown>): Promise<T> {
    if (!this.signingOut) await this.ensureSession();
    let { data, error } = await this.sb.rpc(fn, args);
    if (error && /Nisi prijavljen/.test(error.message) && !this.signingOut) {
      // sesija je nestala između provere i poziva: obnovi je i probaj još jednom
      await this.ensureSession();
      ({ data, error } = await this.sb.rpc(fn, args));
    }
    if (error) throw new Error(error.message);
    return data as T;
  }

  async init(): Promise<Me> {
    await this.handleAuthRedirect();
    await this.ensureSession();
    await this.claimDevice();
    return this.me();
  }

  /** Posle prijave: prebaci rezultate sa ovog uređaja (gost) na nalog. */
  private async claimDevice() {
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
    if (error) throw new Error(authError(error.message));
  }

  /**
   * Prijava kodom iz mejla. Radi u pregledaču u kom igrač već jeste (WhatsApp, Instagram, aplikacija
   * sa početnog ekrana), dok link iz mejla na iPhone-u često otvori drugi pregledač, pa igrač u
   * svom pregledaču ostaje „odjavljen”.
   */
  async verifyEmailCode(email: string, code: string) {
    const { error } = await this.sb.auth.verifyOtp({ email, token: code, type: 'email' });
    if (error) {
      const m = error.message;
      throw new Error(/expired|invalid|not found/i.test(m) ? 'Kod nije ispravan ili je istekao. Proveri ga ili zatraži novi.' : authError(m));
    }
    await this.claimDevice();
  }

  async signInOAuth(provider: 'google' | 'apple') {
    await this.rememberDevice();
    const { error } = await this.sb.auth.signInWithOAuth({ provider, options: { redirectTo: location.origin + '/?prijava=1' } });
    if (error) throw new Error(authError(error.message));
  }

  /** Namerna odjava: zaboravi staru sesiju i odmah napravi novog gosta. */
  private async freshGuest(scope: 'global' | 'local') {
    this.signingOut = true;
    try {
      await this.sb.auth.signOut({ scope });
      this.lastSession = null;
      const { error } = await this.sb.auth.signInAnonymously();
      if (error) throw new Error('Ne mogu da pokrenem igru: ' + error.message);
    } finally { this.signingOut = false; }
  }

  async signOut() { await this.freshGuest('global'); }

  async deleteAccount() {
    await this.rpc('delete_me');
    await this.freshGuest('local');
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
