-- Sve je besplatno: nema Od oka+ pretplate.
-- Svaki igrač (uključujući goste) dobija ono što je ranije bilo u pretplati:
-- cela arhiva (gost i dalje mora da napravi nalog, to proverava submit_answer),
-- neograničeno liga i do 100 ljudi u ligi.
-- Vraćanje: ponovo pokreni definiciju is_plus iz 0001_init.sql.
create or replace function public.is_plus(p_user uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select true
$$;
