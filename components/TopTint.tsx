'use client';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

const PAPER = '#F1ECE3';

/**
 * Boji vrh telefona (iza sata i baterije) bojom banera sa trenutnog ekrana.
 * Safari na iOS 26 ignoriše <meta name="theme-color"> i uzima boju pozadine
 * <body>, pa na telefonu menjamo i jedno i drugo. Na desktopu body ostaje bež
 * okvir oko kartice.
 */
export default function TopTint() {
  const path = usePathname();
  useEffect(() => {
    const app = document.querySelector('.app');
    if (!app) return;
    const mq = window.matchMedia('(max-width: 559px)');
    const apply = () => {
      const b = app.querySelector<HTMLElement>('.banner');
      const atTop = !!b && b.getBoundingClientRect().top + window.scrollY < 40;
      const color = atTop ? getComputedStyle(b!).backgroundColor : PAPER;
      const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
      if (meta && meta.content !== color) meta.content = color;
      const bodyColor = mq.matches ? color : '';
      if (document.body.style.backgroundColor !== bodyColor) document.body.style.backgroundColor = bodyColor;
    };
    apply();
    const mo = new MutationObserver(apply);
    mo.observe(app, { childList: true, subtree: true, attributes: true, attributeFilter: ['style', 'class'] });
    mq.addEventListener('change', apply);
    return () => { mo.disconnect(); mq.removeEventListener('change', apply); };
  }, [path]);
  return null;
}
