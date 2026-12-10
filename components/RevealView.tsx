'use client';
import { useEffect, useState } from 'react';
import { TIERS, missSentence, questionJoke } from '@/lib/content';
import { fmt, fmtShort } from '@/lib/format';
import type { Reveal } from '@/lib/api/types';
import { Icon, Logo, MenuButton } from './ui';
import { Progress } from './QuestionView';

export function useCountUp(target: number, ms = 900, delay = 250) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setV(target); return; }
    let raf = 0; const t0 = performance.now() + delay;
    const step = (t: number) => {
      const p = Math.min(1, Math.max(0, (t - t0) / ms));
      setV(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, ms, delay]);
  return v;
}

function shown(v: number, target: number) {
  if (target >= 100 || Number.isInteger(target)) return fmtShort(Math.round(v));
  return fmt(v, 1);
}

function NumberLine({ guess, answer, color }: { guess: number; answer: number; color: string }) {
  let lo = Math.floor(Math.log10(Math.min(guess, answer)) - 0.3);
  let hi = Math.ceil(Math.log10(Math.max(guess, answer)) + 0.3);
  while (hi - lo < 3) { if ((hi - lo) % 2) lo--; else hi++; }
  const pos = (v: number) => Math.min(96, Math.max(4, ((Math.log10(v) - lo) / (hi - lo)) * 100));
  const step = hi - lo > 4 ? Math.ceil((hi - lo) / 4) : 1; // najviše 5 oznaka, da se ne preklapaju na uskom ekranu
  const ticks: number[] = []; for (let e = lo; e <= hi; e += step) ticks.push(e);
  const g = pos(guess), a = pos(answer);
  const label = (e: number) => fmtShort(Math.pow(10, e));
  return (
    <div style={{ marginTop: 18, padding: '0 4px' }} role="img" aria-label={`Na logaritamskoj skali: tvoja procena ${fmt(guess)}, tačno ${fmt(answer)}`}>
      <div style={{ position: 'relative', height: 70 }}>
        <div style={{ position: 'absolute', left: `${Math.min(g, a)}%`, width: `${Math.abs(g - a)}%`, top: 52, height: 10, background: color, borderRadius: 5, transition: 'all .8s' }} />
        <div style={{ position: 'absolute', left: 0, right: 0, top: 56, height: 2, background: 'var(--ink)', opacity: .25 }} />
        {/* Crtica stoji tačno na vrednosti, a natpis se pomera unutra kod ivica, da ne izađe van ekrana */}
        <span style={{ position: 'absolute', left: `${a}%`, top: 42, width: 2, height: 10, marginLeft: -1, background: 'var(--green)' }} />
        <span style={{ position: 'absolute', left: `${a}%`, top: 22, transform: `translateX(-${a}%)`, fontSize: 12, fontWeight: 700, padding: '3px 8px', borderRadius: 999, background: 'var(--green)', color: '#fff', whiteSpace: 'nowrap', zIndex: 2 }}>Tačno: {fmtShort(answer)}</span>
        <div className="slide-x" style={{ position: 'absolute', left: `${g}%`, top: 0, width: 0, height: 52, zIndex: 1 }}>
          <span style={{ position: 'absolute', left: -1, top: 20, width: 2, height: 32, background: 'var(--ink)' }} />
          <span style={{ position: 'absolute', left: 0, top: 0, transform: `translateX(-${g}%)`, fontSize: 12, fontWeight: 700, padding: '3px 8px', borderRadius: 999, background: 'var(--ink)', color: '#fff', whiteSpace: 'nowrap' }}>Ti: {fmtShort(guess)}</span>
        </div>
      </div>
      <div style={{ position: 'relative', height: 16, marginTop: 4, fontSize: 12, color: 'var(--mute)' }}>
        {ticks.map((e) => { const x = pos(Math.pow(10, e)); return <span key={e} style={{ position: 'absolute', left: `${x}%`, transform: `translateX(-${x}%)`, whiteSpace: 'nowrap' }}>{label(e)}</span>; })}
      </div>
    </div>
  );
}

const SPREAD_TIER = [3, 3, 2, 1, 0, 1, 2, 3, 3] as const;

/** „Kako su svi pogađali”: procene svih igrača, od mnogo manje do mnogo više od tačnog. */
function Spread({ spread, mine, players, replay }: { spread: number[]; mine: number; players: number; replay: boolean }) {
  const max = Math.max(...spread, 1);
  const total = spread.reduce((a, b) => a + b, 0) || 1;
  const low = spread.slice(0, 4).reduce((a, b) => a + b, 0), high = spread.slice(5).reduce((a, b) => a + b, 0);
  const pct = (n: number) => Math.round((100 * n) / total);
  return (
    <div className="card" style={{ marginTop: 18, padding: '12px 16px 10px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
        <span style={{ fontWeight: 700 }}>Kako su svi pogađali</span>
        <span className="mute">{fmt(players)} {players === 1 ? 'igrač' : 'igrača'}{replay ? ' tog dana' : ''}</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 5, height: 84, marginTop: 10 }} role="img"
        aria-label={`${pct(low)}% igrača je potcenilo, ${pct(spread[4])}% je pogodilo (do 1,5×), ${pct(high)}% je precenilo`}>
        {spread.map((n, i) => (
          <div key={i} style={{ flex: 1, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', alignItems: 'center', gap: 3 }}>
            {i === mine && <span style={{ fontSize: 11, fontWeight: 800, lineHeight: 1 }}>ti</span>}
            <div className="growY" style={{ width: '100%', height: `${Math.max(5, (n / max) * 64)}px`, borderRadius: '4px 4px 0 0', animationDelay: `${i * 45}ms`,
              background: TIERS[SPREAD_TIER[i]].dot, opacity: i === mine ? 1 : .32, boxShadow: i === mine ? '0 0 0 2px var(--ink)' : 'none' }} />
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4, fontSize: 12, color: 'var(--mute)' }}>
        <span>← premalo</span><span style={{ fontWeight: 700, color: 'var(--ink)' }}>tačno</span><span>previše →</span>
      </div>
      <p className="small mute" style={{ margin: '8px 0 0' }}>
        Potcenilo <b style={{ color: 'var(--ink)' }}>{pct(low)}%</b> · pogodilo <b style={{ color: 'var(--ink)' }}>{pct(spread[4])}%</b> · precenilo <b style={{ color: 'var(--ink)' }}>{pct(high)}%</b>
      </p>
    </div>
  );
}

export default function RevealView({ r, seed, isLast, onNext }: { r: Reveal; seed: string; isLast: boolean; onNext: () => void }) {
  const t = TIERS[r.tier];
  const joke = questionJoke(r.tier, seed + r.question_id);
  const s = missSentence(r.factor, r.direction);
  const count = useCountUp(r.answer);
  const dim = t.ink === '#1D1F24' ? 'rgba(29,31,36,.18)' : 'rgba(255,253,248,.3)';
  const stampColor = r.tier === 1 ? 'var(--yellow)' : r.tier === 0 ? '#9FE0B5' : r.tier === 2 ? '#F7B27A' : '#FFB4A0';
  const lineColor = r.tier === 1 ? 'var(--yellow)' : t.color;
  return (
    <div className="stack grow split">
      <div className="banner" style={{ background: t.banner, color: t.ink, paddingBottom: 22 }}>
        <header className="hdr">
          <Logo ink={t.ink} pupil={t.ink === '#1D1F24' ? 'var(--accent)' : '#F3C64B'} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <span style={{ fontSize: 13, fontWeight: 700 }}>{r.is_replay ? 'Repriza · ' : ''}Pitanje {r.position} od 3</span>
            <MenuButton ink={t.ink} />
          </div>
        </header>
        <Progress done={r.position} ink={t.ink} dim={dim} />
        <p className="r-q">{r.question}</p>
        <div className="rise" style={{ display: 'flex', gap: 10, marginTop: 14 }}>
          <div style={{ flex: 1, minWidth: 0, background: 'var(--card)', color: 'var(--ink)', border: '2px solid var(--ink)', borderRadius: 18, padding: '10px 14px' }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--mute)' }}>Tvoja procena</div>
            <div className="r-num">{fmtShort(r.guess)}</div>
            <div style={{ fontSize: 12, color: 'var(--mute)' }}>{r.unit}</div>
          </div>
          <div style={{ flex: 1, minWidth: 0, background: 'var(--ink)', color: '#FFFDF8', border: '2px solid var(--ink)', borderRadius: 18, padding: '10px 14px' }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--yellow)' }}>Tačan odgovor</div>
            <div className="r-num" aria-label={fmt(r.answer)}>{shown(count, r.answer)}</div>
            <div style={{ fontSize: 12, color: '#CFC6B6' }}>{r.unit}</div>
          </div>
        </div>
        <span className="stamp stamp-in r-stamp" style={{ color: stampColor, ['--rot' as string]: '-3deg' }}>{t.stamp}</span>
        <p className="r-txt" style={{ marginTop: 14 }}>{s.pre}<b>{s.bold}</b>{s.post}</p>
        <p className="r-txt" style={{ marginTop: 6, fontStyle: 'italic' }}>{joke}</p>
      </div>
      <div className="side">

        <div className="stack grow" style={{ padding: '16px 20px 28px' }}>
          <p style={{ margin: 0, fontSize: 14, lineHeight: 1.45, color: 'var(--mute)' }}>
            {r.percentile === null
              ? <>Prvi si odgovorio na ovo pitanje. </>
              : <>Bolje si pogodio od <b style={{ color: 'var(--ink)' }}>{r.percentile}% igrača</b> koji su {r.is_replay ? 'igrali tog dana' : 'danas odgovorili na ovo pitanje'}. </>}
            Pitanje ti nosi <b style={{ color: 'var(--ink)' }}>{r.points} {r.points === 1 ? 'poen' : 'poena'}</b>.
          </p>
          <NumberLine guess={r.guess} answer={r.answer} color={lineColor} />
          {r.spread && r.spread.length === 9 && r.my_spread !== undefined && r.players > 1 && (
            <Spread spread={r.spread} mine={r.my_spread} players={r.players} replay={r.is_replay} />
          )}
          <div className="card" style={{ marginTop: 18 }}>
            <p style={{ margin: '0 0 10px', fontWeight: 700, fontSize: 15 }}>Kako se računa</p>
            <div className="stack" style={{ gap: 9, fontSize: 14, lineHeight: 1.4 }}>
              {r.steps.map((st, i) => (
                <div key={i} style={{ display: 'flex', gap: 10 }}>
                  <span style={{ flex: 'none', width: 22, height: 22, borderRadius: 11, background: 'var(--paper)', fontSize: 12, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</span>
                  <span>{st}</span>
                </div>
              ))}
            </div>
            {r.source && <p className="small mute" style={{ margin: '10px 0 0' }}>Izvor: {r.source}</p>}
          </div>
          <div className="grow" style={{ minHeight: 20 }} />
          <button className="btn" onClick={onNext} style={{ background: 'var(--ink)', color: '#fff', fontFamily: 'var(--body)', fontWeight: 700, fontSize: 18 }}>
            {isLast ? 'Rezultat dana' : 'Sledeće pitanje'} <Icon.arrow size={20} color="#FFFFFF" />
          </button>
        </div>
      </div>
    </div>
  );
}
