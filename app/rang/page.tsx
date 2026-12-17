'use client';
import Link from 'next/link';
import { useState } from 'react';
import { Banner, ErrorBox, Icon, Loading, Logo, MenuButton, Rings } from '@/components/ui';
import { EMOJIS, PEARL_KINDS, pick, type EmojiKey } from '@/lib/content';
import { shortDate } from '@/lib/date';
import { fmt, fmtFactor, fmtShort } from '@/lib/format';
import { useApp, useData } from '@/lib/store';
import type { Pearl } from '@/lib/api/types';

const RANK_BG = ['#F3C64B', '#E6DFD2', '#EBCDB2'];

export default function Rang() {
  const { me } = useApp();
  const [scope, setScope] = useState<'today' | 'week'>('today');
  const lb = useData((api) => api.leaderboard(scope), [scope]);
  const pearls = useData((api) => api.pearls());
  const leagues = useData((api) => (me && !me.is_anon ? api.myLeagues() : Promise.resolve([])));
  const firstLeague = leagues.data?.[0];

  return (
    <div className="stack grow split">
      <Banner bg="var(--yellow)" ink="#1D1F24" style={{ paddingBottom: 22 }}>
        <Rings color="#1D1F24" style={{ right: -90, top: 10 }} />
        <header className="hdr"><Logo ink="#1D1F24" pupil="var(--accent)" /><div style={{ display: 'flex', alignItems: 'center', gap: 4 }}><span style={{ fontSize: 13, fontWeight: 700 }}>{me ? `#${me.day_number} · ${shortDate(me.today)}` : ''}</span><MenuButton ink="#1D1F24" /></div></header>
        <h1 className="h1">Rang lista</h1>
        <p className="lead" style={{ marginTop: 8 }}>Ko je danas najbolje procenio od oka, i čiji su promašaji ušli u bisere.</p>
      </Banner>
      <div className="side side-pad">
        <div className="tabs" style={{ marginTop: 16 }} role="tablist">
          <button role="tab" aria-selected={scope === 'today'} className={'tab' + (scope === 'today' ? ' on' : '')} onClick={() => setScope('today')}>Danas</button>
          <button role="tab" aria-selected={scope === 'week'} className={'tab' + (scope === 'week' ? ' on' : '')} onClick={() => setScope('week')}>Nedelja</button>
          <Link href={firstLeague ? `/liga/?id=${firstLeague.id}` : '/lige/'} className="tab" style={{ flex: 1.2 }}>
            {!firstLeague && <Icon.lock size={14} color="#5E5A52" />}Moja liga
          </Link>
        </div>
        <p className="small mute" style={{ margin: '8px 0 0' }}>Svako pitanje nosi do <b style={{ color: 'var(--ink)' }}>100 poena</b>. Što bliže, to više. Najviše 300 dnevno.</p>

        {lb.err ? <ErrorBox msg={lb.err} /> : !lb.data ? <div className="skeleton" style={{ height: 200, marginTop: 10 }} /> : (
          <>
            <div className="card" style={{ marginTop: 10, padding: '4px 14px' }}>
              {lb.data.top.length === 0 && <p className="mute small" style={{ margin: '12px 0' }}>Još niko nije igrao. Budi prvi.</p>}
              <div className="rows">
                {lb.data.top.map((r) => (
                  <div key={r.rank + r.nickname} style={{ height: 38, display: 'flex', alignItems: 'center', gap: 12, fontSize: 14 }}>
                    {r.rank <= 3 ? <span className="rank" style={{ background: RANK_BG[r.rank - 1] }}>{r.rank}</span> : <span style={{ width: 26, textAlign: 'center', fontWeight: 700, color: 'var(--mute)' }}>{r.rank}</span>}
                    <span style={{ flex: 1, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.nickname}{r.me && <span className="mute"> · ti</span>}</span>
                    <span style={{ fontWeight: 800 }}>{r.points}</span>
                  </div>
                ))}
              </div>
            </div>
            {lb.data.me ? (
              <div style={{ marginTop: 8, height: 46, padding: '0 14px', borderRadius: 14, background: 'var(--ink)', color: '#fff', display: 'flex', alignItems: 'center', gap: 12, fontSize: 14 }}>
                <span style={{ fontWeight: 700, color: 'var(--yellow)' }}>#{fmt(lb.data.me.rank)}</span><span style={{ flex: 1, fontWeight: 600 }}>Ti <span style={{ color: '#B9AF9F', fontWeight: 500 }}>od {fmt(lb.data.players)}</span></span><span style={{ fontWeight: 800 }}>{lb.data.me.points}</span>
              </div>
            ) : (
              <Link href="/" style={{ marginTop: 8, height: 46, padding: '0 14px', borderRadius: 14, border: '1.5px dashed var(--dash)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 14, fontWeight: 700 }}>
                {scope === 'today' ? 'Odigraj današnja pitanja i uđi na listu' : 'Ove nedelje još nisi igrao'}<Icon.chev size={18} />
              </Link>
            )}
          </>
        )}

        {me?.is_anon && (
          <div style={{ marginTop: 10, background: 'var(--yellow)', border: '2px solid var(--ink)', borderRadius: 18, padding: '14px 16px', boxShadow: '4px 4px 0 var(--ink)' }}>
            <p className="display" style={{ margin: 0, fontSize: 19, lineHeight: 1.2 }}>{me.streak > 1 ? `Tvoj niz od ${me.streak} dana visi o koncu` : 'Ne daj da ti mesto ode u vetar'}</p>
            <p style={{ margin: '4px 0 0', fontSize: 14, lineHeight: 1.45 }}>Bez naloga se tvoje mesto, niz i statistika čuvaju samo na ovom uređaju. Obrišeš istoriju pregledača i sve kreće od nule.</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 12px', margin: '10px 0 12px', fontSize: 13, fontWeight: 700 }}>
              {['Napredak na svim uređajima', 'Istorija odgovora', 'Besplatna repriza jučerašnjeg dana'].map((t) => <span key={t} style={{ display: 'flex', alignItems: 'center', gap: 5 }}><Icon.check size={14} />{t}</span>)}
            </div>
            <Link href="/prijava/" style={{ height: 46, borderRadius: 999, background: 'var(--ink)', color: 'var(--card)', fontWeight: 700, fontSize: 15, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Prijavi se ili napravi nalog</Link>
          </div>
        )}

        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginTop: 18 }}>
          <h2 className="display" style={{ margin: 0, fontSize: 24 }}>Biseri dana</h2>
          <span className="small mute">anonimno</span>
        </div>
        {pearls.err ? <ErrorBox msg={pearls.err} /> : !pearls.data ? <div className="skeleton" style={{ height: 160, marginTop: 10 }} /> : pearls.data.locked ? (
          <div className="dashed" style={{ marginTop: 10 }}>
            <b>Biseri se otkrivaju kad završiš današnja tri pitanja.</b> U njima su tačni odgovori, pa ne želimo da ti pokvarimo igru.
            <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 8, fontWeight: 700 }}>Igraj današnja pitanja <Icon.chev size={16} /></Link>
          </div>
        ) : pearls.data.items?.length ? (
          <div className="stack" style={{ gap: 10, marginTop: 10 }}>
            {pearls.data.items.map((p) => <PearlCard key={p.answer_id} p={p} />)}
          </div>
        ) : <p className="mute small">Danas još nema bisera.</p>}
      </div>
    </div>
  );
}

function PearlCard({ p: init }: { p: Pearl }) {
  const { api, toast } = useApp();
  const [p, setP] = useState(init);
  const [bounce, setBounce] = useState<string | null>(null);
  const k = PEARL_KINDS[p.kind];
  async function react(e: EmojiKey) {
    const next = p.mine === e ? null : e;
    const counts = { ...p.counts };
    if (p.mine) counts[p.mine]--;
    if (next) counts[next]++;
    setP({ ...p, mine: next, counts }); setBounce(next);
    try { await api.react(p.answer_id, next); } catch (er) { toast((er as Error).message); setP(p); }
  }
  return (
    <div className="card" style={{ padding: '12px 16px' }}>
      <span className="tag" style={{ background: k.color, transform: `rotate(${p.kind === 'over' ? -2 : 2}deg)` }}>{k.title}</span>
      <div style={{ marginTop: 6, display: 'flex', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}>
        <span className="display" style={{ fontSize: 26 }}>{fmtShort(p.guess)}</span>
        <span className="small mute">tačno: {fmtShort(p.answer)} · {fmtFactor(p.factor)} {k.word}</span>
      </div>
      <p style={{ margin: '2px 0 0', fontSize: 13 }} className="mute">{p.short_title} ({p.unit})</p>
      <p style={{ margin: '2px 0 0', fontSize: 14, fontStyle: 'italic' }}>{pick(k.jokes, p.answer_id)}</p>
      <div style={{ display: 'flex', gap: 6, marginTop: 10 }}>
        {EMOJIS.map((e) => {
          const on = p.mine === e.key;
          return (
            <button key={e.key} onClick={() => react(e.key)} aria-pressed={on} aria-label={`${e.label}, ${p.counts[e.key]} reakcija`}
              style={{ height: 34, padding: '0 10px', borderRadius: 999, border: on ? '1.5px solid var(--ink)' : '1px solid var(--line)', background: on ? 'var(--yellow)' : 'transparent', fontWeight: on ? 700 : 600, fontSize: 13, cursor: 'pointer' }}>
              <span className={bounce === e.key && on ? 'bounce' : ''} style={{ display: 'inline-block' }}>{e.char}</span> {p.counts[e.key]}
            </button>
          );
        })}
      </div>
    </div>
  );
}
