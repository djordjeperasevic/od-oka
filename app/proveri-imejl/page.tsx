'use client';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { Banner, HeaderBack } from '@/components/ui';
import { useApp } from '@/lib/store';

export default function Page() { return <Suspense><Proveri /></Suspense>; }

function Proveri() {
  const email = useSearchParams().get('email') ?? '';
  const { api, toast } = useApp();
  const router = useRouter();
  const [left, setLeft] = useState(60);
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const codeOk = /^\d{6,8}$/.test(code);
  async function verify(e?: React.FormEvent) {
    e?.preventDefault();
    if (!codeOk || busy) return;
    setBusy(true); setErr(null);
    try {
      await api.verifyEmailCode(email, code);
      // pun povratak na početnu: init() učitava nalog i prikazuje „Prijava je uspela”
      window.location.replace('/?prijava=1');
    } catch (er) { setErr((er as Error).message); setBusy(false); }
  }
  useEffect(() => { if (!email) router.replace('/prijava/'); }, [email, router]);
  useEffect(() => { if (left <= 0) return; const t = setTimeout(() => setLeft(left - 1), 1000); return () => clearTimeout(t); }, [left]);
  async function resend() {
    try { await api.signInEmail(email); toast('Poslali smo novi kod.'); setLeft(60); } catch (e) { toast((e as Error).message); }
  }
  return (
    <div className="stack grow split">
      <Banner bg="var(--blue)" style={{ paddingBottom: 34 }}>
        <HeaderBack back="/prijava/" close={false} />
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: 14 }}>
          <svg width="170" height="130" viewBox="0 0 170 130" aria-hidden="true">
            <rect x="15" y="34" width="140" height="90" rx="12" fill="#FFFDF8" stroke="#1D1F24" strokeWidth="3" />
            <path d="M17 40l68 46 68-46" fill="none" stroke="#1D1F24" strokeWidth="3" strokeLinejoin="round" />
            <g className="peek">
              <circle cx="85" cy="34" r="30" fill="#FFFDF8" stroke="#1D1F24" strokeWidth="3" />
              <g className="blink"><circle cx="85" cy="38" r="14" fill="#1D1F24" /><circle cx="90" cy="33" r="4.5" fill="#FFFDF8" /></g>
            </g>
          </svg>
        </div>
        <h1 className="display center" style={{ margin: '16px 0 0', fontSize: 36, lineHeight: 1.02, letterSpacing: -1 }}>Proveri imejl</h1>
        <p className="center" style={{ margin: '10px 0 0', fontSize: 15, lineHeight: 1.45 }}>Poslali smo kod za prijavu na<br /><b>{email}</b></p>
      </Banner>
      <div className="side">
        <form onSubmit={verify} className="card-bold" style={{ margin: '22px 20px 0', padding: '14px 18px 16px' }}>
          <label htmlFor="kod" className="field-label">Kod iz mejla</label>
          <input id="kod" type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]*" maxLength={8} placeholder="123456"
            value={code} onChange={(e) => { setCode(e.target.value.replace(/\D/g, '').slice(0, 8)); setErr(null); }}
            className="field" style={{ fontFamily: 'var(--mono, monospace)', fontSize: 26, letterSpacing: 6 }} />
          {err ? <p className="field-err" role="alert">{err}</p> : <p className="mute" style={{ margin: '10px 0 0', fontSize: 13, lineHeight: 1.45 }}>Otvori poruku „Tvoj kod za Od oka” i prepiši kod ovde. Kod važi 15 minuta.</p>}
          <div style={{ marginTop: 12, ['--accent' as string]: 'var(--blue)' }}>
            <button type="submit" className="btn btn-dark" disabled={!codeOk || busy}>{busy ? 'Proveravam…' : 'Prijavi me'}</button>
          </div>
        </form>
        <p className="mute center" style={{ margin: '16px 24px 0', fontSize: 14, lineHeight: 1.45 }}>U poruci je samo dugme, bez koda? Otvori ga u ovom pregledaču. Nema poruke? Pogledaj u „Promocije” ili „Spam”.</p>
        <div className="grow" />
        <div style={{ padding: '0 20px 20px' }}>
          <button disabled={left > 0} onClick={resend} className="btn" style={{ height: 56, border: `2px solid ${left > 0 ? '#CFC6B6' : 'var(--ink)'}`, background: 'transparent', color: left > 0 ? 'var(--mute)' : 'var(--ink)', fontFamily: 'var(--body)', fontWeight: 700, fontSize: 16, opacity: 1 }}>
            {left > 0 ? `Pošalji ponovo za 0:${String(left).padStart(2, '0')}` : 'Pošalji ponovo'}
          </button>
          <Link href="/prijava/" className="btn-plain" style={{ marginTop: 6 }}>Pogrešna adresa? Promeni</Link>
        </div>
      </div>
    </div>
  );
}
