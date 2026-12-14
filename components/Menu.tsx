'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { createPortal } from 'react-dom';
import { Banner, Countdown, Eye, Icon, ListRow, Logo, Rings } from './ui';
import { useApp, useData } from '@/lib/store';

/** Sadržaj menija — isti u pop-upu i na /meni/ */
export function MenuContent({ onClose }: { onClose?: () => void }) {
  const { me } = useApp();
  const day = useData((api) => api.getDay());
  const answered = day.data?.questions.filter((q) => q.answered).length ?? 0;
  const ic = (k: keyof typeof Icon) => { const C = Icon[k]; return <C color="#1D1F24" size={22} />; };
  return (
    <>
      <Banner bg="#1D1F24" style={{ paddingBottom: 22 }}>
        <Rings style={{ right: -80, top: 20, width: 240, height: 240 }} />
        <header className="hdr">
          <Logo ink="#FFFDF8" pupil="#F3C64B" />
          {onClose
            ? <button type="button" aria-label="Zatvori meni" className="iconbtn edge-r" onClick={onClose}><Icon.close color="#FFFDF8" /></button>
            : <Link href="/" aria-label="Zatvori meni" className="iconbtn edge-r"><Icon.close color="#FFFDF8" /></Link>}
        </header>
        <Link href={me?.is_anon ? '/prijava/' : '/nalog/'} style={{ marginTop: 14, display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ flex: 'none', width: 48, height: 48, borderRadius: 24, background: 'var(--yellow)', color: 'var(--ink)', border: '2.5px solid var(--ink)', display: 'flex', alignItems: 'center', justifyContent: 'center', font: '800 22px var(--display)' }}>{me?.nickname?.[0]?.toUpperCase() ?? '?'}</span>
          <span className="grow" style={{ minWidth: 0 }}>
            <span className="display" style={{ display: 'block', fontSize: 22, letterSpacing: -.5, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{me?.nickname ?? ' '}</span>
            <span style={{ display: 'block', marginTop: 2, fontSize: 13 }}>
              {me?.is_anon ? 'Bez naloga · prijavi se ili napravi nalog' : `niz ${me?.streak ?? 0} ${me?.streak === 1 ? 'dan' : 'dana'} · prosek ${me?.avg_points ?? 0} poena`}
            </span>
          </span>
          <Icon.chev size={18} color="#FFFDF8" />
        </Link>
      </Banner>
      <nav className="card-bold rows" style={{ margin: '16px 20px 0', padding: 0, overflow: 'hidden' }}>
        <ListRow href="/" icon={ic('eye')} label="Današnja pitanja" right={<span style={{ padding: '3px 9px', borderRadius: 8, background: answered === 3 ? 'var(--green)' : 'var(--accent)', color: '#FFFDF8', fontSize: 12, fontWeight: 800 }}>{answered === 3 ? 'gotovo' : `${answered} od 3`}</span>} />
        <ListRow href="/rang/" icon={ic('bars')} label="Rang lista i biseri" />
        <ListRow href="/lige/" icon={ic('people')} label="Moje lige" right={<><span className="small mute" style={{ fontWeight: 600 }}>{me && me.leagues > 0 ? me.leagues : ''}</span><Icon.chev size={18} color="#B9AF9F" /></>} />
        <ListRow href="/arhiva/" icon={ic('calendar')} label="Arhiva" />
        <ListRow href="/statistika/" icon={ic('trend')} label="Moja statistika" />
        <ListRow href="/kako-se-igra/" icon={ic('help')} label="Kako se igra" />
      </nav>
      {!me?.is_plus && (
        <Link href="/plus/" style={{ margin: '12px 20px 0', background: 'var(--yellow)', border: '2px solid var(--ink)', borderRadius: 20, padding: '13px 16px', boxShadow: '4px 4px 0 var(--ink)', display: 'flex', alignItems: 'center', gap: 12 }}>
          <Eye size={40} sw={4} style={{ flex: 'none' }} />
          <span className="grow">
            <span className="display" style={{ display: 'block', fontSize: 19 }}>Od oka<span style={{ color: 'var(--accent)' }}>+</span></span>
            <span style={{ display: 'block', fontSize: 13, lineHeight: 1.35 }}>Cela arhiva, privatne lige, bez reklama.</span>
          </span>
          <Icon.chev size={18} />
        </Link>
      )}
      <div className="grow" style={{ minHeight: onClose ? 16 : 20 }} />
      <div className="mute" style={{ margin: '0 20px', padding: '12px 0 10px', borderTop: '1px solid var(--line)', display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
        <Icon.clock size={15} color="#5E5A52" sw={2.2} />Nova pitanja za <Countdown />
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 16px', padding: '0 20px 20px', fontSize: 13, fontWeight: 600, color: 'var(--mute)' }}>
        <Link href="/o-igri/">Šta je ovo?</Link>
        <Link href="/predlozi/">Predloži pitanje</Link>
        <Link href="/uslovi/">Uslovi korišćenja</Link>
        <Link href="/privatnost/">Privatnost</Link>
        <a href="mailto:zdravo@odoka.rs">Kontakt</a>
      </div>
    </>
  );
}

/** Pop-up meni preko trenutnog ekrana */
export function MenuSheet({ onClose }: { onClose: () => void }) {
  const panel = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const first = useRef(pathname);
  useEffect(() => { if (pathname !== first.current) onClose(); }, [pathname, onClose]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKey);
    panel.current?.querySelector<HTMLElement>('button, a')?.focus({ preventScroll: true });
    return () => { document.body.style.overflow = prev; document.removeEventListener('keydown', onKey); };
  }, [onClose]);
  // klik na bilo koji link u meniju zatvara pop-up (i kad vodi na isti ekran)
  const onClick = (e: MouseEvent) => { if ((e.target as HTMLElement).closest('a')) onClose(); };
  return createPortal(
    <div className="menu-bg" onClick={onClose}>
      <div ref={panel} className="menu-panel stack" role="dialog" aria-modal="true" aria-label="Meni" onClick={(e) => { e.stopPropagation(); onClick(e); }}>
        <MenuContent onClose={onClose} />
      </div>
    </div>,
    document.body,
  );
}

/** Dugme sa tri linije: otvara meni kao pop-up */
export function MenuButton({ ink = '#FFFDF8', edge = true }: { ink?: string; edge?: boolean }) {
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const close = useRef(() => { setOpen(false); btn.current?.focus({ preventScroll: true }); }).current;
  return (
    <>
      <button ref={btn} type="button" aria-label="Meni" aria-haspopup="dialog" aria-expanded={open} className={'iconbtn' + (edge ? ' edge-r' : '')} onClick={() => setOpen(true)}><Icon.menu color={ink} /></button>
      {open && <MenuSheet onClose={close} />}
    </>
  );
}
