'use client';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import QuestionView from '@/components/QuestionView';
import RevealView from '@/components/RevealView';
import { Banner, Countdown, ErrorBox, Eye, HeaderClose, Loading } from '@/components/ui';
import { addDays, longDate } from '@/lib/date';
import type { Day, Reveal } from '@/lib/api/types';
import { useApp } from '@/lib/store';

export default function Page() {
  return <Suspense fallback={<Loading h={500} />}><Game /></Suspense>;
}

function Game() {
  const { api, me, error, refresh, toast } = useApp();
  const router = useRouter();
  const params = useSearchParams();
  const dan = params.get('dan') ?? undefined;
  const [day, setDay] = useState<Day | null>(null);
  const [reveal, setReveal] = useState<Reveal | null>(null);
  const [err, setErr] = useState<string | null>(null);

  // prvi dolazak → kratko uputstvo
  useEffect(() => {
    if (!dan && !params.get('prijava') && !localStorage.getItem('odoka.intro')) { localStorage.setItem('odoka.intro', '1'); router.replace('/kako-se-igra/?prvi=1'); }
  }, [dan, params, router]);

  // povratak sa linka za prijavu (sam link obrađuje api.init pre nego što se pojavi „me”)
  useEffect(() => {
    if (!params.get('prijava') || !me) return;
    const fail = sessionStorage.getItem('odoka.loginError');
    if (fail) { router.replace('/prijava/'); return; }
    if (!me.is_anon) toast('Prijava je uspela. Rezultati su sačuvani na nalogu.');
    router.replace('/');
  }, [params, me, router, toast]);

  // pozivnica u ligu otvorena pre prijave
  useEffect(() => {
    const code = localStorage.getItem('odoka.joinCode');
    if (me && !me.is_anon && code) { localStorage.removeItem('odoka.joinCode'); router.replace(`/liga/?kod=${code}`); }
  }, [me, router]);

  useEffect(() => {
    if (!me) return;
    setReveal(null); setDay(null);
    api.getDay(dan).then((d) => {
      setDay(d);
      if (d.questions.length === 3 && d.questions.every((q) => q.answered)) router.replace('/kraj/' + (dan ? `?dan=${dan}` : ''));
    }).catch((e) => setErr(e.message));
  }, [api, me?.id, dan]); // eslint-disable-line react-hooks/exhaustive-deps

  if (error) return <ErrorBox msg={error} />;
  if (err) return <ErrorBox msg={err} />;
  if (!me || !day) return <Loading h={520} />;

  const replay = day.date < day.today;
  if (!day.questions.length) return <NoQuestions />;

  if (replay && !reveal) {
    const yesterday = day.date === addDays(day.today, -1);
    if (me.is_anon) return <Locked title="Arhiva je za prijavljene" text="Napravi besplatan nalog i jučerašnja repriza ti je na račun kuće." href="/prijava/" cta="Napravi nalog" />;
    if (!me.is_plus && !yesterday) return <Locked title={`Dan od ${longDate(day.date)} je u arhivi`} text="Ceo arhiv je deo pretplate Od oka+. Današnja pitanja su uvek besplatna." href="/plus/" cta="Otključaj arhivu" />;
  }

  const next = day.questions.find((q) => !q.answered);

  if (reveal) {
    const isLast = !next;
    return (
      <RevealView key={reveal.question_id} r={reveal} seed={me.id} isLast={isLast}
        onNext={() => { if (isLast) router.push('/kraj/' + (dan ? `?dan=${dan}` : '')); else { setReveal(null); window.scrollTo(0, 0); } }} />
    );
  }
  if (!next) return <Loading h={520} />;

  return (
    <QuestionView key={next.id} me={me} day={day} q={next} replay={replay}
      onSubmit={async (guess) => {
        try {
          const r = await api.submit(next.id, guess);
          setDay({ ...day, questions: day.questions.map((q) => (q.id === next.id ? { ...q, answered: true } : q)) });
          setReveal(r);
          window.scrollTo(0, 0);
          if (!day.questions.some((q) => q.id !== next.id && !q.answered)) refresh();
        } catch (e) { toast((e as Error).message); throw e; }
      }} />
  );
}

function Locked({ title, text, href, cta }: { title: string; text: string; href: string; cta: string }) {
  return (
    <div className="stack grow split">
      <Banner bg="#1D1F24"><HeaderClose /><h1 className="h1" style={{ paddingRight: 96 }}>{title}</h1><p className="lead" style={{ paddingRight: 96, color: '#E8E2D6' }}>{text}</p><Eye size={80} style={{ position: 'absolute', right: 20, bottom: 26 }} /></Banner>
      <div className="side">
        <div className="grow" />
        <div className="pad" style={{ paddingBottom: 20 }}>
          <Link href={href} className="btn btn-accent">{cta}</Link>
          <Link href="/" className="btn-plain">Nazad na današnja pitanja</Link>
        </div>
      </div>
    </div>
  );
}

function NoQuestions() {
  return (
    <div className="stack grow split">
      <Banner bg="var(--accent)"><HeaderClose /><h1 className="h1" style={{ paddingRight: 96 }}>Pitanja još kuvaju</h1><p className="lead" style={{ paddingRight: 96 }}>Za danas nema pitanja u bazi. Svrati malo kasnije.</p><Eye size={80} style={{ position: 'absolute', right: 20, bottom: 26 }} /></Banner>
      <div className="side"><p className="pad mute" style={{ marginTop: 18 }}>Nova pitanja za <Countdown />.</p></div>
    </div>
  );
}
