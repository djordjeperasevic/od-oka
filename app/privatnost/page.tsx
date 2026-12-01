import TextPage from '@/components/TextPage';

export default function Privatnost() {
  return (
    <TextPage title="Privatnost">
      <p className="mute small">Nacrt — pre lansiranja proveriti sa pravnikom (ZZPL i GDPR).</p>
      <h3>Šta čuvamo</h3>
      <p>Tvoje procene, poene, nadimak i podešavanja. Ako napraviš nalog, i imejl adresu. Ništa drugo ne tražimo.</p>
      <h3>Ko šta vidi</h3>
      <p>Drugi igrači vide samo nadimak i poene na rang listi (to možeš da isključiš u nalogu). Biseri dana su anonimni. Biseri u privatnoj ligi prikazuju nadimak samo članovima te lige, ako vlasnik lige to uključi. Imejl ne vidi niko.</p>
      <h3>Gde se čuva</h3>
      <p>Podaci se čuvaju u bazi na usluzi Supabase, u EU regionu. Za prijavu koristimo Supabase prijavu, Google ili Apple — od njih dobijamo samo imejl adresu.</p>
      <h3>Kolačići</h3>
      <p>Koristimo samo ono što je neophodno da igra radi: sesiju prijave i podatke igre u pregledaču. Nema reklamnih kolačića ni praćenja.</p>
      <h3>Tvoja prava</h3>
      <p>U nalogu možeš da preuzmeš sve svoje podatke i da obrišeš nalog zajedno sa svim rezultatima. Za sve ostalo piši na <a href="mailto:zdravo@odoka.rs" style={{ textDecoration: 'underline' }}>zdravo@odoka.rs</a>.</p>
    </TextPage>
  );
}
