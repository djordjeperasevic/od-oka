'use client';
import Link from 'next/link';
import { useEffect, useLayoutEffect, useRef, useState, type ChangeEvent } from 'react';
import { evaluate } from '@/lib/calc';
import { shortDate } from '@/lib/date';
import { fmt, MAGNITUDES, magnitudeIndex, parseGuess } from '@/lib/format';
import { formatGuessInput, inputKind } from '@/lib/numInput';
import type { Day, DayQuestion, Me } from '@/lib/api/types';
import { Eye, Icon, LogoMark, Rings } from './ui';

const ACCENT = '#C4401F';

export function Progress({ total = 3, done, ink, dim }: { total?: number; done: number; ink: string; dim: string }) {
  return (
    <div style={{ display: 'flex', gap: 6, marginTop: 12 }} aria-hidden="true">
      {Array.from({ length: total }, (_, i) => <div key={i} style={{ flex: 1, height: 6, borderRadius: 3, background: i < done ? ink : dim, transition: 'background .3s' }} />)}
    </div>
  );
}

export default function QuestionView({ me, day, q, replay, onSubmit }: { me: Me; day: Day; q: DayQuestion; replay: boolean; onSubmit: (guess: number) => Promise<void> }) {
  const [raw, setRaw] = useState('');
  const [busy, setBusy] = useState(false);
  const [closing, setClosing] = useState(false);
  const [calc, setCalc] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const caretRef = useRef<number | null>(null);
  useLayoutEffect(() => {
    if (caretRef.current !== null && input.current && document.activeElement === input.current) input.current.setSelectionRange(caretRef.current, caretRef.current);
    caretRef.current = null;
  }, [raw]);
  function onType(e: ChangeEvent<HTMLInputElement>) {
    const kind = inputKind((e.nativeEvent as InputEvent).inputType);
    const r = formatGuessInput(e.target.value, raw, kind, e.target.selectionStart ?? e.target.value.length);
    caretRef.current = r.caret;
    setRaw(r.value);
  }
  const value = parseGuess(raw);
  const valid = value !== null && value > 0;
  const mag = magnitudeIndex(value);
  const pretty = valid ? fmt(value!, 3) : '';
  const showEq = valid && pretty !== raw.trim() && !/^[\d.]+$/.test(raw.trim());

  useEffect(() => { setRaw(''); setBusy(false); setClosing(false); }, [q.id]);

  async function submit() {
    if (!valid || busy) return;
    setBusy(true); setClosing(true);
    await new Promise((r) => setTimeout(r, 260));
    try { await onSubmit(value!); } catch { setBusy(false); setClosing(false); }
  }
  const mult = (m: number) => { if (valid) setRaw(fmt(value! * m, 3)); else setRaw(fmt(m)); input.current?.focus(); };

  return (
    <div className="stack grow">
      <div className="banner stack grow" style={{ background: ACCENT, color: '#FFFDF8', paddingBottom: 40, overflow: 'visible' }}>
        <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', borderRadius: '0 0 32px 32px' }}><Rings style={{ right: -90, top: 40 }} /></div>
        <header className="hdr">
          <Link href="/" className="logo" style={{ color: '#FFFDF8' }}><LogoMark /><span>Od oka</span></Link>
          <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            {me.streak > 0 && (
              <Link href="/statistika/" style={{ display: 'flex', alignItems: 'center', gap: 4, height: 30, padding: '0 10px', borderRadius: 999, background: 'rgba(29,31,36,.28)', fontSize: 13, fontWeight: 700, marginRight: 4 }} aria-label={`Niz od ${me.streak} dana`}>
                <Icon.flame />{me.streak} {me.streak === 1 ? 'dan' : 'dana'}
              </Link>
            )}
            <Link href="/statistika/" aria-label="Statistika" className="iconbtn"><Icon.stats color="#FFFDF8" /></Link>
            <Link href="/meni/" aria-label="Meni" className="iconbtn"><Icon.menu color="#FFFDF8" /></Link>
          </div>
        </header>
        <Progress done={q.position} ink="#FFFDF8" dim="rgba(255,253,248,.3)" />
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, fontSize: 13, fontWeight: 600 }}>
          <span>Pitanje {q.position} od 3</span>
          <span>{replay ? 'Repriza · ' : ''}#{day.day_number} · {shortDate(day.date)}</span>
        </div>
        <div className="grow" style={{ minHeight: 20 }} />
        <span className="sticker wob" style={{ alignSelf: 'flex-start' }}>{q.category}</span>
        <h1 key={q.id} className="rise" style={{ margin: '14px 0 0', paddingRight: 64, fontFamily: 'var(--display)', fontWeight: 800, fontSize: 'clamp(28px, 8vw, 32px)', lineHeight: 1.08, letterSpacing: -.8 }}>{q.question}</h1>
        {q.subtitle && <p style={{ margin: '10px 0 0', paddingRight: 70, fontSize: 15, lineHeight: 1.45 }}>{q.subtitle}</p>}
        {q.credit && <p style={{ margin: '8px 0 0', fontFamily: 'var(--hand)', fontSize: 20, fontWeight: 700 }}>— predložio/la {q.credit}</p>}
        <Eye size={92} look closing={closing} style={{ position: 'absolute', right: 16, bottom: -30 }} />
      </div>

      <form className="stack" style={{ padding: '40px 20px 26px' }} onSubmit={(e) => { e.preventDefault(); submit(); }}>
        <div className="card-bold" style={{ borderRadius: 22 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
            <label htmlFor="procena" className="field-label">Tvoja procena <span style={{ fontWeight: 500 }}>· u jedinici: {q.unit}</span></label>
            {showEq && <span className="small" style={{ fontWeight: 700 }}>= {pretty}</span>}
          </div>
          <input id="procena" ref={input} value={raw} onChange={onType} inputMode="decimal" autoComplete="off" placeholder="?" aria-describedby="metar"
            style={{ width: '100%', border: 0, outline: 0, background: 'transparent', padding: '4px 0 6px', fontFamily: 'var(--display)', fontWeight: 800, fontSize: raw.length > 11 ? 34 : 46, color: 'var(--ink)' }} />
          <div style={{ display: 'flex', gap: 4 }} aria-hidden="true">
            {MAGNITUDES.map((_, i) => <span key={i} style={{ flex: 1, height: 6, borderRadius: 3, background: mag === i ? ACCENT : '#E6DFD2', transition: 'background .2s' }} />)}
          </div>
          <div id="metar" style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6, fontSize: 12, color: 'var(--mute)' }}>
            <span>jedinice</span>
            <span style={{ fontWeight: 700, color: 'var(--ink)' }}>{mag !== null ? MAGNITUDES[mag] : 'od oka-metar'}</span>
            <span>milijarde</span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
          <button type="button" className="chipbtn" onClick={() => mult(1e3)}>× hiljada</button>
          <button type="button" className="chipbtn" onClick={() => mult(1e6)}>× milion</button>
          <button type="button" className="chipbtn" aria-label="Kalkulator" style={{ flex: 'none', width: 56 }} onClick={() => setCalc(true)}><Icon.calc size={20} /></button>
        </div>

        <button type="submit" className="btn btn-dark" disabled={!valid || busy} style={{ marginTop: 20, height: 60 }}>
          <LogoMark size={26} />Pogađaj odokativno
        </button>
        <p className="center small mute" style={{ margin: '14px 0 0' }}>Jedan pokušaj. Kalkulator sme, Gugl ne sme.</p>
      </form>

      {calc && <Calculator onClose={() => setCalc(false)} onUse={(v) => { setRaw(fmt(v, 3)); setCalc(false); }} />}
    </div>
  );
}

function Calculator({ onClose, onUse }: { onClose: () => void; onUse: (v: number) => void }) {
  const [expr, setExpr] = useState('');
  const v = evaluate(expr);
  const keys = ['×', '÷', '+', '−', '(', ')', '000'];
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => { ref.current?.focus(); }, []);
  return (
    <div className="sheet-bg" onClick={onClose} role="dialog" aria-modal="true" aria-label="Kalkulator">
      <div className="sheet" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <p className="h2" style={{ margin: 0 }}>Kalkulator</p>
          <button className="iconbtn edge-r" aria-label="Zatvori kalkulator" onClick={onClose}><Icon.close /></button>
        </div>
        <div className="card-bold" style={{ marginTop: 10 }}>
          <input ref={ref} value={expr} onChange={(e) => setExpr(e.target.value)} placeholder="npr. 6,6 mil ÷ 52000" autoComplete="off"
            style={{ width: '100%', border: 0, outline: 0, background: 'transparent', font: '600 20px var(--mono)', color: 'var(--ink)', padding: '4px 0' }} />
          <div style={{ fontFamily: 'var(--display)', fontWeight: 800, fontSize: 34, minHeight: 42, overflowWrap: 'anywhere' }} aria-live="polite">
            {v !== null ? '= ' + fmt(v, 3) : <span className="mute" style={{ fontSize: 15, fontWeight: 600, fontFamily: 'var(--body)' }}>Kucaj računicu: + − × ÷ ( ) i „mil”, „k”</span>}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 6, marginTop: 12 }}>
          {keys.map((k) => <button key={k} type="button" className="chipbtn" style={{ height: 40, fontSize: 16 }} onClick={() => { setExpr((e) => e + (k === '000' ? '000' : ` ${k} `).replace(/^ /, '')); ref.current?.focus(); }}>{k}</button>)}
        </div>
        <button className="btn btn-dark" style={{ marginTop: 16 }} disabled={v === null || v <= 0} onClick={() => v && onUse(v)}>Upiši u procenu</button>
      </div>
    </div>
  );
}
