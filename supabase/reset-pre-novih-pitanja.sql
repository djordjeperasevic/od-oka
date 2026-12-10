-- Pokreni OVO pre supabase/seed.sql kad menjaš ceo set pitanja PRE lansiranja.
--
-- Zašto: seed.sql upisuje pitanja od launch_date pa nadalje i prepisuje dane koji već postoje.
-- Ako su ti dani već odigrani, stari odgovori bi ostali zakačeni za nova pitanja
-- (tuđa procena pored novog pitanja, pogrešni poeni, arhiva i statistika bez smisla).
--
-- Šta radi: briše SVA pitanja, a sa njima (kaskadno) i sve odgovore i reakcije,
-- i postavlja da je danas dan #1. Nalozi, profili, lige i predlozi ostaju.
-- Ovo se ne može vratiti. Posle lansiranja NE koristi ovo: tada nova pitanja
-- dodaj samo za buduće dane (vidi README, „Pitanja”).

begin;
delete from public.questions;
update public.app_config set launch_date = public.today_bg() where id = 1;
commit;

-- Zatim u istom SQL editoru nalepi i pokreni ceo supabase/seed.sql.
