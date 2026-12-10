'use client';
import Link from 'next/link';
import { Banner, Eye, HeaderClose } from '@/components/ui';
import { TIERS } from '@/lib/content';

const STEPS = [
  ['Proceni od oka', 'Upiši broj. Može i „2,5 mil” ili „8k”. Kalkulator sme, Gugl ne sme.'],
  ['Vidi koliko si promašio', 'Promašaj pokazuje koliko je puta tvoj broj veći ili manji od tačnog. 1× znači da si pogodio tačno.'],
  ['Skupi poene', 'Svako pitanje nosi do 100 poena, dan najviše 300.'],
  ['Uporedi se sa drugima', 'Vidi koliko si bolji od ostalih igrača, pogledaj bisere dana i podeli rezultat.'],
];

export default function KakoSeIgra() {
  return (
    <div className="stack grow split">
      <Banner bg="var(--accent)" style={{ paddingBottom: 30 }}>
        <HeaderClose />
        <h1 className="h1" style={{ marginTop: 22, paddingRight: 96 }}>Kako se igra</h1>
        <p className="lead" style={{ paddingRight: 96 }}>Tri pitanja dnevno. Jedan pokušaj po pitanju. Nova pitanja u ponoć.</p>
        <Ocene className="desk-only how-banner-tiers" />
        <Eye size={84} style={{ position: 'absolute', right: 20, bottom: 26 }} />
      </Banner>
      <div className="side">
        <div className="stack how-steps" style={{ gap: 10, padding: '20px 20px 0' }}>
          {STEPS.map(([t, d], i) => (
            <div key={t} className="card" style={{ display: 'flex', gap: 14 }}>
              <span style={{ flex: 'none', width: 32, height: 32, borderRadius: 16, background: 'var(--ink)', color: 'var(--yellow)', fontFamily: 'var(--display)', fontWeight: 800, fontSize: 16, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</span>
              <div style={{ flex: 1 }}>
                <p style={{ margin: 0, fontWeight: 700, fontSize: 16 }}>{t}</p>
                <p className="mute" style={{ margin: '3px 0 0', fontSize: 14, lineHeight: 1.45 }}>{d}</p>
                {i === 2 && (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0,1fr))', gap: 6, marginTop: 10, textAlign: 'center' }}>
                    {[['1×', 100], ['2×', 85], ['10×', 50], ['100×+', 0]].map(([f, p]) => (
                      <div key={f} style={{ background: 'var(--paper)', borderRadius: 10, padding: '6px 0' }}><div className="mute" style={{ fontSize: 12 }}>{f}</div><div style={{ fontWeight: 800 }}>{p}</div></div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
        <Ocene className="mob-only" style={{ margin: '18px 20px 0' }} />
        <div className="grow" />
        <div className="how-cta" style={{ padding: '20px 20px 28px' }}>
          <Link href="/" className="btn btn-dark">Kreni, od oka</Link>
          <Link href="/o-igri/" className="btn-plain" style={{ marginTop: 6 }}>Šta je Fermijeva procena?</Link>
        </div>
      </div>
    </div>
  );
}

/** Tabela ocena: na telefonu ispod koraka, na desktopu u baneru levo (da desna kolona stane bez skrolovanja) */
function Ocene({ className, style }: { className: string; style?: React.CSSProperties }) {
  return (
    <div className={className} style={style}>
      <p className="h2">Ocene</p>
      <div className="card rows" style={{ padding: '4px 16px' }}>
        {TIERS.map((t) => (
          <div key={t.name} style={{ height: 40, display: 'flex', alignItems: 'center', gap: 10, fontSize: 14 }}>
            <span className="dot" style={{ background: t.dot }} /><span style={{ flex: 1, fontWeight: 700 }}>{t.name}</span><span className="mute">{t.range}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
