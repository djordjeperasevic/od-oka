// Mali kalkulator bez eval-a: + − × ÷ ^ ( ) i 2,5 · 8k · 3 mil

type Tok = { t: 'num'; v: number } | { t: 'op'; v: string };

function tokenize(src: string): Tok[] {
  const s = src.toLowerCase().replace(/×/g, '*').replace(/[÷:]/g, '/').replace(/−/g, '-');
  const out: Tok[] = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (c === ' ') { i++; continue; }
    if ('+-*/^()'.includes(c)) { out.push({ t: 'op', v: c }); i++; continue; }
    const m = s.slice(i).match(/^(\d+(?:[.,]\d+)*)(e[+-]?\d+)?\s*(mlrd|milijard[aeiu]?|milion[ai]?|mil|hiljad[aeu]?|k|m)?/);
    if (m && m[0].trim()) {
      let n = m[1];
      if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(n)) n = n.replace(/\./g, '').replace(',', '.');
      else n = n.replace(',', '.');
      let v = Number(n + (m[2] || ''));
      const suf = m[3] || '';
      if (/^(mlrd|milijard)/.test(suf)) v *= 1e9;
      else if (/^(mil|milion|m$)/.test(suf)) v *= 1e6;
      else if (/^(k|hiljad)/.test(suf)) v *= 1e3;
      if (!isFinite(v)) throw new Error('broj');
      out.push({ t: 'num', v });
      i += m[0].length;
      continue;
    }
    throw new Error('znak');
  }
  return out;
}

export function evaluate(src: string): number | null {
  try {
    const toks = tokenize(src);
    let p = 0;
    const peek = () => toks[p];
    const eat = (v?: string) => { const t = toks[p++]; if (!t || (v && (t.t !== 'op' || t.v !== v))) throw new Error('sintaksa'); return t; };
    const expr = (): number => {
      let v = term();
      while (peek()?.t === 'op' && (peek().v === '+' || peek().v === '-')) { const o = eat().v; const r = term(); v = o === '+' ? v + r : v - r; }
      return v;
    };
    const term = (): number => {
      let v = power();
      while (peek()?.t === 'op' && (peek().v === '*' || peek().v === '/')) { const o = eat().v; const r = power(); v = o === '*' ? v * r : v / r; }
      return v;
    };
    const power = (): number => {
      const b = unary();
      if (peek()?.t === 'op' && peek().v === '^') { eat(); return Math.pow(b, power()); }
      return b;
    };
    const unary = (): number => {
      if (peek()?.t === 'op' && peek().v === '-') { eat(); return -unary(); }
      const t = eat();
      if (t.t === 'num') return t.v;
      if (t.v === '(') { const v = expr(); eat(')'); return v; }
      throw new Error('sintaksa');
    };
    if (!toks.length) return null;
    const v = expr();
    if (p !== toks.length || !isFinite(v)) return null;
    return v;
  } catch {
    return null;
  }
}
