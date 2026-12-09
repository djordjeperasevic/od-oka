'use client';
import Link from 'next/link';
import { Banner, Eye, HeaderBack, Icon } from '@/components/ui';

export default function OIgri() {
  return (
    <div className="stack grow split">
      <Banner bg="var(--accent)" style={{ paddingBottom: 22 }}>
        <HeaderBack back="/" />
        <h1 className="display" style={{ margin: '12px 0 0', fontSize: 38, lineHeight: 1, letterSpacing: -1.2 }}>Šta je ovo,<br />bre?</h1>
        <svg viewBox="0 0 330 238" width="100%" style={{ display: 'block', maxWidth: 330, margin: '8px -10px -14px' }} role="img" aria-label="Crtež: salveta sa računicom, šoljica kafe i hemijska olovka">
          <g transform="rotate(-5 165 120)">
            <path d="M34 50h248l-6 7 6 7-6 7 6 7-6 7 6 7v104l-7-6-7 6-7-6-7 6-7-6-7 6H41l6-7-6-7 6-7-6-7 6-7-6-7V64l7 6 7-6 7 6 7-6 7 6z" fill="#FFFDF8" stroke="#1D1F24" strokeWidth="2.6" strokeLinejoin="round" />
            <path d="M158 54v144" stroke="#CFC6B6" strokeWidth="2" strokeDasharray="5 7" />
            <text x="52" y="88" fontFamily="Caveat, cursive" fontSize="25" fontWeight="700" fill="#1F5FBF">1,7 mil ljudi</text>
            <text x="52" y="118" fontFamily="Caveat, cursive" fontSize="25" fontWeight="600" fill="#1F5FBF">4 u stanu → 425.000</text>
            <path d="M50 128h122" stroke="#1F5FBF" strokeWidth="2.2" strokeLinecap="round" />
            <text x="52" y="162" fontFamily="Caveat, cursive" fontSize="30" fontWeight="700" fill="#1F5FBF">≈ 400.000</text>
            <ellipse cx="112" cy="152" rx="70" ry="23" fill="none" stroke="#C4401F" strokeWidth="2.4" transform="rotate(-2 112 152)" />
            <text x="196" y="140" fontFamily="Caveat, cursive" fontSize="22" fontWeight="600" fill="#C4401F">tu negde</text>
            <path d="M198 147c-6 5-11 7-18 8" fill="none" stroke="#C4401F" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M187 151l-7 4 7 4" fill="none" stroke="#C4401F" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </g>
          <g transform="rotate(7 248 76)">
            <ellipse cx="248" cy="82" rx="42" ry="39" fill="none" stroke="#8A5A3B" strokeWidth="7" opacity="0.26" />
            <circle cx="248" cy="76" r="32" fill="#FFFDF8" stroke="#1D1F24" strokeWidth="2.6" />
            <circle cx="248" cy="76" r="22" fill="#5A3A26" />
            <path d="M280 63c11-3 18 4 16 12-2 9-10 12-18 9" fill="none" stroke="#1D1F24" strokeWidth="2.6" strokeLinecap="round" />
          </g>
          <g transform="rotate(-24 130 205)">
            <rect x="70" y="199" width="112" height="13" rx="6.5" fill="#1F5FBF" stroke="#1D1F24" strokeWidth="2.4" />
            <path d="M182 199l20 6.5-20 6.5z" fill="#F1ECE3" stroke="#1D1F24" strokeWidth="2.4" strokeLinejoin="round" />
            <rect x="76" y="199" width="12" height="13" fill="#1D1F24" />
          </g>
        </svg>
      </Banner>
      <div className="side">
        <div style={{ margin: '20px 20px 0', fontSize: 15, lineHeight: 1.5 }}>
          <p style={{ margin: 0 }}><b>Od oka</b> je dnevna igra procene. Svakog dana tri pitanja na koja niko ne zna tačan odgovor napamet — ali se do njega stiže računicom na salveti.</p>
          <p style={{ margin: '10px 0 0' }}>Tehnika se zove Fermijeva procena, po fizičaru Enriku Fermiju. Snagu prve atomske bombe procenio je tako što je pustio parčiće papira iz ruke i izmerio koliko ih je talas odbacio.</p>
          <p style={{ margin: '10px 0 0' }}>Poenta nije da pogodiš u dinar. Poenta je da ne promašiš za sto puta.</p>
        </div>
        <div className="stack" style={{ margin: '18px 20px 0', gap: 8 }}>
          {['Ista tri pitanja dobija cela Srbija, svaki dan u ponoć.', 'Jedan pokušaj po pitanju. Kalkulator smeš, Gugl je varanje.', 'Uz svaki tačan odgovor ide i računica, da vidiš gde si skrenuo.'].map((t, i) => (
            <div key={i} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}><span className="num-badge" style={{ width: 30, height: 30, borderRadius: 15 }}>{i + 1}</span><p style={{ margin: '4px 0 0', fontSize: 15, lineHeight: 1.4 }}>{t}</p></div>
          ))}
        </div>
        <div style={{ position: 'relative', margin: '20px 20px 0', background: 'var(--yellow)', border: '2px solid var(--ink)', borderRadius: 22, padding: '14px 16px 16px', boxShadow: '4px 4px 0 var(--ink)', overflow: 'hidden' }}>
          <Eye size={120} sw={3.4} style={{ position: 'absolute', right: -18, bottom: -22, opacity: .9 }} />
          <p className="display" style={{ position: 'relative', margin: 0, paddingRight: 76, fontSize: 20, lineHeight: 1.15 }}>Nema tačnog odgovora bez računice</p>
          <p style={{ position: 'relative', margin: '6px 0 0', paddingRight: 76, fontSize: 14, lineHeight: 1.45 }}>Pitanja koja se ne mogu izračunati, nego samo znati, kod nas ne prolaze.</p>
        </div>
        <div className="grow" style={{ minHeight: 24 }} />
        <div className="stack" style={{ padding: '0 20px 20px', gap: 8 }}>
          <Link href="/" className="btn btn-dark">Igraj današnja pitanja</Link>
          <Link href="/predlozi/" className="btn-plain" style={{ fontSize: 15, fontWeight: 700 }}>Imaš ideju za pitanje? Piši nam<Icon.chev size={16} /></Link>
        </div>
      </div>
    </div>
  );
}
