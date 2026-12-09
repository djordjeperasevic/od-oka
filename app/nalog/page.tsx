'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Banner, HeaderClose, Icon, Loading, Toggle } from '@/components/ui';
import { longDate } from '@/lib/date';
import { useApp } from '@/lib/store';

export default function Nalog() {
  const { api, me, refresh, toast } = useApp();
  const router = useRouter();
  const [nick, setNick] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const [confirmDel, setConfirmDel] = useState(false);

  useEffect(() => { if (me) { if (me.is_anon) router.replace('/prijava/'); else setNick(me.nickname); } }, [me, router]);
  if (!me || me.is_anon) return <Loading h={500} />;

  async function save(p: Parameters<typeof api.updateProfile>[0], msg?: string) {
    try { await api.updateProfile(p); await refresh(); setErr(null); if (msg) toast(msg); } catch (e) { setErr((e as Error).message); }
  }
  async function download() {
    const data = await api.exportData();
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: 'od-oka-moji-podaci.json' });
    a.click(); URL.revokeObjectURL(url);
  }

  return (
    <div className="stack grow split">
      <Banner bg="var(--blue)">
        <HeaderClose />
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 16 }}>
          <span style={{ flex: 'none', width: 64, height: 64, borderRadius: 32, background: 'var(--yellow)', color: 'var(--ink)', border: '3px solid var(--ink)', display: 'flex', alignItems: 'center', justifyContent: 'center', font: '800 28px var(--display)' }}>{me.nickname[0]?.toUpperCase()}</span>
          <div style={{ minWidth: 0 }}>
            <h1 className="display" style={{ margin: 0, fontSize: 32, lineHeight: 1.02, letterSpacing: -1, overflowWrap: 'anywhere' }}>{me.nickname}</h1>
            <p style={{ margin: '4px 0 0', fontSize: 14 }}>Igraš od {longDate((me.first_play ?? me.created_at).slice(0, 10))} · niz {me.streak} {me.streak === 1 ? 'dan' : 'dana'}</p>
          </div>
        </div>
      </Banner>
      <div className="side">
        <form className="card-bold" style={{ margin: '18px 20px 0', padding: '14px 18px 16px' }} onSubmit={(e) => { e.preventDefault(); save({ nickname: nick }, 'Nadimak sačuvan.'); }}>
          <label htmlFor="nadimak" className="field-label">Nadimak na rang listi</label>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <input id="nadimak" value={nick} maxLength={30} onChange={(e) => setNick(e.target.value)} autoComplete="nickname" className="field" style={{ flexGrow: 1, minWidth: 0, fontWeight: 700 }} />
            <button className="btn-sm" disabled={nick.trim() === me.nickname}>Sačuvaj</button>
          </div>
          {err ? <p className="field-err">{err}</p> : <p className="mute small" style={{ margin: '8px 0 0' }}>Ovo vide drugi igrači. Imejl ne vidi niko.</p>}
        </form>
        <div className="card" style={{ margin: '18px 20px 0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <div><p className="mute" style={{ margin: 0, fontSize: 12, fontWeight: 700 }}>Paket</p><p style={{ margin: '2px 0 0', fontWeight: 700, fontSize: 16 }}>{me.is_plus ? 'Od oka+' : 'Besplatni'}</p></div>
          {!me.is_plus && <Link href="/plus/" style={{ height: 44, padding: '0 16px', borderRadius: 999, background: 'var(--accent)', color: '#fff', font: '800 15px var(--display)', display: 'flex', alignItems: 'center' }}>Probaj Od oka+</Link>}
        </div>
        <p className="h2" style={{ margin: '22px 20px 8px' }}>Podešavanja</p>
        <div className="card rows" style={{ margin: '0 20px', padding: 0 }}>
          <label style={{ minHeight: 56, padding: '0 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, fontSize: 15, fontWeight: 600 }}>
            Podsetnik imejlom za nova pitanja<Toggle label="Podsetnik imejlom" on={me.email_reminder} onChange={(v) => save({ email_reminder: v })} />
          </label>
          <label style={{ minHeight: 56, padding: '0 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, fontSize: 15, fontWeight: 600 }}>
            Prikaži me na javnoj rang listi<Toggle label="Javna rang lista" on={me.public_leaderboard} onChange={(v) => save({ public_leaderboard: v })} />
          </label>
          <div style={{ minHeight: 56, padding: '0 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, fontSize: 15 }}>
            <span style={{ fontWeight: 600 }}>Imejl</span><span className="mute" style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{me.email}</span>
          </div>
        </div>
        <div className="stack" style={{ margin: '18px 20px 0' }}>
          <Link href="/statistika/" style={{ minHeight: 48, display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 15, fontWeight: 600, borderBottom: '1px solid var(--line)' }}>Moja statistika<Icon.chev size={18} color="#B9AF9F" /></Link>
          <button onClick={download} style={{ minHeight: 48, display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 15, fontWeight: 600, border: 0, borderBottom: '1px solid var(--line)', background: 'none', padding: 0, cursor: 'pointer' }}>Preuzmi moje podatke<Icon.chev size={18} color="#B9AF9F" /></button>
        </div>
        <div className="grow" style={{ minHeight: 20 }} />
        <div style={{ padding: '0 20px 20px' }}>
          <button className="btn btn-outline" onClick={async () => { await api.signOut(); await refresh(); router.push('/'); }}>Odjavi se</button>
          {confirmDel ? (
            <div className="dashed" style={{ marginTop: 10, borderColor: '#A8341A' }}>
              <b>Brišemo nalog i sve rezultate zauvek.</b> Ovo ne može da se vrati.
              <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                <button className="btn-sm" style={{ background: '#A8341A' }} onClick={async () => { await api.deleteAccount(); await refresh(); toast('Nalog je obrisan.'); router.push('/'); }}>Obriši zauvek</button>
                <button className="btn-sm" style={{ background: 'transparent', color: 'var(--ink)', border: '1.5px solid var(--ink)' }} onClick={() => setConfirmDel(false)}>Odustani</button>
              </div>
            </div>
          ) : <button className="btn-plain" style={{ color: '#A8341A', marginTop: 6 }} onClick={() => setConfirmDel(true)}>Obriši nalog</button>}
        </div>
      </div>
    </div>
  );
}
