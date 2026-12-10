'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useApp } from '@/lib/store';

const LINKS = [
  ['/rang/', 'Rang lista'],
  ['/arhiva/', 'Arhiva'],
  ['/lige/', 'Lige'],
  ['/statistika/', 'Statistika', 'wide'],
] as [string, string, string?][];

/** Navigacija gore desno, samo na desktopu (≥960px); na telefonu je sve u meniju */
export default function DeskNav() {
  const path = usePathname();
  const { me } = useApp();
  const acct = me && !me.is_anon ? ['/nalog/', 'Moj nalog'] : ['/prijava/', 'Prijavi se'];
  return (
    <nav className="desk-nav" aria-label="Glavna navigacija">
      {LINKS.map(([href, label, cls]) => (
        <Link key={href} href={href} className={'desk-nav-a' + (cls ? ' ' + cls : '') + (path === href || path + '/' === href ? ' on' : '')}>{label}</Link>
      ))}
      <Link href={acct[0]} className="desk-nav-acct">{acct[1]}</Link>
    </nav>
  );
}
