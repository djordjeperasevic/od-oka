-- 0002: „Kako su svi pogađali” na ekranu otkrivanja + smer promašaja na kraju dana.
-- Pokreni jednom u Supabase SQL editoru (posle 0001_init.sql). Bezbedno je pokrenuti ponovo.
--
-- get_reveal sada vraća i raspodelu procena svih igrača za to pitanje:
--   spread    9 brojeva, procene grupisane po tome koliko puta su promašile i u kom smeru
--             [100×+ manje, 10–100× manje, 3–10× manje, 1,5–3× manje, pogodak (do 1,5×),
--              1,5–3× više, 3–10× više, 10–100× više, 100×+ više]
--   my_spread  u kojoj grupi je moja procena (0–8)

create or replace function public.spread_bucket(p_guess numeric, p_answer numeric) returns int
language sql immutable as $$
  select case
    when l <= -2 then 0 when l <= -1 then 1 when l <= -0.4771 then 2 when l < -0.1761 then 3
    when l <= 0.1761 then 4 when l < 0.4771 then 5 when l < 1 then 6 when l < 2 then 7 else 8 end
  from (select log(10, p_guess / p_answer) as l) x
$$;

create or replace function public.get_reveal(p_question uuid) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare uid uuid := auth.uid(); a answers; q questions; better int; others int; spread int[]; mine int;
begin
  select * into a from answers where user_id = uid and question_id = p_question;
  if not found then return null; end if;
  select * into q from questions where id = p_question;
  select count(*) filter (where factor > a.factor), count(*) into better, others
    from answers where question_id = p_question and not is_replay and user_id <> uid;
  select array_agg(coalesce(c, 0) order by b) into spread
    from generate_series(0, 8) b
    left join (select spread_bucket(guess, q.answer) sb, count(*)::int c from answers
               where question_id = p_question and not is_replay and user_id <> uid group by 1) s on s.sb = b;
  mine := spread_bucket(a.guess, q.answer);
  spread[mine + 1] := spread[mine + 1] + 1;
  return jsonb_build_object(
    'question_id', q.id, 'position', q.position, 'play_date', q.play_date, 'question', q.question,
    'short_title', q.short_title, 'unit', q.unit, 'answer', q.answer, 'steps', q.steps, 'source', q.source,
    'guess', a.guess, 'factor', round(a.factor, 4), 'direction', a.direction, 'points', a.points,
    'tier', a.tier, 'is_replay', a.is_replay,
    'percentile', case when others > 0 then round(100.0 * better / others) end, 'players', others + 1,
    'spread', to_jsonb(spread), 'my_spread', mine);
end $$;

-- day_summary sada vraća i smer (direction), procenu, tačan odgovor i jedinicu za svako pitanje, da titula dana bude u kontekstu
-- (npr. „Zvao desetoro na slavu, došlo 150” samo kad si rekao premalo).
create or replace function public.day_summary(p_date date default null) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare uid uuid := auth.uid(); d date := coalesce(p_date, today_bg()); my_pts int; my_geo numeric; n int; better int; others int; hist int[]; my_bucket int; replay boolean;
begin
  select count(*), sum(points), exp(avg(ln(factor))), bool_or(is_replay) into n, my_pts, my_geo, replay
    from answers where user_id = uid and play_date = d;
  if n < 3 then return null; end if;
  with players as (
    select user_id, sum(points) pts, exp(avg(ln(factor))) geo from answers
    where play_date = d and not is_replay and user_id <> uid group by user_id having count(*) = 3)
  select count(*) filter (where pts < my_pts), count(*),
         array[count(*) filter (where geo <= 1.5), count(*) filter (where geo > 1.5 and geo <= 2),
               count(*) filter (where geo > 2 and geo <= 3), count(*) filter (where geo > 3 and geo <= 5),
               count(*) filter (where geo > 5 and geo <= 10), count(*) filter (where geo > 10 and geo <= 20),
               count(*) filter (where geo > 20 and geo <= 30), count(*) filter (where geo > 30)]
    into better, others, hist from players;
  my_bucket := case when my_geo <= 1.5 then 0 when my_geo <= 2 then 1 when my_geo <= 3 then 2 when my_geo <= 5 then 3
                    when my_geo <= 10 then 4 when my_geo <= 20 then 5 when my_geo <= 30 then 6 else 7 end;
  hist[my_bucket + 1] := hist[my_bucket + 1] + 1;
  return jsonb_build_object(
    'date', d, 'day_number', day_number(d), 'points', my_pts, 'geo_factor', round(my_geo, 3),
    'tier', tier_of(my_geo), 'is_replay', replay,
    'percentile', case when others > 0 then round(100.0 * better / others) else 100 end,
    'players', others + 1, 'histogram', to_jsonb(hist), 'my_bucket', my_bucket,
    'rows', (select jsonb_agg(jsonb_build_object('position', q.position, 'short_title', q.short_title,
               'factor', round(a.factor, 2), 'tier', a.tier, 'points', a.points, 'question_id', q.id, 'direction', a.direction,
               'guess', a.guess, 'answer', q.answer, 'unit', q.unit) order by q.position)
             from answers a join questions q on q.id = a.question_id where a.user_id = uid and a.play_date = d));
end $$;

revoke execute on function public.spread_bucket(numeric, numeric) from public, anon, authenticated;
