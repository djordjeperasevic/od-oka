'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Banner, Eye, HeaderClose, Icon } from '@/components/ui';
import { useApp } from '@/lib/store';

// Dugmad za Google i Apple se prikazuju samo kad je taj način prijave uključen u Supabase-u.

export default function Prijava() {
  const { api, me, toast, refresh } = useApp();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [prov, setProv] = useState<{ google: boolean; apple: boolean } | null>(null);
  useEffect(() => { api.providers().then(setProv); }, [api]);
  useEffect(() => { const m = sessionStorage.getItem('odoka.loginError'); if (m) { sessionStorage.removeItem('odoka.loginError'); setErr(m); } }, []);
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());

  useEffect(() => { if (me && !me.is_anon) router.replace('/nalog/'); }, [me, router]);

  async function sendLink(e?: React.FormEvent) {
    e?.preventDefault();
    if (!valid) { setErr('Upiši ispravnu imejl adresu.'); return; }
    setBusy(true); setErr(null);
    try {
      await api.signInEmail(email.trim());
      if (api.demo) { await refresh(); toast('Demo: prijavljen si odmah, bez imejla.'); router.push('/nalog/'); return; }
      router.push('/proveri-imejl/?email=' + encodeURIComponent(email.trim()));
    } catch (er) { setErr((er as Error).message); } finally { setBusy(false); }
  }
  async function oauth(p: 'google' | 'apple') {
    try { await api.signInOAuth(p); } catch (er) { toast((er as Error).message); }
  }

  return (
    <div className="stack grow split">
      <Banner bg="var(--blue)" style={{ paddingBottom: 30 }}>
        <HeaderClose />
        <h1 className="h1" style={{ paddingRight: 96 }}>Prijavi se</h1>
        <p className="lead" style={{ paddingRight: 96 }}>Već imaš nalog? Upiši isti imejl i vraćaš se na svoj niz. Nemaš? Isti link ti pravi nov nalog.</p>
        <Eye size={84} style={{ position: 'absolute', right: 20, bottom: 28, transform: 'rotate(6deg)' }} />
      </Banner>
      <div className="side">
        {(prov?.google || prov?.apple) && <>
        <div className="stack" style={{ gap: 10, margin: '20px 20px 0' }}>
          {prov?.google && <button onClick={() => oauth('google')} className="btn" style={{ height: 52, border: '2px solid var(--ink)', background: 'var(--card)', color: 'var(--ink)', fontFamily: 'var(--body)', fontWeight: 700, fontSize: 16 }}><Icon.google />Nastavi preko Google-a</button>}
          {prov?.apple && <button onClick={() => oauth('apple')} className="btn" style={{ height: 52, border: '2px solid var(--ink)', background: 'var(--ink)', color: 'var(--card)', fontFamily: 'var(--body)', fontWeight: 700, fontSize: 16 }}><Icon.apple />Nastavi preko Apple-a</button>}
        </div>
        <div className="mute" style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '18px 20px 0', fontSize: 13, fontWeight: 600 }}>
          <span className="grow" style={{ height: 1, background: '#CFC6B6' }} />ili imejlom<span className="grow" style={{ height: 1, background: '#CFC6B6' }} />
        </div>
        </>}
        <form onSubmit={sendLink} className="card-bold" style={{ margin: prov?.google || prov?.apple ? '14px 20px 0' : '20px 20px 0', padding: '14px 18px 16px' }}>
          <label htmlFor="imejl" className="field-label">Tvoja imejl adresa</label>
          <input id="imejl" type="email" inputMode="email" autoComplete="email" placeholder="ime@primer.rs" value={email} onChange={(e) => { setEmail(e.target.value); setErr(null); }} className="field" />
          {err ? <p className="field-err" role="alert">{err}</p> : <p className="mute" style={{ margin: '10px 0 0', fontSize: 13, lineHeight: 1.45 }}>Bez lozinke: šaljemo ti link za prijavu. Ako za ovu adresu još nemaš nalog, link ga pravi.</p>}
        </form>
        <div className="dashed" style={{ margin: '16px 20px 0' }}><b>Današnji rezultat se ne gubi.</b> Sve što si odigrao na ovom uređaju prebacujemo na nalog.</div>
        <div className="grow" style={{ minHeight: 20 }} />
        <div style={{ padding: '0 20px 14px', ['--accent' as string]: 'var(--blue)' }}>
          <button className="btn btn-dark" onClick={() => sendLink()} disabled={busy}>{busy ? 'Šaljem…' : 'Pošalji link za prijavu'}</button>
          <p className="mute center" style={{ margin: '12px 0 0', fontSize: 12, lineHeight: 1.45 }}>Nastavkom prihvataš <Link href="/uslovi/" style={{ textDecoration: 'underline' }}>uslove korišćenja</Link> i <Link href="/privatnost/" style={{ textDecoration: 'underline' }}>politiku privatnosti</Link>.</p>
        </div>
      </div>
    </div>
  );
}
