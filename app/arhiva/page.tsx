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
            {me?.is_plus && <span style={{ height: 28, padding: '0 10px', borderRadius: 8, background: 'var(--yellow)', color: 'var(--ink)', fontSize: 12, fontWeight: 800, display: 'flex', alignItems: 'center' }}>Od oka+</span>}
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
                const open = !future && d.has_questions && (today || played || data.is_plus || (isY && data.yesterday_free));
                // juče je besplatno i bez naloga, samo traži prijavu: bez katanca, vodi na prijavu
                const yForAnon = isY && !open && data.is_anon && !future && d.has_questions;
                const locked = !future && d.has_questions && !open && !yForAnon;
                const href = !d.has_questions || future ? undefined : today ? '/' : played ? `/kraj/?dan=${d.date}` : open ? `/?dan=${d.date}` : yForAnon ? '/prijava/' : '/plus/';
                const style: React.CSSProperties = {
                  aspectRatio: '1 / 1', borderRadius: 12, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 3,
                  background: future || !d.has_questions ? 'transparent' : isY && !played ? 'var(--yellow)' : 'var(--card)',
                  border: future || !d.has_questions ? '1px dashed var(--line)' : today || (isY && !played) ? '2px solid var(--ink)' : '1px solid var(--line)',
                };
                const inner = (<>
                  <span style={{ fontSize: 14, fontWeight: today ? 800 : 600, color: future || !d.has_questions ? '#B9AF9F' : 'var(--ink)' }}>{n}</span>
                  {played && d.tier !== null && <span className="dot" style={{ width: 8, height: 8, background: TIERS[d.tier].dot }} />}
                  {locked && <Icon.lock size={11} color="#8A8478" sw={2.6} />}
                </>);
                return href ? <Link key={d.date} href={href} style={style} aria-label={`${longDate(d.date)}${played ? ', odigrano' : locked ? ', zaključano' : ''}`}>{inner}</Link> : <span key={d.date} style={style}>{inner}</span>;
              })}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 10px', marginTop: 12, fontSize: 11.5, color: 'var(--mute)' }}>
              {TIERS.map((t) => <span key={t.name} style={{ display: 'flex', alignItems: 'center', gap: 5 }}><span className="dot" style={{ width: 8, height: 8, background: t.dot }} />{t.name}</span>)}
            </div>
          </div>
        )}

        {data && yDay?.has_questions && yDay.answered < 3 && !data.is_plus && (data.is_anon || data.yesterday_free) && (
          <div style={{ margin: '16px 20px 0', background: 'var(--ink)', color: 'var(--card)', borderRadius: 22, padding: '16px 18px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
              <span className="tag" style={{ background: 'var(--yellow)', transform: 'rotate(-2deg)' }}>Na račun kuće</span>
              <span style={{ fontSize: 12, color: '#E8E2D6' }}>važi do ponoći</span>
            </div>
            <p className="display" style={{ margin: '10px 0 0', fontSize: 20, lineHeight: 1.2 }}>{newcomer ? 'Jučerašnja pitanja su ti na poklon.' : 'Juče si preskočio. Repriza je besplatna.'}</p>
            <p style={{ margin: '4px 0 12px', fontSize: 14, lineHeight: 1.45, color: '#E8E2D6' }}>Odigraj pitanja od {longDate(yesterday)} kao da je juče. Samo za prijavljene igrače.</p>
            <Link href={data.is_anon ? '/prijava/' : `/?dan=${yesterday}`} style={{ height: 48, borderRadius: 999, background: 'var(--yellow)', color: 'var(--ink)', fontWeight: 700, fontSize: 16, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {data.is_anon ? 'Prijavi se i odigraj reprizu' : 'Odigraj jučerašnju reprizu'}
            </Link>
          </div>
        )}

        <div className="grow" />
        {data && !data.is_plus && (
          <div className="card-bold" style={{ margin: '16px 20px 28px', padding: '16px 18px' }}>
            <p className="display" style={{ margin: 0, fontSize: 20 }}>{missed > 0 ? `Propustio si ${missed} ${missed === 1 ? 'dan' : 'dana'} u ${MONTHS_LOC[data.month - 1]}` : newcomer ? 'Sve što je bilo pre tebe' : 'Ceo mesec na jednom mestu'}</p>
            <p className="mute" style={{ margin: '4px 0 14px', fontSize: 14, lineHeight: 1.45 }}>Arhiva je deo pretplate Od oka+. Današnja pitanja su uvek besplatna.</p>
            <Link href="/plus/" style={{ height: 52, borderRadius: 999, background: 'var(--accent)', color: '#fff', fontWeight: 700, fontSize: 17, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Otključaj arhivu</Link>
          </div>
        )}
        {data?.is_plus && <div style={{ height: 28 }} />}
      </div>
    </div>
  );
}
