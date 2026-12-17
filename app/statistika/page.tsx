'use client';
import Link from 'next/link';
import { Banner, ErrorBox, HeaderClose, Loading } from '@/components/ui';
import { TIERS } from '@/lib/content';
import { longDate, shortDate } from '@/lib/date';
import { useApp, useData } from '@/lib/store';

function Tile({ label, value, sub }: { label: string; value: string | number; sub: string }) {
  return (
    <div style={{ background: 'var(--card)', border: '2px solid var(--ink)', borderRadius: 18, padding: '12px 14px', boxShadow: '3px 3px 0 var(--ink)' }}>
      <div className="mute" style={{ fontSize: 12, fontWeight: 700 }}>{label}</div>
      <div className="display" style={{ fontSize: 32, lineHeight: 1.1 }}>{value}</div>
      <div className="mute" style={{ fontSize: 12 }}>{sub}</div>
    </div>
  );
}

export default function Statistika() {
  const { me } = useApp();
  const { data: s, err } = useData((api) => api.stats());
  const maxTier = s ? Math.max(...s.tiers, 1) : 1;
  return (
    <div className="stack grow split">
      <Banner bg="var(--green)" style={{ paddingBottom: 24 }}>
        <HeaderClose />
        <h1 className="h1">Tvoja statistika</h1>
        <p className="lead" style={{ marginTop: 8 }}>
          {s?.first_play ? <>Igraš od {longDate(s.first_play)}. Ukupno {s.questions} {s.questions === 1 ? 'pitanje' : 'pitanja'}.</> : 'Još nisi odigrao nijedno pitanje.'}
        </p>
      </Banner>
      <div className="side">
        {err ? <ErrorBox msg={err} /> : !s ? <Loading h={400} /> : (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: 10, padding: '18px 20px 0' }}>
              <Tile label="Odigrano dana" value={s.days_played} sub={`od ${s.days_possible} ${s.days_possible === 1 ? 'mogućeg' : 'mogućih'}`} />
              <Tile label="Dana zaredom" value={s.streak} sub={`najduži niz: ${s.best_streak}`} />
              <Tile label="Prosek poena" value={s.avg_points ?? '—'} sub="od 300 dnevno" />
              <Tile label="Najbolji dan" value={s.best_day?.points ?? '—'} sub={s.best_day ? `dan #${s.best_day.day_number} · ${shortDate(s.best_day.date)}` : 'odigraj ceo dan'} />
            </div>
            <div style={{ padding: '22px 20px 0' }}>
              <p className="h2">Tvoje ocene</p>
              <div className="card stack" style={{ gap: 10, padding: '12px 16px' }}>
                {TIERS.map((t, i) => (
                  <div key={t.name} style={{ display: 'grid', gridTemplateColumns: '128px 1fr 28px', alignItems: 'center', gap: 10, fontSize: 14 }}>
                    <span style={{ fontWeight: 700 }}>{t.name}</span>
                    <span style={{ height: 12, borderRadius: 6, background: 'var(--paper)' }}><span className="growX" style={{ display: 'block', height: 12, width: `${(s.tiers[i] / maxTier) * 100}%`, borderRadius: 6, background: t.dot, animationDelay: `${i * 80}ms` }} /></span>
                    <span style={{ textAlign: 'right', fontWeight: 700 }}>{s.tiers[i]}</span>
                  </div>
                ))}
              </div>
            </div>
            <div style={{ padding: '22px 20px 0' }}>
              <p className="h2">Poeni u poslednjih 14 dana</p>
              <div className="card" style={{ padding: '14px 16px 10px' }}>
                <div style={{ display: 'flex', alignItems: 'flex-end', gap: 5, height: 110 }} role="img" aria-label="Poeni po danu, poslednjih 14 dana">
                  {s.last14.map((b, i) => {
                    const best = s.best_day && b.date === s.best_day.date, last = i === 13;
                    return <div key={b.date} className="growY" title={`${shortDate(b.date)}: ${b.points ?? 'nije igrano'}`} style={{ flex: 1, borderRadius: '4px 4px 0 0', animationDelay: `${i * 40}ms`, height: b.points === null ? 4 : `${Math.max(3, (b.points / 300) * 100)}%`, background: b.points === null ? 'var(--line)' : best ? 'var(--green)' : last ? 'var(--ink)' : 'var(--dash)' }} />;
                  })}
                </div>
                <div className="mute" style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6, fontSize: 12 }}><span>{shortDate(s.last14[0].date)}</span><span>siva crta = propušten dan</span><span>danas</span></div>
              </div>
            </div>
          </>
        )}
        <div className="grow" />
        {me?.is_anon ? (
          <div style={{ margin: '22px 20px 28px', background: 'var(--ink)', color: 'var(--card)', borderRadius: 20, padding: '16px 18px' }}>
            <p style={{ margin: 0, fontWeight: 700, fontSize: 16 }}>Igraš bez naloga</p>
            <p style={{ margin: '4px 0 12px', fontSize: 14, lineHeight: 1.45, color: '#E8E2D6' }}>Statistika se čuva samo na ovom uređaju. Napravi nalog da je ne izgubiš i da je vidiš i na računaru.</p>
            <Link href="/prijava/" style={{ height: 46, borderRadius: 999, background: 'var(--yellow)', color: 'var(--ink)', fontWeight: 700, fontSize: 15, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Prijavi se ili napravi nalog</Link>
          </div>
        ) : <div style={{ height: 28 }} />}
      </div>
    </div>
  );
}
