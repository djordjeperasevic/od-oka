// Formatiranje polja za procenu dok se kuca: tačke hiljada (6.600.000), zarez za decimale (2,5).
// Tačke se uvek ponovo računaju posle svake izmene — dodavanja, brisanja, lepljenja.

export type InputKind = 'insert' | 'deleteBackward' | 'deleteForward' | 'paste' | 'other';

export function inputKind(inputType: string | undefined): InputKind {
  if (!inputType) return 'other';
  if (inputType === 'insertText') return 'insert';
  if (inputType === 'insertFromPaste' || inputType === 'insertFromDrop') return 'paste';
  if (inputType === 'deleteContentBackward') return 'deleteBackward';
  if (inputType === 'deleteContentForward') return 'deleteForward';
  return 'other';
}

const isSig = (c: string) => /[\d,]/.test(c); // znaci koji nose značenje (tačke su samo ukras)

function groupInt(digits: string): string {
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

/**
 * Prima novu vrednost polja (posle izmene), prethodnu (već formatiranu) vrednost,
 * vrstu izmene i poziciju kursora. Vraća formatiranu vrednost i novu poziciju kursora.
 */
export function formatGuessInput(next: string, prev: string, kind: InputKind, caret: number): { value: string; caret: number } {
  let s = next;
  let c = Math.max(0, Math.min(caret, s.length));

  // Naučni zapis (3e13) ostavljamo kako je
  if (/\d\s*e[+-]?\d*$/i.test(s) && !/[a-df-zčćšđž]/i.test(s)) return { value: s, caret: c };

  // Obrisana je samo tačka hiljada → obriši cifru pored nje (inače bi se tačka odmah vratila)
  if ((kind === 'deleteBackward' || kind === 'deleteForward') && prev.length - s.length === 1) {
    let i = 0;
    while (i < s.length && s[i] === prev[i]) i++;
    if (prev[i] === '.') {
      if (kind === 'deleteBackward' && i > 0 && /\d/.test(s[i - 1])) { s = s.slice(0, i - 1) + s.slice(i); c = i - 1; }
      else if (kind === 'deleteForward' && /\d/.test(s[i] ?? '')) { s = s.slice(0, i) + s.slice(i + 1); c = i; }
    }
  }

  const m = s.match(/^([\d.,]*)([\s\S]*)$/)!;
  let head = m[1];
  const tail = m[2];
  const caretInTail = c > head.length;
  const fromEnd = s.length - c;

  // Otkucana tačka: prva je decimalni zarez (telefon često nudi samo tačku: „2.5” → „2,5”).
  // Ako zarez već postoji i iza njega su tačno 3 cifre, igrač kuca hiljade („1.000.000”):
  // taj zarez postaje tačka hiljada, a nova tačka se ne računa. Inače se druga tačka odbacuje.
  // Isto važi i za zarez otkucan posle „1,000” → „1.000,”.
  if (kind === 'insert' && s.length === prev.length + 1 && (s[c - 1] === '.' || s[c - 1] === ',') && c <= head.length) {
    const typed = s[c - 1];
    const without = head.slice(0, c - 1) + head.slice(c);
    const ci = without.indexOf(',');
    const atEnd = c - 1 >= without.length;
    if (ci < 0) {
      if (typed === '.') head = head.slice(0, c - 1) + ',' + head.slice(c);
    } else if (atEnd && without.slice(ci + 1).replace(/\D/g, '').length === 3) {
      head = without.replace(',', '') + (typed === ',' ? ',' : '');
      if (typed === '.') c -= 1;
    } else {
      head = without;
      c -= 1;
    }
  }
  // Nalepljeno „2.5” ili „0.75” — jedna tačka koja nije grupa od 3 cifre = decimala
  if (kind === 'paste' && !head.includes(',') && /^\d*\.(\d{1,2}|\d{4,})$/.test(head)) {
    head = head.replace('.', ',');
  }

  // Broj značajnih znakova levo od kursora
  let sigBefore = 0;
  for (let k = 0; k < Math.min(c, head.length); k++) if (isSig(head[k])) sigBefore++;

  const commaAt = head.indexOf(',');
  const hasComma = commaAt >= 0;
  let intDigits = (hasComma ? head.slice(0, commaAt) : head).replace(/\D/g, '');
  const decDigits = hasComma ? head.slice(commaAt + 1).replace(/\D/g, '') : '';

  // Vodeće nule: „007” → „7”, ali „0,5” ostaje
  const stripped = intDigits.replace(/^0+(?=\d)/, '');
  const removedZeros = intDigits.length - stripped.length;
  intDigits = stripped;
  if (hasComma && !intDigits) intDigits = '0';

  const newHead = head === '' ? '' : groupInt(intDigits) + (hasComma ? ',' + decDigits : '');
  const value = newHead + tail;

  let newCaret: number;
  if (caretInTail) newCaret = value.length - fromEnd;
  else {
    let want = Math.max(0, sigBefore - removedZeros);
    if (hasComma && head.slice(0, commaAt).replace(/\D/g, '') === '' && sigBefore > 0) want += 1; // dodata „0” ispred zareza
    newCaret = 0;
    while (newCaret < newHead.length && want > 0) { if (isSig(newHead[newCaret])) want--; newCaret++; }
  }
  return { value, caret: Math.max(0, Math.min(newCaret, value.length)) };
}
