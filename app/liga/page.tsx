'use client';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { Banner, ErrorBox, HeaderBack, Icon, Loading, Toggle } from '@/components/ui';
import { PERIOD_LABEL } from '@/lib/content';
import { fmt, fmtFactor, fmtShort, plural } from '@/lib/format';
import { useApp, useData } from '@/lib/store';
import type { LeagueDetail } from '@/lib/api/types';

export default function Page() { return <Suspense fallback={<Loading h={500} />}><Liga /></Suspense>; }

const RANK_BG = ['#F3C64B', '#E6DFD2', '#EBCDB2'];
const SCOPE_LABEL = { week: 'Ova nedelja', month: 'Ovaj mesec', season: 'Sezona' };

function Liga() {
  const params = useSearchParams();
  const router = useRouter();
  const { api, me, toast } = useApp();
  const id = params.get('id');
  const kod = params.get('kod');

  // ulazak preko linka: /liga/?kod=MIRIJEVO7
  useEffect(() => {
    if (!kod || !me) return;
    if (me.is_anon) { localStorage.setItem('odoka.joinCode', kod); router.replace('/prijava/'); return; }
    api.joinLeague(kod).then((r) => { toast(r.already ? 'Već si u ovoj ligi.' : 'Ušao si u ligu.'); router.replace(`/liga/?id=${r.id}`); })
      .catch((e) => { toast(e.message); router.replace('/lige/'); });
  }, [kod, me, api, router, toast]);

  const [scope, setScope] = useState<'period' | 'today' | 'all'>('period');
  const { data: l, err, reload } = useData((a) => (id ? a.league(id, scope) : Promise.resolve(null)), [id, scope]);
  const [settings, setSettings] = useState(false);
  useEffect(() => { if (!id && !kod) router.replace('/lige/'); }, [id, kod, router]);

  if (kod) return <Loading h={500} />;
  if (err) return <ErrorBox msg={err} />;
  if (!l) return <Loading h={500} />;

  const link = typeof location !== 'undefined' ? `${location.origin}/liga/?kod=${l.code}` : '';
  async function invite() {
    const text = `Uđi u moju ligu „${l!.name}” na Od oka: ${link}`;
    try {
      if (navigator.share && matchMedia('(pointer: coarse)').matches) await navigator.share({ text });
      else { await navigator.clipboard.writeText(link); toast('Link za ligu je kopiran.'); }
    } catch { /* korisnik odustao */ }
  }
  const sub = [`${l.members} ${plural(l.members, 'član', 'člana', 'članova')}`, `${PERIOD_LABEL[l.period] === 'sezona' ? 'sezonska' : PERIOD_LABEL[l.period].replace('no', 'na')} tabela`];
  if (l.days_to_reset) sub.push(`${l.days_to_reset} ${plural(l.days_to_reset, 'dan', 'dana', 'dana')} do nulovanja`);

  return (
    <div className="stack grow split">
      <Banner bg="var(--green)" style={{ paddingBottom: 24, overflow: 'visible' }}>
        <HeaderBack back="/lige/" right={<button aria-label="Podešavanja lige" className="iconbtn edge-r" onClick={() => setSettings(true)}><Icon.gear color="#FFFDF8" /></button>} />
        <h1 className="display" style={{ margin: '14px 0 0', fontSize: 34, lineHeight: 1.02, letterSpacing: -1 }}>{l.name}</h1>
        <p style={{ margin: '8px 0 0', fontSize: 14 }}>{sub.join(' · ')}</p>
      </Banner>
      <div className="side">
        <div style={{ margin: '-12px 20px 0', position: 'relative', background: 'var(--yellow)', border: '2px solid var(--ink)', borderRadius: 18, padding: '12px 14px', boxShadow: '4px 4px 0 var(--ink)', display: 'flex', alignItems: 'center', gap: 12 }}>
          <div className="grow" style={{ minWidth: 0 }}>
            <p className="mute" style={{ margin: 0, fontSize: 12, fontWeight: 700 }}>Kod za ulazak</p>
            <p className="display" style={{ margin: '1px 0 0', fontSize: 24, letterSpacing: 1.5 }}>{l.code}</p>
          </div>
          <button className="btn-sm" onClick={invite}><Icon.share size={16} color="#FFFDF8" />Pozovi</button>
        </div>
        <div className="tabs" style={{ margin: '16px 20px 0' }} role="tablist">
          {([['period', SCOPE_LABEL[l.period]], ['today', 'Danas'], ['all', 'Sve vreme']] as const).map(([k, t]) => (
            <button key={k} role="tab" aria-selected={scope === k} className={'tab' + (scope === k ? ' on' : '')} onClick={() => setScope(k)}>{t}</button>
          ))}
        </div>
        <div className="card rows" style={{ margin: '12px 20px 0', padding: '4px 14px' }}>
          {l.rows.map((r) => (
            <div key={r.user_id} style={{ height: 46, display: 'flex', alignItems: 'center', gap: 10, fontSize: 14 }}>
              {r.rank <= 3 ? <span className="rank" style={{ background: RANK_BG[r.rank - 1] }}>{r.rank}</span> : <span style={{ flex: 'none', width: 26, textAlign: 'center', fontWeight: 700, color: 'var(--mute)' }}>{r.rank}</span>}
              <span style={{ flex: 1, minWidth: 0, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: r.played_today || r.me ? 'var(--ink)' : 'var(--mute)' }}>{r.nickname}{r.me && <span style={{ fontWeight: 700, color: 'var(--mute)' }}> · ti</span>}</span>
              {!r.played_today ? <span style={{ flex: 'none', padding: '2px 7px', borderRadius: 7, background: 'var(--paper)', fontSize: 11, fontWeight: 700, color: 'var(--mute)' }}>nije igrao/la</span>
                : r.delta ? <span style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: 2, fontSize: 12, fontWeight: 700, color: r.delta > 0 ? 'var(--green)' : 'var(--red)' }}>{r.delta > 0 ? <Icon.up size={13} /> : <Icon.down size={13} />}{Math.abs(r.delta)}</span>
                : <span style={{ flex: 'none', width: 17 }} />}
              <span style={{ flex: 'none', width: 48, textAlign: 'right', fontWeight: 800 }}>{fmt(r.points)}</span>
            </div>
          ))}
        </div>
        <p className="mute small" style={{ margin: '10px 20px 0' }}>Strelica pokazuje promenu mesta od juče.</p>
        {l.pearl && (
          <div className="card-bold" style={{ margin: '18px 20px 0', borderRadius: 20, padding: '13px 16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
              <p className="display" style={{ margin: 0, fontSize: 19 }}>Biser lige</p><span className="mute" style={{ fontSize: 12, fontWeight: 700 }}>juče</span>
            </div>
            <div style={{ marginTop: 8, display: 'flex', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}>
              <span className="display" style={{ fontSize: 24 }}>{fmtShort(l.pearl.guess)}</span>
              <span className="mute small">tačno: {fmtShort(l.pearl.answer)} · {fmtFactor(l.pearl.factor)} {l.pearl.direction > 0 ? 'previše' : 'premalo'}</span>
            </div>
            <p style={{ margin: '6px 0 0', fontSize: 14, lineHeight: 1.4 }}><b>{l.pearl.nickname}</b> na pitanju „{l.pearl.short_title}”.</p>
          </div>
        )}
        <div className="grow" style={{ minHeight: 20 }} />
        <div style={{ padding: '0 20px 20px', display: 'flex', gap: 10 }}>
          <Link href="/" className="btn btn-accent" style={{ flexGrow: 1, height: 56, fontSize: 17 }}>Igraj današnja pitanja</Link>
          <button aria-label="Podeli tabelu" onClick={invite} style={{ flex: 'none', width: 56, height: 56, border: '2px solid var(--ink)', borderRadius: 28, background: 'var(--card)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}><Icon.share size={20} /></button>
        </div>
        {settings && <Settings l={l} onClose={() => setSettings(false)} onChanged={reload} />}
      </div>
    </div>
  );
}

function Settings({ l, onClose, onChanged }: { l: LeagueDetail; onClose: () => void; onChanged: () => void }) {
  const { api, toast, refresh } = useApp();
  const router = useRouter();
  const [name, setName] = useState(l.name);
  const [sure, setSure] = useState(false);
  return (
    <div className="sheet-bg" onClick={onClose} role="dialog" aria-modal="true" aria-label="Podešavanja lige">
      <div className="sheet" onClick={(e) => e.stopPropagation()} style={{ maxHeight: '85dvh', overflowY: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <p className="h2" style={{ margin: 0 }}>{l.is_owner ? 'Podešavanja lige' : 'Liga'}</p>
          <button className="iconbtn edge-r" aria-label="Zatvori" onClick={onClose}><Icon.close /></button>
        </div>
        {l.is_owner && (
          <>
            <div className="card" style={{ marginTop: 10 }}>
              <label htmlFor="ln" className="field-label">Ime lige</label>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <input id="ln" value={name} maxLength={30} onChange={(e) => setName(e.target.value)} className="field" style={{ flexGrow: 1, minWidth: 0 }} />
                <button className="btn-sm" disabled={name.trim() === l.name || name.trim().length < 2} onClick={async () => { await api.updateLeague(l.id, { name }); toast('Ime promenjeno.'); onChanged(); }}>Sačuvaj</button>
              </div>
            </div>
            <label className="card" style={{ marginTop: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, fontWeight: 600, fontSize: 15 }}>
              Prikaži bisere unutar lige<Toggle label="Biseri u ligi" on={l.show_pearls} onChange={async (v) => { await api.updateLeague(l.id, { show_pearls: v }); onChanged(); }} />
            </label>
            <p className="h2" style={{ margin: '16px 0 8px', fontSize: 17 }}>Članovi</p>
            <div className="card rows" style={{ padding: '0 14px' }}>
              {l.rows.map((r) => (
                <div key={r.user_id} style={{ height: 48, display: 'flex', alignItems: 'center', gap: 10, fontSize: 14 }}>
                  <span className="grow" style={{ fontWeight: 600 }}>{r.nickname}{r.me && <span className="mute"> · ti</span>}</span>
                  {!r.me && <button onClick={async () => { await api.kick(l.id, r.user_id); toast(`${r.nickname} je izbačen/a.`); onChanged(); }} style={{ border: 0, background: 'none', color: '#A8341A', fontWeight: 700, cursor: 'pointer' }}>Izbaci</button>}
                </div>
              ))}
            </div>
          </>
        )}
        {sure ? (
          <div className="dashed" style={{ marginTop: 14, borderColor: '#A8341A' }}>
            <b>{l.is_owner ? 'Liga se gasi za sve članove.' : 'Izlaziš iz lige.'}</b> {l.is_owner ? 'Poeni igrača ostaju, samo tabela nestaje.' : 'Možeš da se vratiš preko koda.'}
            <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
              <button className="btn-sm" style={{ background: '#A8341A' }} onClick={async () => { await api.leaveLeague(l.id); await refresh(); router.push('/lige/'); }}>{l.is_owner ? 'Ugasi ligu' : 'Izađi'}</button>
              <button className="btn-sm" style={{ background: 'transparent', color: 'var(--ink)', border: '1.5px solid var(--ink)' }} onClick={() => setSure(false)}>Odustani</button>
            </div>
          </div>
        ) : <button className="btn-plain" style={{ color: '#A8341A', marginTop: 10 }} onClick={() => setSure(true)}>{l.is_owner ? 'Ugasi ligu' : 'Izađi iz lige'}</button>}
      </div>
    </div>
  );
}
