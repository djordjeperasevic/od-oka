import { TIERS, type Tier } from './content';

export interface ShareCard {
  dayNumber: number;
  dateLabel: string;
  lead: string;          // npr. „Danas sam skupio”
  headline: string;      // npr. „212 od 300 poena”
  title: string;         // ocena dana (ime nivoa, npr. „Tu negde”)
  note: string | null;   // npr. „Bolji od 73% igrača” (samo kad ima smisla)
  tier: Tier;
  rows: { tier: Tier; factor: string }[];
  streak: number;
  host: string;
}

function roundRect(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}

function fit(c: CanvasRenderingContext2D, text: string, max: number) {
  if (c.measureText(text).width <= max) return text;
  let t = text;
  while (t.length > 1 && c.measureText(t + '…').width > max) t = t.slice(0, -1);
  return t + '…';
}

/** Kvadratna slika rezultata (1080×1080) za Instagram, WhatsApp i slično. */
export async function drawShareCard(s: ShareCard): Promise<Blob> {
  await document.fonts?.ready;
  const W = 1080, H = 1080;
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const c = cv.getContext('2d')!;
  const t = TIERS[s.tier];
  const ink = t.ink;

  c.fillStyle = t.banner; c.fillRect(0, 0, W, H);
  // krugovi u pozadini, kao na ekranu
  c.strokeStyle = ink; c.globalAlpha = 0.12; c.lineWidth = 4;
  for (let r = 160; r <= 520; r += 90) { c.beginPath(); c.arc(-40, 760, r, 0, Math.PI * 2); c.stroke(); }
  c.globalAlpha = 1;

  // logo: oko + „Od oka”
  c.lineWidth = 9; c.strokeStyle = ink; c.lineJoin = 'round';
  c.beginPath();
  c.moveTo(80, 120); c.bezierCurveTo(110, 74, 142, 52, 176, 52); c.bezierCurveTo(210, 52, 242, 74, 272, 120);
  c.bezierCurveTo(242, 166, 210, 188, 176, 188); c.bezierCurveTo(142, 188, 110, 166, 80, 120); c.closePath(); c.stroke();
  c.fillStyle = ink === '#1D1F24' ? '#C4401F' : '#F3C64B';
  c.beginPath(); c.arc(176, 120, 30, 0, Math.PI * 2); c.fill();
  c.fillStyle = ink;
  c.font = '800 64px "Bricolage Grotesque", sans-serif'; c.textBaseline = 'middle';
  c.fillText('Od oka', 300, 122);
  c.font = '700 34px Inter, sans-serif'; c.textAlign = 'right';
  c.fillText(`#${s.dayNumber} · ${s.dateLabel}`, W - 80, 122);
  c.textAlign = 'left';

  // naslov
  c.textBaseline = 'alphabetic';
  c.font = '600 44px Inter, sans-serif';
  c.fillText(s.lead, 80, 290);
  let hs = 112;
  do { c.font = `800 ${hs}px "Bricolage Grotesque", sans-serif`; hs -= 4; } while (hs > 60 && c.measureText(s.headline).width > W - 160);
  c.fillText(fit(c, s.headline, W - 160), 80, 400);

  // pečat sa ocenom (do dva reda)
  c.font = '800 48px "Bricolage Grotesque", sans-serif';
  const words = s.title.split(' '); const lines: string[] = [''];
  for (const w of words) {
    const tryLine = lines[lines.length - 1] ? lines[lines.length - 1] + ' ' + w : w;
    if (c.measureText(tryLine).width > W - 240 && lines[lines.length - 1]) lines.push(w); else lines[lines.length - 1] = tryLine;
  }
  const shown = lines.slice(0, 2); if (lines.length > 2) shown[1] = fit(c, shown[1] + ' ' + lines.slice(2).join(' '), W - 240);
  const sw = Math.max(...shown.map((l) => c.measureText(l).width)) + 64, sh = 28 + shown.length * 56;
  c.save();
  c.translate(80, 450); c.rotate(-0.03);
  c.fillStyle = ink === '#1D1F24' ? '#FFFDF8' : '#1D1F24';
  roundRect(c, 0, 0, sw, sh, 16); c.fill();
  c.lineWidth = 5; c.strokeStyle = ink === '#1D1F24' ? '#1D1F24' : '#FFFDF8'; c.stroke();
  c.fillStyle = ink === '#1D1F24' ? '#1D1F24' : '#FFFDF8';
  shown.forEach((l, i) => c.fillText(l, 32, 66 + i * 56));
  c.restore();
  if (s.note) { c.fillStyle = ink; c.font = '700 36px Inter, sans-serif'; c.fillText(fit(c, s.note, W - 160), 80, 600); }

  // tri pitanja
  let y = 650;
  for (const r of s.rows) {
    c.fillStyle = '#FFFDF8';
    roundRect(c, 80, y, W - 160, 96, 24); c.fill();
    c.lineWidth = 4; c.strokeStyle = '#1D1F24'; c.stroke();
    c.fillStyle = TIERS[r.tier].dot;
    roundRect(c, 108, y + 24, 48, 48, 12); c.fill();
    c.fillStyle = '#1D1F24';
    c.font = '800 40px "Bricolage Grotesque", sans-serif'; c.textAlign = 'right';
    c.fillText(r.factor, W - 112, y + 62);
    const fw = c.measureText(r.factor).width;
    c.textAlign = 'left'; c.font = '600 34px Inter, sans-serif';
    c.fillText(fit(c, TIERS[r.tier].name, W - 160 - 120 - fw - 70), 184, y + 60);
    y += 116;
  }

  // dno
  c.fillStyle = ink; c.font = '700 34px Inter, sans-serif';
  c.fillText(s.streak > 1 ? `${s.streak} dana zaredom` : 'Pogađaj odokativno', 80, 1020);
  c.textAlign = 'right'; c.font = '700 34px "JetBrains Mono", monospace';
  c.fillText(s.host, W - 80, 1020);

  return new Promise((res, rej) => cv.toBlob((b) => (b ? res(b) : rej(new Error('Slika nije napravljena.'))), 'image/png'));
}

/** Podeli sliku (telefon) ili je preuzmi (računar). Vraća 'shared' | 'downloaded'. */
export async function shareOrDownload(blob: Blob, name: string, text: string): Promise<'shared' | 'downloaded'> {
  const file = new File([blob], name, { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] }) && matchMedia('(pointer: coarse)').matches) {
    await navigator.share({ files: [file], text });
    return 'shared';
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  return 'downloaded';
}
