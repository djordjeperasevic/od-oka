'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { countdownText, msToMidnight } from '@/lib/date';

type P = { size?: number; color?: string; sw?: number };
const S = ({ size = 22, color = 'currentColor', sw = 2.4, children }: P & { children: ReactNode }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);
export const Icon = {
  close: (p: P) => <S {...p}><path d="M6 6l12 12M18 6L6 18" /></S>,
  back: (p: P) => <S {...p}><path d="M15 5l-7 7 7 7" /></S>,
  chev: (p: P) => <S {...p}><path d="M9 5l7 7-7 7" /></S>,
  chevL: (p: P) => <S {...p}><path d="M15 6l-6 6 6 6" /></S>,
  arrow: (p: P) => <S {...p}><path d="M5 12h14M13 6l6 6-6 6" /></S>,
  menu: (p: P) => <S sw={2} {...p}><path d="M4 7h16M4 12h16M4 17h10" /></S>,
  stats: (p: P) => <S sw={2} {...p}><path d="M5 20V11M12 20V4M19 20v-6" /></S>,
  calc: (p: P) => <S sw={2} {...p}><rect x="5" y="3" width="14" height="18" rx="3" /><path d="M8.5 7.5h7M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01" /></S>,
  share: (p: P) => <S {...p}><path d="M12 3v12M7 8l5-5 5 5M5 14v5a2 2 0 002 2h10a2 2 0 002-2v-5" /></S>,
  check: (p: P) => <S sw={3} {...p}><path d="M5 12.5l4.5 4.5L19 7.5" /></S>,
  lock: (p: P) => <S {...p}><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 018 0v3" /></S>,
  eye: (p: P) => <S sw={2} {...p}><path d="M2 12c3-4.6 6.3-6.7 10-6.7S19 7.4 22 12c-3 4.6-6.3 6.7-10 6.7S5 16.6 2 12z" /><circle cx="12" cy="12" r="3.4" /></S>,
  bars: (p: P) => <S sw={2} {...p}><path d="M4 20V9h4v11M10 20V4h4v16M16 20v-7h4v7" /></S>,
  people: (p: P) => <S sw={2} {...p}><circle cx="9" cy="8" r="3.2" /><path d="M3 19c0-3 2.7-4.6 6-4.6S15 16 15 19" /><circle cx="17" cy="9.5" r="2.4" /><path d="M16 14.6c2.8.2 5 1.8 5 4.4" /></S>,
  calendar: (p: P) => <S sw={2} {...p}><rect x="3" y="5" width="18" height="15" rx="2.5" /><path d="M3 10h18M8 3v4M16 3v4" /></S>,
  trend: (p: P) => <S sw={2} {...p}><path d="M4 17l5-5 3 3 6-7" /><path d="M4 21h16" /></S>,
  help: (p: P) => <S sw={2} {...p}><circle cx="12" cy="12" r="9" /><path d="M9.3 9.2a2.8 2.8 0 015.4 1c0 1.9-2.7 2.3-2.7 4" /><path d="M12 17.4h.01" /></S>,
  clock: (p: P) => <S sw={2.2} {...p}><circle cx="12" cy="12" r="9" /><path d="M12 7.5V12l3 2" /></S>,
  plus: (p: P) => <S {...p}><path d="M12 5v14M5 12h14" /></S>,
  gear: (p: P) => <S sw={2} {...p}><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z" /></S>,
  up: (p: P) => <S sw={2.6} {...p}><path d="M12 19V5M6 11l6-6 6 6" /></S>,
  down: (p: P) => <S sw={2.6} {...p}><path d="M12 5v14M6 13l6 6 6-6" /></S>,
  flame: ({ size = 14, color = '#F3C64B' }: P) => <svg width={size} height={size} viewBox="0 0 24 24" fill={color} aria-hidden="true"><path d="M12 2c1 4 6 6 6 12a6 6 0 01-12 0c0-3 2-4 2-7 2 1 3 3 3 5 1-3 1-7 1-10z" /></svg>,
  google: () => <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M22.6 12.2c0-.7-.1-1.4-.2-2H12v3.9h5.9a5 5 0 01-2.2 3.3v2.7h3.6c2.1-1.9 3.3-4.8 3.3-7.9z" /><path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.7c-1 .7-2.2 1.1-3.7 1.1-2.9 0-5.3-1.9-6.2-4.5H2.1v2.8A11 11 0 0012 23z" /><path fill="#FBBC05" d="M5.8 14.2a6.6 6.6 0 010-4.3V7.1H2.1a11 11 0 000 9.9z" /><path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.7l3.2-3.2A11 11 0 002.1 7.1l3.7 2.8C6.7 7.3 9.1 5.4 12 5.4z" /></svg>,
  apple: () => <svg width="18" height="20" viewBox="0 0 17 20" fill="#FFFDF8" aria-hidden="true"><path d="M14.1 10.6c0-2.6 2.1-3.8 2.2-3.9-1.2-1.8-3.1-2-3.7-2-1.6-.2-3.1.9-3.9.9-.8 0-2-.9-3.4-.9C3.6 4.8 2 5.8 1.1 7.4c-1.8 3.2-.5 7.9 1.3 10.5.9 1.3 1.9 2.7 3.2 2.6 1.3 0 1.8-.8 3.3-.8s2 .8 3.4.8c1.4 0 2.3-1.3 3.1-2.6 1-1.5 1.4-2.9 1.4-3-.1 0-2.7-1-2.7-4.3zM11.6 3c.7-.9 1.2-2 1-3.2-1 0-2.3.7-3 1.6-.7.8-1.2 2-1.1 3.1 1.2.1 2.4-.6 3.1-1.5z" /></svg>,
};

export function LogoMark({ ring = '#FFFDF8', pupil = '#F3C64B', size = 30 }: { ring?: string; pupil?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 30 30" aria-hidden="true">
      <path d="M3 15c3.5-5.5 7.5-8 12-8s8.5 2.5 12 8c-3.5 5.5-7.5 8-12 8s-8.5-2.5-12-8z" fill="none" stroke={ring} strokeWidth="2.2" strokeLinejoin="round" />
      <circle cx="15" cy="15" r="4.6" fill={pupil} />
    </svg>
  );
}

/** Logo vodi na početnu, osim kad si već na njoj (tada je samo natpis, bez ponovnog učitavanja) */
export function HomeLink({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  const pathname = usePathname();
  if (pathname === '/' || pathname === '') return <span className="logo" style={style}>{children}</span>;
  return <Link href="/" className="logo" style={style} aria-label="Od oka, početna">{children}</Link>;
}

export function Logo({ ink, pupil }: { ink: string; pupil: string }) {
  return (
    <HomeLink style={{ color: ink }}>
      <LogoMark ring={ink} pupil={pupil} />
      <span>Od oka</span>
    </HomeLink>
  );
}

/** Maskota: oko koje trepće */
export function Eye({ size = 84, style, look = false, closing = false, sw = 3, className }: { size?: number; style?: CSSProperties; look?: boolean; closing?: boolean; sw?: number; className?: string }) {
  return (
    <svg className={[look ? 'look' : '', className ?? ''].join(' ').trim() || undefined} width={size} height={size} viewBox="0 0 92 92" aria-hidden="true" style={style}>
      <circle cx="46" cy="46" r="42" fill="#FFFDF8" stroke="#1D1F24" strokeWidth={sw} />
      <g className={closing ? 'closing' : 'blink'}><circle cx="46" cy="50" r="20" fill="#1D1F24" /><circle cx="53" cy="43" r="6" fill="#FFFDF8" /></g>
    </svg>
  );
}

export function Rings({ color = '#FFFDF8', style }: { color?: string; style?: CSSProperties }) {
  return (
    <svg className="rings" width="260" height="260" viewBox="0 0 260 260" aria-hidden="true" style={style}>
      <circle cx="130" cy="130" r="120" fill="none" stroke={color} strokeWidth="2" strokeDasharray="4 10" />
      <circle cx="130" cy="130" r="78" fill="none" stroke={color} strokeWidth="2" />
      <circle cx="130" cy="130" r="36" fill="none" stroke={color} strokeWidth="2" strokeDasharray="2 6" />
    </svg>
  );
}

export function Banner({ bg, ink = '#FFFDF8', children, style, className }: { bg: string; ink?: string; children: ReactNode; style?: CSSProperties; className?: string }) {
  return <div className={'banner ' + (className ?? '')} style={{ background: bg, color: ink, ...style }}>{children}</div>;
}

/** Dugme sa tri linije: otvara meni kao pop-up */
export { MenuButton } from './Menu';

/** Standardno zaglavlje: logo levo, X desno */
export function HeaderClose({ ink = '#FFFDF8', pupil = '#F3C64B', href = '/' }: { ink?: string; pupil?: string; href?: string }) {
  return (
    <header className="hdr">
      <Logo ink={ink} pupil={pupil} />
      <Link href={href} aria-label="Zatvori" className="iconbtn"><Icon.close color={ink} /></Link>
    </header>
  );
}

/** Zaglavlje sa strelicom nazad i (opciono) X */
export function HeaderBack({ ink = '#FFFDF8', back, close = true, right }: { ink?: string; back?: string; close?: boolean; right?: ReactNode }) {
  const router = useRouter();
  return (
    <header className="hdr">
      {back ? <Link href={back} aria-label="Nazad" className="iconbtn edge-l"><Icon.back color={ink} /></Link>
        : <button aria-label="Nazad" className="iconbtn edge-l" onClick={() => router.back()}><Icon.back color={ink} /></button>}
      <span className="logo-sm">Od oka</span>
      {right ?? (close ? <Link href="/" aria-label="Zatvori" className="iconbtn edge-r"><Icon.close color={ink} /></Link> : <span style={{ width: 34 }} />)}
    </header>
  );
}

export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <span className={'toggle' + (on ? ' on' : '')}>
      <input type="checkbox" role="switch" aria-label={label} checked={on} onChange={(e) => onChange(e.target.checked)} />
      <i />
    </span>
  );
}

export function useCountdown() {
  const [ms, setMs] = useState<number | null>(null);
  useEffect(() => {
    const t = () => setMs(msToMidnight());
    t();
    const i = setInterval(t, 20000);
    return () => clearInterval(i);
  }, []);
  return ms === null ? '' : countdownText(ms);
}

export function Countdown() {
  const c = useCountdown();
  return <b style={{ color: 'var(--ink)' }}>{c}</b>;
}

export function Loading({ h = 120 }: { h?: number }) {
  return <div className="skeleton" style={{ height: h, margin: '18px 20px 0' }} aria-label="Učitavanje" />;
}

export function ErrorBox({ msg }: { msg: string }) {
  return <div className="dashed" style={{ margin: '18px 20px 0', borderColor: '#C4401F' }}><b>Nešto je zapelo.</b> {msg}</div>;
}

export function Check() {
  return (
    <span style={{ flex: 'none', width: 28, height: 28, borderRadius: 14, background: 'var(--green)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <Icon.check size={15} color="#FFFDF8" />
    </span>
  );
}

export function ListRow({ href, icon, label, right, onClick }: { href?: string; icon?: ReactNode; label: ReactNode; right?: ReactNode; onClick?: () => void }) {
  const inner = (<>{icon}<span className="grow">{label}</span>{right ?? <Icon.chev size={18} color="#B9AF9F" />}</>);
  return href ? <Link href={href} className="lrow">{inner}</Link> : <button onClick={onClick} className="lrow" style={{ width: '100%', border: 0, background: 'transparent', cursor: 'pointer', textAlign: 'left' }}>{inner}</button>;
}
