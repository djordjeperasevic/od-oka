'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Banner, Check, Eye, HeaderClose } from '@/components/ui';
import { useApp } from '@/lib/store';

const PRICE = '299 din';
const PERKS = [
  ['Cela arhiva', 'Odigraj svaki dan koji si propustio.'],
  ['Privatne lige', 'Neograničeno liga i do 100 ljudi u svakoj.'],
  ['Detaljna statistika', 'Ocene, nizovi i poeni kroz vreme.'],
  ['Bez reklama', 'Samo pitanja, ništa drugo.'],
];

export default function Plus() {
  const { api, me, refresh, toast } = useApp();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function go() {
    if (me?.is_anon) { router.push('/prijava/?posle=plus'); return; }
    setBusy(true);
    try { await api.subscribe(); await refresh(); toast('Dobrodošao u Od oka+.'); router.push('/arhiva/'); }
    catch (e) { toast((e as Error).message); } finally { setBusy(false); }
  }
  return (
    <div className="stack grow split">
      <Banner bg="var(--yellow)" ink="#1D1F24" style={{ paddingBottom: 26 }}>
        <HeaderClose ink="#1D1F24" pupil="var(--accent)" />
        <h1 className="display" style={{ margin: '18px 0 0', fontSize: 52, lineHeight: 1, letterSpacing: -1.5 }}>Od oka<span style={{ color: 'var(--accent)' }}>+</span></h1>
        <p className="lead" style={{ marginTop: 8, paddingRight: 100 }}>Za one kojima tri pitanja dnevno nisu dovoljna.</p>
        <Eye size={84} style={{ position: 'absolute', right: 20, bottom: 22, transform: 'rotate(-8deg)' }} />
      </Banner>
      <div className="side">
        <div className="card-bold" style={{ margin: '18px 20px 0', display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
          <span className="display" style={{ fontSize: 34 }}>{PRICE}</span>
          <span className="mute" style={{ fontSize: 14, textAlign: 'right' }}>mesečno<br />otkaži kad hoćeš</span>
        </div>
        <div className="stack" style={{ gap: 8, margin: '18px 20px 0' }}>
          {PERKS.map(([t, d]) => (
            <div key={t} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}><Check /><div><p style={{ margin: 0, fontWeight: 700, fontSize: 15 }}>{t}</p><p className="mute" style={{ margin: '1px 0 0', fontSize: 14 }}>{d}</p></div></div>
          ))}
        </div>
        <div className="dashed" style={{ margin: '16px 20px 0' }}><b>Besplatno zauvek:</b> dnevna pitanja, rang lista, biseri dana i deljenje rezultata.</div>
        <div className="grow" style={{ minHeight: 20 }} />
        <div style={{ padding: '0 20px 20px' }}>
          {me?.is_plus ? (
            <div className="center" style={{ fontWeight: 700, padding: '16px 0' }}>Već imaš Od oka+. Uživaj u arhivi.</div>
          ) : (
            <button className="btn btn-accent" onClick={go} disabled={busy}>{me?.is_anon ? 'Napravi nalog i pretplati se' : 'Pretplati se'}</button>
          )}
          <Link href="/" className="btn-plain" style={{ marginTop: 6 }}>Možda kasnije</Link>
          {api.demo && !me?.is_plus && <p className="center small mute" style={{ margin: 0 }}>Demo režim: pretplata se uključuje odmah, bez plaćanja.</p>}
        </div>
      </div>
    </div>
  );
}
