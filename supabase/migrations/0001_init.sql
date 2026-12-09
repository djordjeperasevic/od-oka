-- Od oka — početna šema
-- Sva logika igre je ovde (RPC funkcije), da tačan odgovor nikad ne stigne do pregledača pre nego što igrač pogodi.

create extension if not exists pgcrypto;

-- ─────────────────────────────────────────── podešavanja
create table public.app_config (
  id int primary key default 1 check (id = 1),
  launch_date date not null default (now() at time zone 'Europe/Belgrade')::date
);
insert into public.app_config (id) values (1) on conflict do nothing;
alter table public.app_config enable row level security;

create or replace function public.today_bg() returns date
language sql stable as $$ select (now() at time zone 'Europe/Belgrade')::date $$;

create or replace function public.day_number(p_date date) returns int
language sql stable security definer set search_path = public as $$
  select (p_date - launch_date) + 1 from app_config where id = 1
$$;

-- ─────────────────────────────────────────── pitanja
create table public.questions (
  id uuid primary key default gen_random_uuid(),
  play_date date not null,
  position smallint not null check (position between 1 and 3),
  category text not null,
  short_title text not null,
  question text not null,
  subtitle text,
  unit text not null,
  answer numeric not null check (answer > 0),
  steps jsonb not null default '[]'::jsonb,
  source text,
  credit text,
  unique (play_date, position)
);
alter table public.questions enable row level security; -- bez politika: direktan pristup zabranjen

-- ─────────────────────────────────────────── profili
create or replace function public.random_nickname() returns text
language sql volatile as $$
  select (array['Odokativni','Brzi','Tihi','Mudri','Hrabri','Smireni','Vredni','Lukavi','Precizni','Zamišljeni'])[1 + floor(random()*10)::int]
      || ' ' ||
      (array['Mile','Zemunac','Novosađanin','Nišlija','Kraljevčanin','Čačanin','Subotičanin','Valjevac','Kragujevčanin','Užičanin','Somborac','Vranjanac'])[1 + floor(random()*12)::int]
      || ' ' || (10 + floor(random()*90)::int)::text
$$;

create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  nickname text not null default public.random_nickname() check (char_length(nickname) between 2 and 30),
  public_leaderboard boolean not null default true,
  email_reminder boolean not null default false,
  plus_until timestamptz,
  device_secret text not null default encode(gen_random_bytes(24), 'hex'),
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
create policy "svoj profil" on public.profiles for select using (id = auth.uid());

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id) values (new.id) on conflict do nothing;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.is_plus(p_user uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select plus_until > now() from profiles where id = p_user), false)
$$;

create or replace function public.is_anon(p_user uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select is_anonymous from auth.users where id = p_user), true)
$$;

-- ─────────────────────────────────────────── odgovori
create table public.answers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  question_id uuid not null references public.questions on delete cascade,
  play_date date not null,
  guess numeric not null check (guess > 0),
  factor numeric not null check (factor >= 1),
  direction smallint not null,          -- 1 previše, -1 premalo, 0 tačno
  points int not null,
  tier smallint not null,               -- 0 Pogodak, 1 Tu negde, 2 Dobar red veličine, 3 Promašena nula
  is_replay boolean not null default false,
  created_at timestamptz not null default now(),
  unique (user_id, question_id)
);
create index answers_q_idx on public.answers (question_id) where not is_replay;
create index answers_date_idx on public.answers (play_date) where not is_replay;
create index answers_user_idx on public.answers (user_id, play_date);
alter table public.answers enable row level security;
create policy "svoji odgovori" on public.answers for select using (user_id = auth.uid());

create or replace function public.tier_of(p_factor numeric) returns smallint
language sql immutable as $$
  select case when p_factor <= 1.5 then 0 when p_factor <= 3 then 1 when p_factor <= 10 then 2 else 3 end::smallint
$$;

-- 1× = 100, 2× = 85, 10× = 50, 100× i više = 0 (linearno po log10 između tačaka)
create or replace function public.points_of(p_factor numeric) returns int
language plpgsql immutable as $$
declare l numeric := log(10, greatest(p_factor, 1));
begin
  if l <= log(10, 2) then return round(100 - 15 * l / log(10, 2));
  elsif l <= 1 then return round(85 - 35 * (l - log(10, 2)) / (1 - log(10, 2)));
  elsif l <= 2 then return round(50 - 50 * (l - 1));
  else return 0; end if;
end $$;

-- ─────────────────────────────────────────── reakcije na bisere
create table public.reactions (
  answer_id uuid not null references public.answers on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  emoji text not null check (emoji in ('smeh', 'sok', 'facepalm', 'aplauz')),
  primary key (answer_id, user_id)
);
alter table public.reactions enable row level security;

-- ─────────────────────────────────────────── lige
create table public.leagues (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 30),
  code text not null unique,
  period text not null check (period in ('week', 'month', 'season')),
  include_before boolean not null default false,
  show_pearls boolean not null default true,
  owner_id uuid not null references auth.users on delete cascade,
  created_at timestamptz not null default now()
);
create table public.league_members (
  league_id uuid not null references public.leagues on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (league_id, user_id)
);
alter table public.leagues enable row level security;
alter table public.league_members enable row level security;

-- ─────────────────────────────────────────── predlozi pitanja
create table public.suggestions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users on delete set null,
  question text not null check (char_length(question) between 10 and 400),
  unit text,
  signature text,
  reasoning text,
  created_at timestamptz not null default now()
);
alter table public.suggestions enable row level security;

-- ═══════════════════════════════════════════ RPC

-- Ja: profil, niz, paket
create or replace function public.me() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare uid uuid := auth.uid(); p profiles; streak int; avg_pts numeric; first_d date; lcount int;
begin
  if uid is null then return null; end if;
  select * into p from profiles where id = uid;
  streak := public.current_streak(uid);
  select avg(s), min(d) into avg_pts, first_d from (
    select play_date d, sum(points) s from answers where user_id = uid and not is_replay
    group by play_date having count(*) = 3) x;
  select count(*) into lcount from league_members where user_id = uid;
  return jsonb_build_object(
    'id', uid, 'nickname', p.nickname, 'public_leaderboard', p.public_leaderboard,
    'email_reminder', p.email_reminder, 'is_plus', coalesce(p.plus_until > now(), false),
    'plus_until', p.plus_until, 'is_anon', public.is_anon(uid),
    'email', (select email from auth.users where id = uid),
    'device_secret', p.device_secret, 'created_at', p.created_at,
    'first_play', first_d, 'streak', streak, 'avg_points', round(coalesce(avg_pts, 0)),
    'leagues', lcount, 'today', today_bg(), 'day_number', day_number(today_bg()));
end $$;

create or replace function public.current_streak(p_user uuid) returns int
language plpgsql stable security definer set search_path = public as $$
declare d date := today_bg(); n int := 0;
begin
  -- ako danas još nije završen, niz se računa od juče
  if not exists (select 1 from answers where user_id = p_user and play_date = d and not is_replay group by play_date having count(*) = 3) then
    d := d - 1;
  end if;
  loop
    exit when not exists (select 1 from answers where user_id = p_user and play_date = d and not is_replay group by play_date having count(*) = 3);
    n := n + 1; d := d - 1;
  end loop;
  return n;
end $$;

-- Pitanja jednog dana (bez tačnih odgovora)
create or replace function public.get_day(p_date date default null) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare d date := coalesce(p_date, today_bg());
begin
  if d > today_bg() then raise exception 'Taj dan još nije stigao.'; end if;
  return jsonb_build_object(
    'date', d, 'day_number', day_number(d), 'today', today_bg(),
    'questions', coalesce((select jsonb_agg(jsonb_build_object(
        'id', q.id, 'position', q.position, 'category', q.category, 'short_title', q.short_title,
        'question', q.question, 'subtitle', q.subtitle, 'unit', q.unit, 'credit', q.credit,
        'answered', exists (select 1 from answers a where a.question_id = q.id and a.user_id = auth.uid()))
      order by q.position) from questions q where q.play_date = d), '[]'::jsonb));
end $$;

-- Otkrivanje: sve o mom odgovoru na pitanje
create or replace function public.get_reveal(p_question uuid) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare uid uuid := auth.uid(); a answers; q questions; better int; others int;
begin
  select * into a from answers where user_id = uid and question_id = p_question;
  if not found then return null; end if;
  select * into q from questions where id = p_question;
  select count(*) filter (where factor > a.factor), count(*) into better, others
    from answers where question_id = p_question and not is_replay and user_id <> uid;
  return jsonb_build_object(
    'question_id', q.id, 'position', q.position, 'play_date', q.play_date, 'question', q.question,
    'short_title', q.short_title, 'unit', q.unit, 'answer', q.answer, 'steps', q.steps, 'source', q.source,
    'guess', a.guess, 'factor', round(a.factor, 4), 'direction', a.direction, 'points', a.points,
    'tier', a.tier, 'is_replay', a.is_replay,
    'percentile', case when others > 0 then round(100.0 * better / others) end, 'players', others + 1);
end $$;

-- Predaja procene (jedan pokušaj)
create or replace function public.submit_answer(p_question uuid, p_guess numeric) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare uid uuid := auth.uid(); q questions; f numeric; dir smallint; replay boolean := false; t date := today_bg();
begin
  if uid is null then raise exception 'Nisi prijavljen.'; end if;
  if p_guess is null or p_guess <= 0 then raise exception 'Procena mora biti broj veći od nule.'; end if;
  select * into q from questions where id = p_question;
  if not found then raise exception 'Nema tog pitanja.'; end if;
  if q.play_date > t then raise exception 'Taj dan još nije stigao.'; end if;
  if q.play_date < t then
    replay := true;
    if is_anon(uid) then raise exception 'Arhiva je samo za prijavljene igrače.'; end if;
    if not is_plus(uid) and not (q.play_date = t - 1 and not exists (
        select 1 from answers where user_id = uid and play_date = t - 1 and not is_replay)) then
      raise exception 'Ovaj dan je deo arhive Od oka+.';
    end if;
  end if;
  if exists (select 1 from answers where user_id = uid and question_id = p_question) then
    return get_reveal(p_question);
  end if;
  f := greatest(p_guess / q.answer, q.answer / p_guess);
  dir := case when p_guess > q.answer then 1 when p_guess < q.answer then -1 else 0 end;
  insert into answers (user_id, question_id, play_date, guess, factor, direction, points, tier, is_replay)
  values (uid, q.id, q.play_date, p_guess, f, dir, points_of(f), tier_of(f), replay);
  return get_reveal(p_question);
end $$;

-- Kraj dana: procenat, raspodela, redovi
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
               'factor', round(a.factor, 2), 'tier', a.tier, 'points', a.points, 'question_id', q.id) order by q.position)
             from answers a join questions q on q.id = a.question_id where a.user_id = uid and a.play_date = d));
end $$;

-- Rang lista: 'today' ili 'week'
create or replace function public.leaderboard(p_scope text default 'today') returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare uid uuid := auth.uid(); t date := today_bg(); s date;
begin
  s := case when p_scope = 'week' then date_trunc('week', t)::date else t end;
  return (with totals as (
      select a.user_id, sum(a.points) pts from answers a
      where a.play_date between s and t and not a.is_replay group by a.user_id),
    ranked as (select user_id, pts, rank() over (order by pts desc) rnk from totals)
    select jsonb_build_object(
      'scope', p_scope, 'players', (select count(*) from ranked),
      'top', coalesce((select jsonb_agg(jsonb_build_object('rank', r.rnk, 'nickname', p.nickname, 'points', r.pts, 'me', r.user_id = uid) order by r.rnk, p.nickname)
               from (select * from ranked r join profiles p2 on p2.id = r.user_id
                     where p2.public_leaderboard or r.user_id = uid order by r.rnk limit 5) r
               join profiles p on p.id = r.user_id), '[]'::jsonb),
      'me', (select jsonb_build_object('rank', rnk, 'points', pts) from ranked where user_id = uid)));
end $$;

-- Biseri dana (anonimno). Današnji se vide tek kad završiš dan.
create or replace function public.pearls(p_date date default null) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare uid uuid := auth.uid(); d date := coalesce(p_date, today_bg()); over_id uuid; under_id uuid;
begin
  if d > today_bg() then return '[]'::jsonb; end if;
  if d = today_bg() and (select count(*) from answers where user_id = uid and play_date = d) < 3 then
    return jsonb_build_object('locked', true);
  end if;
  select id into over_id from answers where play_date = d and not is_replay and direction = 1 order by factor desc, created_at limit 1;
  select id into under_id from answers where play_date = d and not is_replay and direction = -1 order by factor desc, created_at limit 1;
  return jsonb_build_object('locked', false, 'items', coalesce((select jsonb_agg(jsonb_build_object(
      'answer_id', a.id, 'kind', case when a.direction = 1 then 'over' else 'under' end,
      'guess', a.guess, 'answer', q.answer, 'factor', round(a.factor), 'short_title', q.short_title, 'unit', q.unit,
      'counts', (select jsonb_object_agg(e, (select count(*) from reactions r where r.answer_id = a.id and r.emoji = e))
                 from unnest(array['smeh','sok','facepalm','aplauz']) e),
      'mine', (select emoji from reactions r where r.answer_id = a.id and r.user_id = uid))
      order by a.direction desc)
    from answers a join questions q on q.id = a.question_id where a.id in (over_id, under_id)), '[]'::jsonb));
end $$;

create or replace function public.react(p_answer uuid, p_emoji text) returns void
language plpgsql volatile security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Nisi prijavljen.'; end if;
  if p_emoji is null then
    delete from reactions where answer_id = p_answer and user_id = auth.uid();
  else
    insert into reactions (answer_id, user_id, emoji) values (p_answer, auth.uid(), p_emoji)
    on conflict (answer_id, user_id) do update set emoji = excluded.emoji;
  end if;
end $$;

-- Arhiva za jedan mesec
create or replace function public.archive_month(p_year int, p_month int) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare uid uuid := auth.uid(); t date := today_bg(); m0 date := make_date(p_year, p_month, 1); launch date;
begin
  select launch_date into launch from app_config where id = 1;
  return jsonb_build_object(
    'year', p_year, 'month', p_month, 'today', t, 'launch_date', launch,
    'is_plus', is_plus(uid), 'is_anon', is_anon(uid),
    'yesterday_free', not is_anon(uid) and not is_plus(uid) and not exists (
        select 1 from answers where user_id = uid and play_date = t - 1 and not is_replay),
    'days', (select jsonb_agg(jsonb_build_object(
        'date', d::date, 'day_number', day_number(d::date),
        'has_questions', exists (select 1 from questions where play_date = d::date),
        'answered', (select count(*) from answers where user_id = uid and play_date = d::date),
        'tier', (select tier_of(exp(avg(ln(factor)))) from answers where user_id = uid and play_date = d::date having count(*) = 3))
        order by d)
      from generate_series(m0, (m0 + interval '1 month - 1 day')::date, interval '1 day') d));
end $$;

-- Statistika
create or replace function public.my_stats() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare uid uuid := auth.uid(); t date := today_bg(); first_d date; best_streak int := 0; cur int := 0; prev date; r record;
begin
  select min(play_date) into first_d from answers where user_id = uid;
  for r in select play_date from answers where user_id = uid and not is_replay group by play_date having count(*) = 3 order by play_date loop
    if prev is not null and r.play_date = prev + 1 then cur := cur + 1; else cur := 1; end if;
    best_streak := greatest(best_streak, cur); prev := r.play_date;
  end loop;
  return (with days as (
      select play_date, sum(points) pts from answers where user_id = uid group by play_date having count(*) = 3)
    select jsonb_build_object(
      'first_play', first_d, 'questions', (select count(*) from answers where user_id = uid),
      'days_played', (select count(*) from days),
      'days_possible', case when first_d is null then 0 else t - first_d + 1 end,
      'streak', current_streak(uid), 'best_streak', best_streak,
      'avg_points', (select round(avg(pts)) from days),
      'best_day', (select jsonb_build_object('points', pts, 'date', play_date, 'day_number', day_number(play_date)) from days order by pts desc, play_date desc limit 1),
      'tiers', (select jsonb_build_array(count(*) filter (where tier = 0), count(*) filter (where tier = 1), count(*) filter (where tier = 2), count(*) filter (where tier = 3)) from answers where user_id = uid),
      'last14', (select jsonb_agg(jsonb_build_object('date', d::date, 'points', (select pts from days where play_date = d::date)) order by d)
                 from generate_series(t - 13, t, interval '1 day') d)));
end $$;

create or replace function public.update_profile(p_nickname text default null, p_public boolean default null, p_reminder boolean default null) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
begin
  if p_nickname is not null and char_length(trim(p_nickname)) not between 2 and 30 then
    raise exception 'Nadimak mora imati od 2 do 30 znakova.';
  end if;
  update profiles set nickname = coalesce(nullif(trim(p_nickname), ''), nickname),
    public_leaderboard = coalesce(p_public, public_leaderboard), email_reminder = coalesce(p_reminder, email_reminder)
  where id = auth.uid();
  return me();
end $$;

-- Prebacivanje rezultata sa anonimnog uređaja na nalog posle prijave
create or replace function public.claim_device(p_old uuid, p_secret text) returns int
language plpgsql volatile security definer set search_path = public as $$
declare uid uuid := auth.uid(); moved int;
begin
  if uid is null or p_old = uid then return 0; end if;
  if not exists (select 1 from profiles p join auth.users u on u.id = p.id
                 where p.id = p_old and p.device_secret = p_secret and u.is_anonymous) then return 0; end if;
  update answers a set user_id = uid where a.user_id = p_old
    and not exists (select 1 from answers b where b.user_id = uid and b.question_id = a.question_id);
  get diagnostics moved = row_count;
  update reactions r set user_id = uid where r.user_id = p_old
    and not exists (select 1 from reactions s where s.user_id = uid and s.answer_id = r.answer_id);
  delete from auth.users where id = p_old;
  return moved;
end $$;

create or replace function public.delete_me() returns void
language plpgsql volatile security definer set search_path = public as $$
begin
  delete from auth.users where id = auth.uid();
end $$;

create or replace function public.export_my_data() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'profil', (select to_jsonb(p) - 'device_secret' from profiles p where id = auth.uid()),
    'imejl', (select email from auth.users where id = auth.uid()),
    'odgovori', (select jsonb_agg(jsonb_build_object('datum', a.play_date, 'pitanje', q.question, 'procena', a.guess,
                  'tacno', q.answer, 'promasaj', round(a.factor, 3), 'poeni', a.points, 'repriza', a.is_replay) order by a.play_date, q.position)
                 from answers a join questions q on q.id = a.question_id where a.user_id = auth.uid()),
    'lige', (select jsonb_agg(l.name) from league_members m join leagues l on l.id = m.league_id where m.user_id = auth.uid()))
$$;

-- ─────────────────────────────────────────── lige: RPC
create or replace function public.league_window_start(l leagues) returns date
language sql stable as $$
  select case l.period when 'week' then date_trunc('week', today_bg())::date
                       when 'month' then date_trunc('month', today_bg())::date
                       else (l.created_at at time zone 'Europe/Belgrade')::date end
$$;

create or replace function public.league_points(p_league uuid, p_from date, p_to date, p_respect_join boolean)
returns table (user_id uuid, points bigint, played_today boolean)
language sql stable security definer set search_path = public as $$
  select m.user_id,
    coalesce((select sum(a.points) from answers a where a.user_id = m.user_id and not a.is_replay
      and a.play_date between greatest(p_from, case when p_respect_join then (m.joined_at at time zone 'Europe/Belgrade')::date else p_from end) and p_to), 0),
    exists (select 1 from answers a where a.user_id = m.user_id and a.play_date = today_bg() and not a.is_replay)
  from league_members m where m.league_id = p_league
$$;

create or replace function public.new_league_code() returns text
language plpgsql volatile as $$
declare c text;
begin
  loop
    c := (array['MIRIJEVO','KARABURMA','DORCOL','ZVEZDARA','BANJICA','VRACAR','ZEMUN','PALILULA','LIMAN','DETELINARA','PALIC','KALEMEGDAN','TASMAJDAN','ADA','SENJAK','KOTEZ'])[1 + floor(random()*16)::int]
         || (1 + floor(random()*98)::int)::text;
    exit when not exists (select 1 from leagues where code = c);
  end loop;
  return c;
end $$;

create or replace function public.create_league(p_name text, p_period text, p_include_before boolean, p_show_pearls boolean) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare uid uuid := auth.uid(); l leagues;
begin
  if uid is null or is_anon(uid) then raise exception 'Za lige ti treba nalog.'; end if;
  if not is_plus(uid) and exists (select 1 from leagues where owner_id = uid) then
    raise exception 'Besplatno možeš da imaš jednu ligu. Sa Od oka+ neograničeno.';
  end if;
  insert into leagues (name, code, period, include_before, show_pearls, owner_id)
  values (trim(p_name), new_league_code(), p_period, p_include_before, p_show_pearls, uid) returning * into l;
  insert into league_members (league_id, user_id) values (l.id, uid);
  return jsonb_build_object('id', l.id, 'code', l.code);
end $$;

create or replace function public.join_league(p_code text) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare uid uuid := auth.uid(); l leagues; n int;
begin
  if uid is null or is_anon(uid) then raise exception 'Za lige ti treba nalog.'; end if;
  select * into l from leagues where code = upper(trim(p_code));
  if not found then raise exception 'Nema lige sa tim kodom.'; end if;
  if exists (select 1 from league_members where league_id = l.id and user_id = uid) then
    return jsonb_build_object('id', l.id, 'already', true);
  end if;
  select count(*) into n from league_members where league_id = l.id;
  if n >= (case when is_plus(l.owner_id) then 100 else 10 end) then raise exception 'Liga je puna.'; end if;
  insert into league_members (league_id, user_id) values (l.id, uid);
  return jsonb_build_object('id', l.id, 'already', false);
end $$;

create or replace function public.my_leagues() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare uid uuid := auth.uid();
begin
  return coalesce((select jsonb_agg(x order by x->>'name') from (
    select jsonb_build_object('id', l.id, 'name', l.name, 'period', l.period, 'code', l.code,
      'members', (select count(*) from league_members where league_id = l.id),
      'played_today', (select count(*) from league_points(l.id, league_window_start(l), today_bg(), not l.include_before) where played_today),
      'me_played', exists (select 1 from answers where user_id = uid and play_date = today_bg() and not is_replay),
      'standings', (select jsonb_agg(jsonb_build_object('nickname', p.nickname, 'points', s.points, 'me', s.user_id = uid) order by s.points desc, p.nickname)
                    from league_points(l.id, league_window_start(l), today_bg(), not l.include_before) s join profiles p on p.id = s.user_id)) x
    from league_members m join leagues l on l.id = m.league_id where m.user_id = uid) t), '[]'::jsonb);
end $$;

create or replace function public.league_detail(p_league uuid, p_scope text default 'period') returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare uid uuid := auth.uid(); l leagues; s date; t date := today_bg(); y date := today_bg() - 1; resp boolean; pearl jsonb;
begin
  if not exists (select 1 from league_members where league_id = p_league and user_id = uid) then
    raise exception 'Nisi član ove lige.';
  end if;
  select * into l from leagues where id = p_league;
  s := case p_scope when 'today' then t when 'all' then (l.created_at at time zone 'Europe/Belgrade')::date else league_window_start(l) end;
  resp := not l.include_before and p_scope <> 'today';
  if l.show_pearls then
    select jsonb_build_object('nickname', p.nickname, 'guess', a.guess, 'answer', q.answer, 'factor', round(a.factor),
             'direction', a.direction, 'short_title', q.short_title)
      into pearl
      from answers a join league_members m on m.user_id = a.user_id and m.league_id = p_league
      join profiles p on p.id = a.user_id join questions q on q.id = a.question_id
      where a.play_date = y and not a.is_replay order by a.factor desc limit 1;
  end if;
  return jsonb_build_object(
    'id', l.id, 'name', l.name, 'code', l.code, 'period', l.period, 'include_before', l.include_before,
    'show_pearls', l.show_pearls, 'is_owner', l.owner_id = uid, 'scope', p_scope,
    'members', (select count(*) from league_members where league_id = l.id),
    'days_to_reset', case l.period when 'week' then (date_trunc('week', t)::date + 7) - t
                                   when 'month' then ((date_trunc('month', t) + interval '1 month')::date) - t end,
    'pearl', pearl,
    'rows', (with now_s as (select * from league_points(l.id, s, t, resp)),
                  old_s as (select * from league_points(l.id, s, y, resp)),
                  r1 as (select user_id, points, played_today, rank() over (order by points desc) rnk from now_s),
                  r0 as (select user_id, rank() over (order by points desc) rnk from old_s)
             select jsonb_agg(jsonb_build_object('rank', r1.rnk, 'nickname', p.nickname, 'points', r1.points,
                      'me', r1.user_id = uid, 'played_today', r1.played_today, 'user_id', r1.user_id,
                      'delta', case when s >= t or p_scope = 'today' then 0 else coalesce(r0.rnk - r1.rnk, 0) end)
                    order by r1.rnk, p.nickname)
             from r1 join profiles p on p.id = r1.user_id left join r0 on r0.user_id = r1.user_id));
end $$;

create or replace function public.update_league(p_league uuid, p_name text, p_show_pearls boolean) returns void
language plpgsql volatile security definer set search_path = public as $$
begin
  update leagues set name = coalesce(nullif(trim(p_name), ''), name), show_pearls = coalesce(p_show_pearls, show_pearls)
  where id = p_league and owner_id = auth.uid();
end $$;

create or replace function public.leave_league(p_league uuid) returns void
language plpgsql volatile security definer set search_path = public as $$
begin
  if exists (select 1 from leagues where id = p_league and owner_id = auth.uid()) then
    delete from leagues where id = p_league; -- vlasnik gasi ligu
  else
    delete from league_members where league_id = p_league and user_id = auth.uid();
  end if;
end $$;

create or replace function public.kick_member(p_league uuid, p_user uuid) returns void
language plpgsql volatile security definer set search_path = public as $$
begin
  delete from league_members m using leagues l
  where m.league_id = p_league and m.user_id = p_user and l.id = p_league and l.owner_id = auth.uid() and p_user <> auth.uid();
end $$;

create or replace function public.submit_suggestion(p_question text, p_unit text, p_signature text, p_reasoning text) returns void
language plpgsql volatile security definer set search_path = public as $$
begin
  insert into suggestions (user_id, question, unit, signature, reasoning)
  values (auth.uid(), trim(p_question), nullif(trim(p_unit), ''), nullif(trim(p_signature), ''), nullif(trim(p_reasoning), ''));
end $$;

-- prava: funkcije samo za anon/authenticated, interne zaključane
revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function public.me(), public.get_day(date), public.get_reveal(uuid), public.submit_answer(uuid, numeric),
  public.day_summary(date), public.leaderboard(text), public.pearls(date), public.react(uuid, text),
  public.archive_month(int, int), public.my_stats(), public.update_profile(text, boolean, boolean),
  public.claim_device(uuid, text), public.delete_me(), public.export_my_data(),
  public.create_league(text, text, boolean, boolean), public.join_league(text), public.my_leagues(),
  public.league_detail(uuid, text), public.update_league(uuid, text, boolean), public.leave_league(uuid),
  public.kick_member(uuid, uuid), public.submit_suggestion(text, text, text, text), public.today_bg()
  to anon, authenticated;
