'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Banner, ErrorBox, Icon, Logo, MenuButton } from '@/components/ui';
import { TIERS } from '@/lib/content';
import { MONTHS, addDays, longDate, weekdayIndex } from '@/lib/date';
import { useApp, useData } from '@/lib/store';

const MONTHS_LOC = ['januaru', 'februaru', 'martu', 'aprilu', 'maju', 'junu', 'julu', 'avgustu', 'septembru', 'oktobru', 'novembru', 'decembru'];

export default function Arhiva() {
  const { me } = useApp();
  const [ym, setYm] = useState<[number, number] | null>(null);
  useEffect(() => { if (me && !ym) setYm([Number(me.today.slice(0, 4)), Number(me.today.slice(5, 7))]); }, [me, ym]);
  const { data, err } = useData((api) => (ym ? api.archive(ym[0], ym[1]) : Promise.resolve(null)), [ym?.[0], ym?.[1]]);

  const shift = (d: number) => setYm((cur) => { if (!cur) return cur; const [y, m] = cur; const n = m + d; return n < 1 ? [y - 1, 12] : n > 12 ? [y + 1, 1] : [y, n]; });
  const canNext = !!data && `${data.year}-${String(data.month).padStart(2, '0')}` < data.today.slice(0, 7);
  const canPrev = !!data && `${data.year}-${String(data.month).padStart(2, '0')}` > data.launch_date.slice(0, 7);
  const yesterday = data ? addDays(data.today, -1) : '';
  const yDay = data?.days.find((d) => d.date === yesterday);
  // Propušteni su samo dani otkad igrač postoji; novom igraču ne pišemo da je „propustio” dane pre nego što je stigao
  const since = me?.created_at ? me.created_at.slice(0, 10) : '';
  const missed = data ? data.days.filter((d) => d.has_questions && d.date < data.today && d.date >= since && d.answered < 3).length : 0;
  const newcomer = !!data && since >= data.today;
  const offset = data ? weekdayIndex(data.days[0].date) : 0;

  return (
    <div className="stack grow split">
      <Banner bg="#1D1F24" style={{ paddingBottom: 22 }}>
        <header className="hdr">
          <Logo ink="#FFFDF8" pupil="#F3C64B" />
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <MenuButton />
          </div>
        </header>
        <h1 className="h1">Arhiva</h1>
        <p className="lead" style={{ marginTop: 8, color: '#E8E2D6' }}>Odigraj svaki dan koji si propustio. Ista tri pitanja kao i tog dana.</p>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 16 }}>
          <button aria-label="Prethodni mesec" disabled={!canPrev} onClick={() => shift(-1)} className="iconbtn" style={{ border: '1.5px solid #5E5A52', opacity: canPrev ? 1 : .4 }}><Icon.chevL size={18} color="#FFFDF8" /></button>
          <span className="display" style={{ fontSize: 20 }}>{data ? `${MONTHS[data.month - 1]} ${data.year}` : ' '}</span>
          <button aria-label="Sledeći mesec" disabled={!canNext} onClick={() => shift(1)} className="iconbtn" style={{ border: '1.5px solid #5E5A52', opacity: canNext ? 1 : .4 }}><Icon.chev size={18} color="#FFFDF8" /></button>
        </div>
      </Banner>
      <div className="side">

        {err ? <ErrorBox msg={err} /> : (
          <div style={{ padding: '18px 20px 0' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0,1fr))', gap: 6, textAlign: 'center', fontSize: 12, fontWeight: 700, color: 'var(--mute)' }}>
              {['P', 'U', 'S', 'Č', 'P', 'S', 'N'].map((d, i) => <span key={i}>{d}</span>)}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0,1fr))', gap: 6, marginTop: 8, minHeight: 230 }}>
              {Array.from({ length: offset }, (_, i) => <span key={'e' + i} />)}
              {data?.days.map((d) => {
                const n = Number(d.date.slice(8));
                const future = d.date > data.today, today = d.date === data.today, isY = d.date === yesterday;
                const played = d.answered === 3;
                // Cela arhiva je besplatna; gost samo treba da napravi nalog (bez katanca, vodi na prijavu)
                const open = !future && d.has_questions && (today || played || !data.is_anon);
                const needsLogin = !future && d.has_questions && !open;
                const href = !d.has_questions || future ? undefined : today ? '/' : played ? `/kraj/?dan=${d.date}` : needsLogin ? '/prijava/' : `/?dan=${d.date}`;
                const style: React.CSSProperties = {
                  aspectRatio: '1 / 1', borderRadius: 12, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 3,
                  background: future || !d.has_questions ? 'transparent' : isY && !played ? 'var(--yellow)' : 'var(--card)',
                  border: future || !d.has_questions ? '1px dashed var(--line)' : today || (isY && !played) ? '2px solid var(--ink)' : '1px solid var(--line)',
                };
                const inner = (<>
                  <span style={{ fontSize: 14, fontWeight: today ? 800 : 600, color: future || !d.has_questions ? '#B9AF9F' : 'var(--ink)' }}>{n}</span>
                  {played && d.tier !== null && <span className="dot" style={{ width: 8, height: 8, background: TIERS[d.tier].dot }} />}
                </>);
                return href ? <Link key={d.date} href={href} style={style} aria-label={`${longDate(d.date)}${played ? ', odigrano' : ''}`}>{inner}</Link> : <span key={d.date} style={style}>{inner}</span>;
              })}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 10px', marginTop: 12, fontSize: 11.5, color: 'var(--mute)' }}>
              {TIERS.map((t) => <span key={t.name} style={{ display: 'flex', alignItems: 'center', gap: 5 }}><span className="dot" style={{ width: 8, height: 8, background: t.dot }} />{t.name}</span>)}
            </div>
          </div>
        )}

        {data && data.is_anon && yDay?.has_questions && yDay.answered < 3 && (
          <div style={{ margin: '16px 20px 0', background: 'var(--ink)', color: 'var(--card)', borderRadius: 22, padding: '16px 18px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
              <span className="tag" style={{ background: 'var(--yellow)', transform: 'rotate(-2deg)' }}>Besplatno</span>
            </div>
            <p className="display" style={{ margin: '10px 0 0', fontSize: 20, lineHeight: 1.2 }}>{newcomer ? 'Igraj i pitanja od pre nego što si stigao.' : 'Juče si preskočio? Odigraj ga sada.'}</p>
            <p style={{ margin: '4px 0 12px', fontSize: 14, lineHeight: 1.45, color: '#E8E2D6' }}>Cela arhiva je besplatna. Treba ti samo nalog, da se rezultati ne izgube.</p>
            <Link href="/prijava/" style={{ height: 48, borderRadius: 999, background: 'var(--yellow)', color: 'var(--ink)', fontWeight: 700, fontSize: 16, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              Napravi nalog i igraj arhivu
            </Link>
          </div>
        )}

        <div className="grow" />
        <div style={{ height: 28 }} />
      </div>
    </div>
  );
}
