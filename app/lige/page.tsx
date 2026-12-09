'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Banner, ErrorBox, Eye, HeaderBack, Icon } from '@/components/ui';
import { useApp, useData } from '@/lib/store';
import { PERIOD_LABEL } from '@/lib/content';

export default function Lige() {
  const { api, me, toast } = useApp();
  const router = useRouter();
  const { data, err } = useData((a) => (me && !me.is_anon ? a.myLeagues() : Promise.resolve([])));
  const [code, setCode] = useState('');

  async function join(e: React.FormEvent) {
    e.preventDefault();
    if (me?.is_anon) { router.push('/prijava/'); return; }
    try { const r = await api.joinLeague(code); router.push(`/liga/?id=${r.id}`); } catch (er) { toast((er as Error).message); }
  }

  return (
    <div className="stack grow split">
      <Banner bg="var(--green)">
        <HeaderBack back="/" />
        <h1 className="h1" style={{ marginTop: 16, paddingRight: 92 }}>Moje lige</h1>
        <p className="lead" style={{ paddingRight: 92 }}>Isti dan, ista pitanja, samo tvoje društvo na tabeli.</p>
        <Eye size={80} style={{ position: 'absolute', right: 20, bottom: 24, transform: 'rotate(-7deg)' }} />
      </Banner>
      <div className="side">

        {me?.is_anon ? (
          <div className="card-bold" style={{ margin: '18px 20px 0' }}>
            <p className="display" style={{ margin: 0, fontSize: 20 }}>Za lige ti treba nalog</p>
            <p className="mute" style={{ margin: '4px 0 12px', fontSize: 14, lineHeight: 1.45 }}>Da bi tvoje društvo videlo tvoje poene i kad promeniš telefon. Besplatno je i traje pola minuta.</p>
            <Link href="/prijava/" style={{ height: 46, borderRadius: 999, background: 'var(--ink)', color: 'var(--card)', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Napravi nalog</Link>
          </div>
        ) : err ? <ErrorBox msg={err} /> : (
          <div className="stack" style={{ gap: 10, margin: '18px 20px 0' }}>
            {!data && <div className="skeleton" style={{ height: 140 }} />}
            {data?.length === 0 && <div className="dashed">Još nisi ni u jednoj ligi. Napravi svoju i pošalji link društvu, ili upiši kod koji su ti poslali.</div>}
            {data?.map((l) => {
              const myIdx = l.standings.findIndex((s) => s.me);
              const leader = l.standings[0];
              const lead = leader?.me ? (l.standings[0].points - (l.standings[1]?.points ?? 0)) : (leader?.points ?? 0) - (l.standings[myIdx]?.points ?? 0);
              return (
                <Link key={l.id} href={`/liga/?id=${l.id}`} className="card-bold" style={{ display: 'block', padding: '14px 16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span className="display grow" style={{ fontSize: 21, letterSpacing: -.4 }}>{l.name}</span>
                    <span style={{ padding: '3px 9px', borderRadius: 8, background: l.period === 'week' ? 'var(--yellow)' : 'var(--chip)', fontSize: 12, fontWeight: 800 }}>{PERIOD_LABEL[l.period]}</span>
                  </div>
                  <div style={{ marginTop: 10, display: 'flex', alignItems: 'flex-end', gap: 14 }}>
                    <div><div className="mute" style={{ fontSize: 12, fontWeight: 700 }}>Tvoje mesto</div><div className="display" style={{ fontSize: 30, lineHeight: 1.05 }}>{myIdx + 1}. <span className="mute" style={{ fontSize: 16 }}>od {l.members}</span></div></div>
                    <div className="grow" />
                    {leader && <div style={{ textAlign: 'right' }}><div className="mute" style={{ fontSize: 12, fontWeight: 700 }}>Vodi</div><div style={{ fontWeight: 700, fontSize: 14 }}>{leader.me ? 'ti' : leader.nickname}</div><div className="mute" style={{ fontSize: 13 }}>+{lead} poena</div></div>}
                  </div>
                  <div className="mute" style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
                    <Icon.clock size={15} color="#5E5A52" />{l.me_played ? `${l.played_today} od ${l.members} je već odigralo danas` : 'Ti još nisi odigrao danas'}
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        <div className="dashed" style={{ margin: '16px 20px 0' }}>
          <b>Besplatno:</b> jedna liga do 10 ljudi. Sa <Link href="/plus/" style={{ fontWeight: 700, textDecoration: 'underline' }}>Od oka+</Link> neograničeno liga i do 100 ljudi u svakoj.
        </div>
        <p className="h2" style={{ margin: '22px 20px 8px' }}>Uđi u ligu</p>
        <form onSubmit={join} className="card" style={{ margin: '0 20px' }}>
          <label htmlFor="kod" className="field-label">Kod pozivnice</label>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <input id="kod" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="npr. MIRIJEVO7" autoComplete="off" className="field display" style={{ flexGrow: 1, minWidth: 0, letterSpacing: 1, textTransform: 'uppercase' }} />
            <button className="btn-sm" style={{ padding: '0 18px' }} disabled={code.trim().length < 3}>Uđi</button>
          </div>
          <p className="mute small" style={{ margin: '8px 0 0' }}>Ili prosto otvori link koji su ti poslali.</p>
        </form>
        <div className="grow" style={{ minHeight: 20 }} />
        <div style={{ padding: '0 20px 20px' }}>
          <Link href={me?.is_anon ? '/prijava/' : '/lige/nova/'} className="btn btn-accent"><Icon.plus color="#fff" size={22} />Napravi ligu</Link>
        </div>
      </div>
    </div>
  );
}
