import { createContext, use, useCallback, useEffect, useState, type ReactNode } from 'react';

import type { Concurso } from './types';

export const CONCURSOS_URL = 'https://willianhonda.github.io/concursos-data/concursos.json';

const LOAD_ERROR = 'Não foi possível carregar os concursos. Verifique sua conexão e tente de novo.';

type State =
  | { status: 'loading'; data: Concurso[] }
  | { status: 'ready'; data: Concurso[] }
  | { status: 'error'; data: Concurso[]; error: string };

type ConcursosContext = State & {
  refreshing: boolean;
  refresh: () => Promise<void>;
  retry: () => Promise<void>;
};

async function fetchConcursos(): Promise<Concurso[]> {
  const response = await fetch(CONCURSOS_URL);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return (await response.json()) as Concurso[];
}

const Context = createContext<ConcursosContext | null>(null);

/** Loads the public feed once and shares it with every screen (list and detail). */
export function ConcursosProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>({ status: 'loading', data: [] });
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetchConcursos().then(
      (data) => !cancelled && setState({ status: 'ready', data }),
      () => !cancelled && setState({ status: 'error', data: [], error: LOAD_ERROR })
    );
    return () => {
      cancelled = true;
    };
  }, []);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    try {
      const data = await fetchConcursos();
      setState({ status: 'ready', data });
    } catch {
      setState((prev) => ({ status: 'error', data: prev.data, error: LOAD_ERROR }));
    } finally {
      setRefreshing(false);
    }
  }, []);

  return <Context value={{ ...state, refreshing, refresh, retry: refresh }}>{children}</Context>;
}

export function useConcursos() {
  const ctx = use(Context);
  if (!ctx) throw new Error('useConcursos must be used inside <ConcursosProvider>.');
  return ctx;
}
