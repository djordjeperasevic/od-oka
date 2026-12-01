// Pravi supabase/seed.sql iz data/questions.json.
// Dan 1 = launch_date iz app_config (podrazumevano: dan kad je baza napravljena).
import { readFileSync, writeFileSync } from 'node:fs';
const qs = JSON.parse(readFileSync(new URL('../data/questions.json', import.meta.url)));
const s = (v) => (v === null || v === undefined || v === '' ? 'null' : `'${String(v).replace(/'/g, "''")}'`);
const rows = qs.map((q) =>
  `((select launch_date from public.app_config where id = 1) + ${q.day - 1}, ${q.position}, ${s(q.category)}, ${s(q.short_title)}, ${s(q.question)}, ${s(q.subtitle)}, ${s(q.unit)}, ${q.answer}, ${s(JSON.stringify(q.steps))}::jsonb, ${s(q.source)}, ${s(q.credit)})`);
const sql = `-- Generisano: npm run seed  (ne menjati ručno; menja se data/questions.json)
insert into public.questions (play_date, position, category, short_title, question, subtitle, unit, answer, steps, source, credit) values
${rows.join(',\n')}
on conflict (play_date, position) do update set category = excluded.category, short_title = excluded.short_title,
  question = excluded.question, subtitle = excluded.subtitle, unit = excluded.unit, answer = excluded.answer,
  steps = excluded.steps, source = excluded.source, credit = excluded.credit;
`;
writeFileSync(new URL('../supabase/seed.sql', import.meta.url), sql);
console.log(`seed.sql: ${qs.length} pitanja, ${new Set(qs.map((q) => q.day)).size} dana`);
