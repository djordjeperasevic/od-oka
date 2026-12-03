'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { DemoApi } from './api/demo';
import { SupabaseApi } from './api/supabase';
import type { Api, Me } from './api/types';

let _api: Api | null = null;
export function getApi(): Api {
  if (!_api) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    _api = url && key ? new SupabaseApi(url, key) : new DemoApi();
  }
  return _api;
}

interface Ctx {
  api: Api;
  me: Me | null;
  error: string | null;
  refresh: () => Promise<void>;
  toast: (msg: string) => void;
}
const C = createContext<Ctx | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const api = useMemo(getApi, []);
  const [me, setMe] = useState<Me | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    api.init().then(setMe).catch((e) => setError(String(e.message ?? e)));
  }, [api]);

  const refresh = useCallback(async () => { setMe(await api.me()); }, [api]);
  const toast = useCallback((m: string) => {
    setToastMsg(m);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToastMsg(null), 2600);
  }, []);

  return (
    <C.Provider value={{ api, me, error, refresh, toast }}>
      {children}
      <div className={'toast' + (toastMsg ? ' on' : '')} role="status" aria-live="polite">{toastMsg}</div>
    </C.Provider>
  );
}

export function useApp() {
  const c = useContext(C);
  if (!c) throw new Error('AppProvider nedostaje');
  return c;
}

/** Učitava podatke kad je sesija spremna. */
export function useData<T>(fn: (api: Api) => Promise<T>, deps: unknown[] = []) {
  const { api, me } = useApp();
  const [data, setData] = useState<T | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [tick, setTick] = useState(0);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    if (!me) return;
    let live = true;
    fn(api).then((d) => { if (live) { setData(d); setLoaded(true); } }).catch((e) => live && setErr(String(e.message ?? e)));
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [me?.id, me?.is_anon, me?.is_plus, tick, ...deps]);
  return { data, err, loaded, reload: () => setTick((t) => t + 1), setData };
}
