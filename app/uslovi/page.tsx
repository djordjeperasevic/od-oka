import TextPage from '@/components/TextPage';

export default function Uslovi() {
  return (
    <TextPage title="Uslovi korišćenja">
      <p className="mute small">Nacrt — pre lansiranja proveriti sa pravnikom.</p>
      <h3>Igra</h3>
      <p>Od oka je besplatna dnevna igra procene. Svako može da igra bez naloga. Rezultati bez naloga čuvaju se samo u tvom pregledaču.</p>
      <h3>Pošteno igranje</h3>
      <p>Jedan pokušaj po pitanju. Kalkulator je dozvoljen, pretraživanje odgovora nije. Pravljenje više naloga radi boljeg mesta na rang listi nije dozvoljeno, i takve rezultate možemo da uklonimo.</p>
      <h3>Nadimci i predlozi</h3>
      <p>Nadimak ne sme da vređa, da se lažno predstavlja kao druga osoba ili da sadrži lične podatke. Nadimke koji krše ovo pravilo menjamo bez najave. Kad pošalješ predlog pitanja, dozvoljavaš nam da ga objavimo u igri, uz potpis koji si naveo.</p>
      <h3>Od oka+</h3>
      <p>Pretplata se plaća mesečno i može da se otkaže u bilo kom trenutku; važi do kraja plaćenog perioda. Dnevna pitanja, rang lista, biseri i deljenje ostaju besplatni.</p>
      <h3>Tačnost</h3>
      <p>Tačni odgovori su procene zasnovane na javnim podacima i računici koju prikazujemo uz svako pitanje. Trudimo se da budu tačni, ali ne garantujemo ih.</p>
      <h3>Kontakt</h3>
      <p>Pitanja i primedbe: <a href="mailto:zdravo@odoka.rs" style={{ textDecoration: 'underline' }}>zdravo@odoka.rs</a>.</p>
    </TextPage>
  );
}
