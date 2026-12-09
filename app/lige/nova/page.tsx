'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Banner, HeaderBack, Toggle } from '@/components/ui';
import { useApp } from '@/lib/store';
import type { Period } from '@/lib/api/types';

const PERIODS: [Period, string, string][] = [
  ['week', 'Nedeljno', 'Tabela se nuluje svakog ponedeljka.'],
  ['month', 'Mesečno', 'Tabela se nuluje prvog u mesecu.'],
  ['season', 'Sezona', 'Poeni se skupljaju od prvog dana, bez nulovanja.'],
];

export default function NovaLiga() {
  const { api, me, toast, refresh } = useApp();
  const router = useRouter();
  const [name, setName] = useState('');
  const [period, setPeriod] = useState<Period>('week');
  const [before, setBefore] = useState(false);
  const [pearls, setPearls] = useState(true);
  const [busy, setBusy] = useState(false);

  async function create() {
    if (me?.is_anon) { router.push('/prijava/'); return; }
    if (name.trim().length < 2) { toast('Daj ligi ime od bar 2 znaka.'); return; }
    setBusy(true);
    try { const r = await api.createLeague({ name, period, include_before: before, show_pearls: pearls }); await refresh(); router.push(`/liga/?id=${r.id}&nova=1`); }
    catch (e) { toast((e as Error).message); setBusy(false); }
  }

  return (
    <div className="stack grow split">
      <Banner bg="var(--green)" style={{ paddingBottom: 24 }}>
        <HeaderBack back="/lige/" close={false} />
        <h1 className="display" style={{ margin: '14px 0 0', fontSize: 36, lineHeight: 1.02, letterSpacing: -1 }}>Napravi ligu</h1>
        <p className="lead">Dobićeš link. Ko ga otvori, ulazi u ligu.</p>
      </Banner>
      <div className="side">
        <form className="card-bold" style={{ margin: '18px 20px 0', padding: '14px 18px 16px' }} onSubmit={(e) => { e.preventDefault(); create(); }}>
          <label htmlFor="ime" className="field-label">Ime lige</label>
          <input id="ime" value={name} onChange={(e) => setName(e.target.value)} placeholder="Kancelarija 3. sprat" autoComplete="off" maxLength={30} className="field display" style={{ fontSize: 22, letterSpacing: -.4 }} />
          <p className="mute small" style={{ margin: '8px 0 0' }}>Vide ga samo članovi lige. Do 30 znakova.</p>
        </form>
        <div style={{ margin: '18px 20px 0' }}>
          <p className="h2">Kako se računa tabela</p>
          <div role="radiogroup" aria-label="Kako se računa tabela" className="card rows" style={{ padding: 0, overflow: 'hidden' }}>
            {PERIODS.map(([k, t, d]) => (
              <label key={k} style={{ minHeight: 60, padding: '10px 16px', display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer' }}>
                <input type="radio" name="period" checked={period === k} onChange={() => setPeriod(k)} style={{ flex: 'none', width: 20, height: 20, accentColor: '#2E7D4F', margin: 0 }} />
                <span><span style={{ display: 'block', fontWeight: 700, fontSize: 15 }}>{t}</span><span className="mute" style={{ display: 'block', fontSize: 13 }}>{d}</span></span>
              </label>
            ))}
          </div>
        </div>
        <div style={{ margin: '18px 20px 0' }}>
          <p className="h2">Podešavanja</p>
          <div className="card rows" style={{ padding: 0 }}>
            <label style={{ minHeight: 58, padding: '8px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
              <span><span style={{ display: 'block', fontSize: 15, fontWeight: 600 }}>Računaj i dane pre ulaska</span><span className="mute" style={{ display: 'block', fontSize: 13 }}>Novi član startuje sa svojim starim poenima.</span></span>
              <Toggle label="Računaj i dane pre ulaska" on={before} onChange={setBefore} />
            </label>
            <label style={{ minHeight: 58, padding: '8px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
              <span><span style={{ display: 'block', fontSize: 15, fontWeight: 600 }}>Prikaži bisere unutar lige</span><span className="mute" style={{ display: 'block', fontSize: 13 }}>Najgori odgovor dana, sa imenom.</span></span>
              <Toggle label="Biseri u ligi" on={pearls} onChange={setPearls} />
            </label>
          </div>
        </div>
        <div className="dashed" style={{ margin: '16px 20px 0' }}>Ti si vlasnik lige: možeš da menjaš ime, izbaciš člana i ugasiš ligu. Besplatno do <b>10 ljudi</b>.</div>
        <div className="grow" style={{ minHeight: 20 }} />
        <div style={{ padding: '0 20px 20px', ['--accent' as string]: 'var(--green)' }}>
          <button className="btn btn-dark" onClick={create} disabled={busy}>Napravi i uzmi link</button>
          <Link href="/lige/" className="btn-plain" style={{ marginTop: 6 }}>Odustani</Link>
        </div>
      </div>
    </div>
  );
}
