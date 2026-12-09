import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="stack grow" style={{ padding: '60px 20px', textAlign: 'center', alignItems: 'center' }}>
      <p className="display" style={{ fontSize: 64, margin: 0 }}>404</p>
      <p className="display" style={{ fontSize: 24, margin: '8px 0 0' }}>Promašena adresa.</p>
      <p className="mute" style={{ margin: '8px 0 24px' }}>Ova stranica ne postoji. Ni od oka.</p>
      <Link href="/" className="btn btn-dark" style={{ maxWidth: 320 }}>Nazad na pitanja</Link>
    </div>
  );
}
