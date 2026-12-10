# Od oka

Dnevna igra procene na srpskom. Tri pitanja dnevno, jedan pokušaj, nova pitanja u ponoć po Beogradu.

**Tehnologija:** Next.js 15 (statički izvoz, bez servera) + Supabase (baza, prijava, sva logika igre u SQL funkcijama).

## Brzi start (demo, bez ikakvog podešavanja)

```bash
npm install
npm run dev        # http://localhost:3000
```

Bez Supabase ključeva sajt radi u **demo režimu**: sve se čuva u pregledaču, ostali igrači su izmišljeni, prijava i pretplata se „uključuju” odmah. Dobro za pregled dizajna i toka igre.

## Pravi sajt (Supabase)

### 1. Supabase projekat
1. Napravi projekat na [supabase.com](https://supabase.com) — region **Frankfurt (eu-central-1)**, zbog GDPR-a i brzine.
2. **SQL Editor** → nalepi i pokreni `supabase/migrations/0001_init.sql`, pa `0002_raspodela_procena.sql` (grafikon „Kako su svi pogađali”).
3. U istom editoru podesi prvi dan igre (dan #1), pa pokreni `supabase/seed.sql`:
   ```sql
   update app_config set launch_date = '2026-12-15';
   ```
   Seed raspoređuje pitanja od tog dana. Ima 45 pitanja = 15 dana. Posle toga sajt prikazuje „Pitanja još kuvaju” dok ne dodaš nova.

### 2. Prijava (Authentication)
- **Sign In / Providers → Anonymous sign-ins: uključi.** Bez ovoga igra ne radi bez naloga.
- **Email:** uključen. U *Email → OTP Expiration* stavi `900` (15 minuta, kako piše u dizajnu).
- **Google:** uključi i unesi Client ID / Secret (dok nije uključen, sajt ne prikazuje dugme).
- **Apple:** za sada isključen (traži Apple Developer nalog, 99 USD godišnje). Kad ga uključiš u Supabase-u, dugme se pojavi samo.
- **URL Configuration (obavezno, inače link iz mejla vodi na localhost):** *Site URL* = adresa sajta (sada `https://od-oka-livid.vercel.app`, kasnije tvoj domen), a u *Redirect URLs* dodaj `https://od-oka-livid.vercel.app/**` i `http://localhost:3000/**`. Kad pređeš na svoj domen, promeni Site URL i dodaj i njega.
- **Email Templates:** *Magic Link* i *Confirm signup* → nalepi `supabase/templates/*.html`, naslov „Tvoj link za Od oka”. Naši šabloni šalju `token_hash` link, pa prijava radi i kad se link otvori u Gmail aplikaciji ili drugom pregledaču (podrazumevani Supabase šablon radi samo u istom pregledaču).
- **Google:** dugme „Nastavi preko Google-a” se samo pojavi kad je Google uključen ovde; dok nije, vidi se samo prijava imejlom.
- **Preporuka:** *Attack Protection → CAPTCHA* (Cloudflare Turnstile), jer anonimne prijave mogu da se zloupotrebe.
- Za pravo slanje mejlova podesi svoj SMTP (npr. Resend) u *Authentication → SMTP*. Ugrađeni Supabase SMTP šalje samo nekoliko mejlova na sat.

### 3. Ključevi
Kopiraj `.env.example` u `.env.local` i upiši vrednosti iz *Project Settings → API Keys* (*Publishable key*, počinje sa `sb_publishable_`):
```
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=...
```

### 4. Objavljivanje (Vercel)
1. Na [vercel.com](https://vercel.com) → *Add New → Project* → izaberi ovaj GitHub repo.
2. U *Environment Variables* dodaj iste dve promenljive.
3. *Deploy*. Svaki push na `main` posle toga ide sam na sajt.

Sajt je čist statički izvoz (`out/`), pa radi i na Cloudflare Pages ili Netlify bez izmena.

## Pitanja

Sva pitanja su u `data/questions.json`. Svako mora da ima jedinicu (`unit`) i računicu korak po korak (`steps`).

**Stil pitanja** (po uzoru na fermi.gg):
- Pravi svet, ne samo pretvaranje jedinica: industrija, sport, priroda, internet, istorija („Koliko putnika je prošlo kroz Surčin 2025?”).
- Kratka udica pre pitanja ili u podnaslovu: zanimljiv podatak ili situacija koja te uvlači.
- Apsurdna poređenja i preračunavanja („koliko slonova je težak Boing 747”, „koliko godina da odgledaš jedan dan YouTube-a”).
- Mešavina: otprilike svaki dan jedno domaće (Srbija, Balkan), jedno svetsko i jedno iz tela, kuhinje ili svakodnevice.
- Mora da može da se proceni glavom: nema čiste trivije bez načina da se dođe do broja.
- Humor u podnaslovu, ne u odgovoru. Odgovor i koraci su precizni, sa izvorom.
- Jedna kategorija ne sme dva puta istog dana, i ne više od jednog pitanja „koliko dana” dnevno.

```bash
npm run seed       # pravi supabase/seed.sql iz data/questions.json
```
Pa pokreni novi `seed.sql` u Supabase SQL editoru. Postojeći dani se ažuriraju, novi se dodaju. Polje `credit` je potpis iz „Predloži pitanje”.

Predlozi igrača stižu u tabelu `suggestions` (Supabase → Table Editor).

## Pretplata (Od oka+)

Naplata još nije uključena: dugme „Pretplati se” javlja da naplata stiže uskoro. Pretplatu ručno daješ ovako:
```sql
update profiles set plus_until = now() + interval '1 month' where id = '<id korisnika>';
```
Stripe ne radi sa firmama iz Srbije; realne opcije su Paddle ili Lemon Squeezy (oni su prodavac umesto tebe i rešavaju PDV). Kad izabereš, dodaje se webhook koji postavlja `plus_until`.

## Šta gde živi

| Putanja | Ekran |
|---|---|
| `/` | Pitanje → otkrivanje (1–3) |
| `/kraj/` | Kraj dana i deljenje |
| `/rang/` | Rang lista i biseri |
| `/kako-se-igra/`, `/o-igri/` | Uputstvo, „Šta je ovo, bre?” |
| `/arhiva/`, `/statistika/`, `/plus/` | Arhiva, statistika, pretplata |
| `/meni/`, `/prijava/`, `/proveri-imejl/`, `/nalog/` | Meni i nalog |
| `/lige/`, `/lige/nova/`, `/liga/?id=…` | Privatne lige (`/liga/?kod=…` je link za ulazak) |
| `/predlozi/`, `/uslovi/`, `/privatnost/` | Predlog pitanja, pravne stranice |

Logika igre (poeni, ocene, procenat igrača, rang, biseri, lige, prebacivanje rezultata sa uređaja na nalog) je u SQL funkcijama u `supabase/migrations/0001_init.sql`. Tačan odgovor nikad ne stiže u pregledač pre nego što igrač pogodi.

**Poeni:** 1× = 100, 2× = 85, 10× = 50, 100× i više = 0. **Ocene:** Pogodak do 1,5×, Blizu do 3×, Promašaj do 10×, Daleko preko 10×. Uz svaku ide lik („Ovako procenjuje Tetka sa Fejsbuka: …”), ali nikad sam: prvo jasan rezultat, pa lik kao objašnjenje.

## Još nije urađeno
- Prava naplata (vidi gore).
- Slanje podsetnika imejlom — podešavanje se čuva (`profiles.email_reminder`), ali slanje treba zakazati (Supabase cron + SMTP).
- Reklame (plan: samo za besplatne igrače).
- Admin ekran za pitanja i predloge — za sada Supabase Table Editor.
- Uslovi i privatnost su nacrt; proveriti sa pravnikom pre lansiranja.
