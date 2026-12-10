'use client';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { Countdown, ErrorBox, Icon, Loading, Logo, MenuButton, Rings } from '@/components/ui';
import { DAY_JOKES, TIERS, dayDirection, dayTitle, pick } from '@/lib/content';
import { shortDate } from '@/lib/date';
import { fmt, fmtFactor } from '@/lib/format';
import { useApp, useData } from '@/lib/store';
import type { DaySummary } from '@/lib/api/types';
import { drawShareCard, shareOrDownload } from '@/lib/shareImage';

export default function Page() { return <Suspense fallback={<Loading h={500} />}><Kraj /></Suspense>; }

/** Šta se desilo na pitanju: pogodak, previše ili premalo. */
function rowLabel(r: { tier: number; direction?: number }) {
  if (r.direction === undefined) return TIERS[r.tier].name;
  return r.tier === 0 || r.direction === 0 ? 'Pogodak' : r.direction > 0 ? 'Previše' : 'Premalo';
}

const SQUARES = ['🟩', '🟨', '🟧', '🟥'];

function Kraj() {
  const params = useSearchParams();
  const dan = params.get('dan') ?? undefined;
  const router = useRouter();
  const { me } = useApp();
  const { data, err, loaded } = useData((api) => api.daySummary(dan), [dan]);
  useEffect(() => { if (loaded && !data) router.replace('/' + (dan ? `?dan=${dan}` : '')); }, [loaded, data, dan, router]);

  if (err) return <ErrorBox msg={err} />;
  if (!data) return <Loading h={600} />;
  return <Summary s={data} seed={me?.id ?? ''} />;
}

function Summary({ s, seed }: { s: DaySummary; seed: string }) {
  const { toast, me, refresh } = useApp();
  // niz se menja čim se završi dan, pa osveži podatke o igraču
  useEffect(() => { refresh().catch(() => {}); }, [refresh]);
  const streak = s.is_replay ? 0 : me?.streak ?? 0;
  const [imgBusy, setImgBusy] = useState(false);
  const t = TIERS[s.tier];
  const title = dayTitle(s.tier, dayDirection(s.rows));
  const joke = pick(DAY_JOKES[s.tier], seed + s.date);
  const filled = Math.round(s.percentile / 5);
  const alone = s.players <= 1;
  const max = Math.max(...s.histogram, 1);
  const [copied, setCopied] = useState(false);
  const shareText = `Od oka #${s.day_number}${s.is_replay ? ' (repriza)' : ''} · ${alone ? `${s.points} poena` : `bolji od ${s.percentile}% igrača`}\n${s.rows.map((r) => SQUARES[r.tier]).join('')}\n${title}\n${typeof location !== 'undefined' ? location.host : 'odoka.rs'}`;

  async function share() {
    try {
      if (navigator.share && matchMedia('(pointer: coarse)').matches) { await navigator.share({ text: shareText }); return; }
      await navigator.clipboard.writeText(shareText);
      setCopied(true); setTimeout(() => setCopied(false), 2200);
    } catch (e) { if ((e as Error).name !== 'AbortError') toast('Kopiranje nije uspelo. Označi tekst i kopiraj ručno.'); }
  }

  async function shareImage() {
    setImgBusy(true);
    try {
      const blob = await drawShareCard({
        dayNumber: s.day_number, dateLabel: shortDate(s.date), tier: s.tier, title, streak,
        // „bolji od 0%” nema smisla, tada (i kad je igrač sam) pokaži poene
        ...(alone || s.percentile < 1
          ? { lead: s.is_replay ? 'U reprizi sam skupio' : 'Danas sam skupio', headline: `${s.points} od 300 poena` }
          : { lead: s.is_replay ? 'U reprizi sam bio' : 'Danas sam bio', headline: `bolji od ${s.percentile}% igrača` }),
        rows: s.rows.map((r) => ({ tier: r.tier, factor: fmtFactor(r.factor), label: rowLabel(r) })),
        host: location.host,
      });
      const how = await shareOrDownload(blob, `od-oka-${s.day_number}.png`, shareText);
      if (how === 'downloaded') toast('Slika je sačuvana.');
    } catch (e) { if ((e as Error).name !== 'AbortError') toast('Slika nije uspela. Probaj tekst.'); }
    finally { setImgBusy(false); }
  }

  return (
    <div className="stack grow split">
      <div className="banner" style={{ background: t.banner, color: t.ink }}>
        <Rings color={t.ink} style={{ left: -110, top: 120, opacity: .16 }} />
        <header className="hdr">
          <Logo ink={t.ink} pupil={t.ink === '#1D1F24' ? '#FFFDF8' : '#F3C64B'} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <span style={{ fontSize: 13, fontWeight: 700 }}>#{s.day_number} · {shortDate(s.date)}</span>
            <MenuButton ink={t.ink} />
          </div>
        </header>
        <p style={{ margin: '16px 0 0', fontSize: 13, fontWeight: 700, letterSpacing: .3, textTransform: 'uppercase' }}>{s.is_replay ? 'Repriza je gotova' : 'Dan je gotov'} · 3 od 3</p>
        {alone ? (
          <>
            <p style={{ margin: '14px 0 0', fontSize: 17, fontWeight: 600 }}>Prvi si {s.is_replay ? 'odigrao ovaj dan' : 'završio današnji dan'}. Skupio si</p>
            <div className="display" style={{ fontSize: 60, lineHeight: 1, letterSpacing: -2 }}>{s.points} poena</div>
            <p style={{ margin: '8px 0 0', fontSize: 14 }}>Procenat igrača stiže čim se jave ostali.</p>
          </>
        ) : (
          <>
            <p style={{ margin: '14px 0 0', fontSize: 17, fontWeight: 600 }}>{s.is_replay ? 'Bio si bolji od' : 'Danas si bio bolji od'}</p>
            <div className="display" style={{ fontSize: 60, lineHeight: 1, letterSpacing: -2 }}>{s.percentile}% igrača</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(10, minmax(0,1fr))', gap: '6px 4px', marginTop: 14 }} role="img" aria-label={`Od 20 figura, ${filled} su igrači od kojih si bio bolji`}>
              {Array.from({ length: 20 }, (_, i) => (
                <svg key={i} viewBox="0 0 24 30" style={{ width: '100%', height: 30 }} aria-hidden="true">
                  <g className="pop" style={{ animationDelay: `${300 + i * 45}ms` }}>
                    <circle cx="12" cy="7" r="5.5" fill={i < filled ? t.ink : t.ink === '#1D1F24' ? 'rgba(29,31,36,.22)' : 'rgba(255,253,248,.3)'} />
                    <path d="M2.5 29c0-7 4-12 9.5-12s9.5 5 9.5 12z" fill={i < filled ? t.ink : t.ink === '#1D1F24' ? 'rgba(29,31,36,.22)' : 'rgba(255,253,248,.3)'} />
                  </g>
                </svg>
              ))}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, fontSize: 12, fontWeight: 600 }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><span className="dot" style={{ background: t.ink }} />Bio si bolji od njih</span>
              <span>1 figura = 5% igrača</span>
            </div>
          </>
        )}
        <span className="stamp stamp-in" style={{ maxWidth: 300, margin: '20px auto 0', padding: '9px 18px 11px', fontSize: 24, lineHeight: 1.1, ['--rot' as string]: '2deg' }}>{title}</span>
        <p style={{ margin: '14px 0 0', textAlign: 'center', fontSize: 15, fontStyle: 'italic' }}>{joke}</p>
      </div>
      <div className="side">

        <div className="stack grow" style={{ padding: '18px 20px 28px' }}>
          {streak > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12, padding: '10px 14px', background: 'var(--ink)', color: '#FFFDF8', borderRadius: 16 }}>
              <Icon.flame size={26} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="display" style={{ fontSize: 20, lineHeight: 1.1 }}>{streak} {streak === 1 ? 'dan' : 'dana'} zaredom</div>
                <div style={{ fontSize: 13, color: '#CFC6B6' }}>{streak === 1 ? 'Dođi sutra da niz krene.' : 'Ne prekidaj niz, nova pitanja su u ponoć.'}</div>
              </div>
            </div>
          )}
          <div className="stack" style={{ gap: 6 }}>
            {s.rows.map((r) => (
              <div key={r.question_id} style={{ height: 48, padding: '0 14px', background: 'var(--card)', border: '1px solid var(--line)', borderRadius: 14, display: 'flex', alignItems: 'center', gap: 12, fontSize: 14 }}>
                <span className="dot" style={{ background: TIERS[r.tier].dot }} />
                <span style={{ flex: 1, fontWeight: 600, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.short_title}</span>
                <span className="mute">{rowLabel(r)}</span>
                <span style={{ minWidth: 52, textAlign: 'right', fontWeight: 700 }}>{fmtFactor(r.factor)}</span>
              </div>
            ))}
            <p className="small mute" style={{ margin: '2px 0 0' }}>Ukupno <b style={{ color: 'var(--ink)' }}>{s.points} poena</b> od 300 mogućih.</p>
          </div>

          {!alone && (
            <div className="card" style={{ marginTop: 14, padding: '12px 16px 10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}><span style={{ fontWeight: 700 }}>Gde si među ostalima</span><span className="mute">{fmt(s.players)} {s.is_replay ? 'tog dana' : 'danas'}</span></div>
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 5, height: 54, marginTop: 10 }} role="img" aria-label="Raspodela prosečnog promašaja svih igrača">
                {s.histogram.map((h, i) => <div key={i} className="growY" style={{ flex: 1, height: `${Math.max(4, (h / max) * 100)}%`, background: i === s.my_bucket ? 'var(--accent)' : 'var(--line)', borderRadius: '4px 4px 0 0', animationDelay: `${i * 50}ms` }} />)}
              </div>
              <div style={{ position: 'relative', height: 16, marginTop: 4, fontSize: 12, color: 'var(--mute)' }}>
                <span style={{ position: 'absolute', left: 0 }}>1×</span>
                <span style={{ position: 'absolute', left: `${((s.my_bucket + .5) / 8) * 100}%`, transform: 'translateX(-50%)', fontWeight: 700, color: 'var(--ink)' }}>ti</span>
                <span style={{ position: 'absolute', right: 0 }}>30×+</span>
              </div>
            </div>
          )}

          <div style={{ marginTop: 14, border: '1.5px dashed var(--dash)', borderRadius: 16, padding: '12px 14px', fontFamily: 'var(--mono)', fontSize: 13, lineHeight: 1.6 }} aria-label="Ovo se deli">
            <div style={{ fontWeight: 700 }}>Od oka #{s.day_number} · {alone ? `${s.points} poena` : `bolji od ${s.percentile}% igrača`}</div>
            <div style={{ display: 'flex', gap: 4, margin: '3px 0' }}>{s.rows.map((r) => <span key={r.question_id} style={{ width: 16, height: 16, borderRadius: 4, background: TIERS[r.tier].dot }} />)}</div>
            <div>{title}</div>
          </div>

          <div className="grow" style={{ minHeight: 18 }} />
          <div style={{ display: 'flex', gap: 10 }}>
            <button onClick={share} className="btn" style={{ flex: 1.4, height: 56, background: 'var(--accent)', color: '#fff', fontFamily: 'var(--body)', fontWeight: 700, fontSize: 17, boxShadow: '0 14px 28px -12px rgba(196,64,31,.7)' }}>
              {copied ? <><Icon.check size={19} color="#fff" />Kopirano</> : <><Icon.share size={19} color="#fff" />Podeli</>}
            </button>
            <Link href="/rang/" className="btn btn-outline" style={{ flex: 1, height: 56 }}>Rang lista</Link>
          </div>
          <button onClick={shareImage} disabled={imgBusy} className="btn btn-outline" style={{ marginTop: 10, height: 48, fontSize: 15 }}>
            {imgBusy ? 'Pravim sliku…' : 'Podeli kao sliku'}
          </button>
          <p className="center small mute" style={{ margin: '12px 0 0' }}>Nova pitanja za <Countdown /></p>
        </div>
      </div>
    </div>
  );
}
