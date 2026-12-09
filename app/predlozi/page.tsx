'use client';
import { useState } from 'react';
import { Banner, HeaderBack } from '@/components/ui';
import { useApp } from '@/lib/store';

const SAMPLES = [
  ['Koliko pljeskavica se pojede u Srbiji za jedan vikend?', 'Jelena, Niš', -1.2],
  ['Koliko puta se okrene točak autobusa 23 od Zelenog venca do Mirijeva?', 'Miloš, Beograd', 0.8],
  ['Koliko kilograma ajvara se skuva u Leskovcu u septembru?', 'tetka Smilja', -0.6],
] as const;

export default function Predlozi() {
  const { api, me, toast } = useApp();
  const [q, setQ] = useState('');
  const [unit, setUnit] = useState('');
  const [sig, setSig] = useState('');
  const [how, setHow] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const ok = q.trim().length >= 10;
  const signature = sig || (me && !me.is_anon ? me.nickname : '');

  async function send() {
    if (!ok) { toast('Pitanje mora imati bar 10 znakova.'); return; }
    setBusy(true);
    try { await api.suggest({ question: q, unit, signature, reasoning: how }); setSent(true); setQ(''); setUnit(''); setHow(''); }
    catch (e) { toast((e as Error).message); } finally { setBusy(false); }
  }

  return (
    <div className="stack grow split">
      <Banner bg="var(--blue)" style={{ paddingBottom: 24 }}>
        <HeaderBack back="/o-igri/" />
        <h1 className="display" style={{ margin: '14px 0 0', fontSize: 36, lineHeight: 1.02, letterSpacing: -1 }}>Predloži pitanje</h1>
        <p className="lead">Ako prođe, igra ga cela Srbija tog dana — sa tvojim imenom ispod.</p>
      </Banner>
      <div className="side">
        <div style={{ position: 'relative', margin: '18px 20px 0', border: '2px solid var(--ink)', borderRadius: 22, boxShadow: '4px 4px 0 var(--ink)', padding: '16px 16px 20px', overflow: 'hidden', backgroundColor: 'var(--card)', backgroundImage: 'repeating-linear-gradient(rgba(31,95,191,0) 0 23px, rgba(31,95,191,.16) 23px 24px), repeating-linear-gradient(90deg, rgba(31,95,191,0) 0 23px, rgba(31,95,191,.16) 23px 24px)' }}>
          <span className="display" style={{ display: 'inline-block', padding: '3px 10px', background: 'var(--yellow)', border: '2px solid var(--ink)', borderRadius: 6, transform: 'rotate(-1.5deg)', fontSize: 17 }}>Stiglo ovih dana</span>
          {SAMPLES.map(([t, who, rot], i) => (
            <div key={i} style={{ transform: `rotate(${rot}deg)` }}>
              <p style={{ margin: `${i ? 14 : 16}px 0 0`, fontFamily: 'var(--hand)', fontWeight: 600, fontSize: 25, lineHeight: 1.12, color: 'var(--blue)' }}>{t}</p>
              <p className="mute" style={{ margin: '2px 0 0', textAlign: 'right', fontFamily: 'var(--hand)', fontWeight: 600, fontSize: 20 }}>— {who}</p>
            </div>
          ))}
        </div>
        {sent ? (
          <div className="card-bold" style={{ margin: '18px 20px 0' }}>
            <p className="display" style={{ margin: 0, fontSize: 20 }}>Stiglo je. Hvala!</p>
            <p className="mute" style={{ margin: '4px 0 10px', fontSize: 14, lineHeight: 1.45 }}>Čitamo svako. Ako pitanje uđe u igru, videćeš svoje ime ispod njega.</p>
            <button className="btn-sm" onClick={() => setSent(false)}>Pošalji još jedno</button>
          </div>
        ) : (
          <form className="card" style={{ margin: '18px 20px 0', borderRadius: 20, padding: '14px 16px 16px' }} onSubmit={(e) => { e.preventDefault(); send(); }}>
            <label htmlFor="pitanje" className="field-label">Tvoje pitanje</label>
            <textarea id="pitanje" rows={2} placeholder="Koliko…" value={q} onChange={(e) => setQ(e.target.value)} maxLength={400}
              style={{ width: '100%', marginTop: 4, border: 0, borderBottom: '2px solid var(--line)', outline: 0, background: 'transparent', padding: '4px 0 8px', resize: 'none', fontFamily: 'var(--hand)', fontWeight: 600, fontSize: 24, lineHeight: 1.15, color: 'var(--blue)' }} />
            <div style={{ display: 'flex', gap: 14, marginTop: 14 }}>
              <div style={{ flex: '1 1 0', minWidth: 0 }}>
                <label htmlFor="jedinica" className="field-label">Jedinica odgovora</label>
                <input id="jedinica" placeholder="npr. pljeskavica" value={unit} onChange={(e) => setUnit(e.target.value)} autoComplete="off" className="field" style={{ fontSize: 16, padding: '6px 0' }} />
              </div>
              <div style={{ flex: '1 1 0', minWidth: 0 }}>
                <label htmlFor="potpis" className="field-label">Potpis</label>
                <input id="potpis" placeholder="Ime, grad" value={signature} onChange={(e) => setSig(e.target.value)} autoComplete="off" className="field" style={{ fontSize: 16, padding: '6px 0' }} />
              </div>
            </div>
            <label htmlFor="racunica" className="field-label" style={{ marginTop: 14 }}>Kako se do odgovora dolazi <span style={{ fontWeight: 500 }}>(ako znaš)</span></label>
            <textarea id="racunica" rows={2} placeholder="1,7 mil ljudi ÷ 4 u stanu ≈ 400.000 stanova…" value={how} onChange={(e) => setHow(e.target.value)} maxLength={1000}
              style={{ width: '100%', marginTop: 4, border: 0, borderBottom: '2px solid var(--line)', outline: 0, background: 'transparent', padding: '4px 0 8px', resize: 'none', fontSize: 15, lineHeight: 1.4, color: 'var(--ink)' }} />
          </form>
        )}
        <div className="dashed" style={{ margin: '16px 20px 0', lineHeight: 1.5 }}>
          <b>Dobro pitanje se računa, ne zna.</b> „Koje godine je sagrađen Avalski toranj” nije za nas — to se ili zna ili ne zna. „Koliko bi Beograđanki stalo na Mirijevo” jeste.
        </div>
        <div className="grow" style={{ minHeight: 24 }} />
        {!sent && (
          <div style={{ padding: '0 20px 20px' }}>
            <button className="btn" onClick={send} disabled={busy} style={{ border: '2.5px dashed var(--ink)', background: 'transparent', color: 'var(--ink)', fontSize: 18, opacity: ok ? 1 : .55 }}>Pošalji pitanje</button>
            <p className="mute center" style={{ margin: '10px 0 0', fontSize: 13, lineHeight: 1.45 }}>Čitamo svako. Javljamo se samo ako pitanje uđe u igru.</p>
          </div>
        )}
      </div>
    </div>
  );
}
