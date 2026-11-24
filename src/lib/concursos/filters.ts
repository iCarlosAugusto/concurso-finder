import { parseISODate } from './format';
import { getRegistrationWindow, toneOrder, type RegistrationWindow } from './status';
import type { Area, Concurso, Education } from './types';

/** Inscrições filters. Several can be on; a concurso matches if it fits any of them. */
export type RegistrationFilter = 'open' | 'upcoming' | 'closingWeek';
export type Sphere = 'municipal' | 'estadual' | 'federal';
export type SortKey = 'deadline' | 'published' | 'salary' | 'vacancies';

export type Filters = {
  registration: readonly RegistrationFilter[];
  includeClosed: boolean;
  kinds: readonly Concurso['kind'][];
  spheres: readonly Sphere[];
  states: readonly string[];
  /** Minimum salary in reais. 0 means any. */
  minSalary: number;
  education: readonly Education[];
  areas: readonly Area[];
  sort: SortKey;
};

export const DEFAULT_FILTERS: Filters = {
  registration: [],
  includeClosed: false,
  kinds: [],
  spheres: [],
  states: [],
  minSalary: 0,
  education: [],
  areas: [],
  sort: 'deadline',
};

/** "Encerram em 7 dias" covers today through 7 days from now. */
export const CLOSING_WEEK_DAYS = 7;

export const REGISTRATION_OPTIONS: { value: RegistrationFilter; label: string }[] = [
  { value: 'open', label: 'Abertas' },
  { value: 'upcoming', label: 'Abrem em breve' },
  { value: 'closingWeek', label: `Encerram em ${CLOSING_WEEK_DAYS} dias` },
];

export const KIND_OPTIONS: { value: Concurso['kind']; label: string }[] = [
  { value: 'concurso', label: 'Concurso público' },
  { value: 'processo_seletivo', label: 'Processo seletivo' },
];

export const SPHERE_OPTIONS: { value: Sphere; label: string }[] = [
  { value: 'municipal', label: 'Municipal' },
  { value: 'estadual', label: 'Estadual' },
  { value: 'federal', label: 'Federal' },
];

/** All 27 UFs. The first ones are shown before "Ver todos". */
export const POPULAR_STATES = ['SP', 'PR', 'MG', 'RJ', 'BA', 'RS', 'SC', 'CE', 'PE', 'GO', 'DF'];
export const ALL_STATES = [
  ...POPULAR_STATES,
  ...['AC', 'AL', 'AM', 'AP', 'ES', 'MA', 'MS', 'MT', 'PA', 'PB', 'PI', 'RN', 'RO', 'RR', 'SE', 'TO'],
];

/** Salary slider stops, in reais. */
export const SALARY_STEPS = [0, 2000, 3000, 4000, 5000, 7000, 10000, 15000, 20000] as const;

export function formatSalaryStep(value: number) {
  return value === 0 ? 'Qualquer' : `R$ ${(value / 1000).toLocaleString('pt-BR')} mil`;
}

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'deadline', label: 'Prazo mais próximo' },
  { value: 'published', label: 'Publicados mais recentemente' },
  { value: 'salary', label: 'Maior salário' },
  { value: 'vacancies', label: 'Mais vagas' },
];

/**
 * Many records have no `sphere`. Querido Diário and the municipal gazettes only publish
 * municipal acts, and the Diário Oficial da União only federal ones.
 */
export function getSphere(c: Concurso): Sphere | null {
  if (c.sphere) return c.sphere;
  if (c.source === 'dou') return 'federal';
  if (c.source === 'querido_diario' || c.source === 'diario_municipal') return 'municipal';
  return null;
}

/** Highest value in "R$ 2.000,00 - R$ 2.402,41", in reais. */
export function parseMaxSalary(salary: string): number | null {
  const values = [...salary.matchAll(/R\$\s*([\d.]+(?:,\d+)?)/g)].map((m) =>
    Number(m[1].replace(/\./g, '').replace(',', '.'))
  );
  return values.length ? Math.max(...values) : null;
}

export function parseVacancies(vacancies: string): number | null {
  const n = Number(vacancies.replace(/\D/g, ''));
  return n || null;
}

/** National concursos (no single UF) match any state filter. */
function isNational(c: Concurso) {
  return !c.state || c.state === 'BR';
}

function matchesRegistration(f: Filters, w: RegistrationWindow) {
  if (w.tone === 'closed') return f.includeClosed;
  if (!f.registration.length) return true;
  const isOpen = w.tone === 'open' || w.tone === 'closing' || w.tone === 'lastDay';
  return f.registration.some((r) => {
    if (r === 'open') return isOpen;
    if (r === 'upcoming') return w.tone === 'upcoming';
    return isOpen && w.days !== null && w.days <= CLOSING_WEEK_DAYS;
  });
}

export type FilteredItem = { concurso: Concurso; window: RegistrationWindow };

export function applyFilters(
  data: readonly Concurso[],
  f: Filters,
  options: { query?: string; following?: ReadonlySet<string>; onlyFollowing?: boolean; today?: Date } = {}
): FilteredItem[] {
  const q = options.query ? normalize(options.query.trim()) : '';

  const items = data
    .map((concurso) => ({ concurso, window: getRegistrationWindow(concurso, options.today) }))
    .filter(({ concurso: c, window: w }) => {
      if (q && !normalize(`${c.title} ${c.city ?? ''} ${c.state}`).includes(q)) return false;
      if (options.onlyFollowing && !options.following?.has(c.id)) return false;
      if (!matchesRegistration(f, w)) return false;
      if (f.kinds.length && !f.kinds.includes(c.kind)) return false;
      if (f.spheres.length) {
        const sphere = getSphere(c);
        if (!sphere || !f.spheres.includes(sphere)) return false;
      }
      if (f.states.length && !isNational(c) && !f.states.includes(c.state)) return false;
      if (f.minSalary > 0 && (parseMaxSalary(c.salary) ?? 0) < f.minSalary) return false;
      if (f.education.length && !(c.education ?? []).some((e) => f.education.includes(e))) return false;
      if (f.areas.length && !(c.areas ?? []).some((a) => f.areas.includes(a))) return false;
      return true;
    });

  return items.sort((a, b) => compare(a, b, f.sort));
}

function compare(a: FilteredItem, b: FilteredItem, sort: SortKey) {
  const byDeadline = () => {
    const byTone = toneOrder[a.window.tone] - toneOrder[b.window.tone];
    if (byTone) return byTone;
    return (a.window.ends?.getTime() ?? Infinity) - (b.window.ends?.getTime() ?? Infinity);
  };
  // Unknown values always go last, then ties fall back to the deadline order.
  const desc = (x: number | null, y: number | null) => (y ?? -1) - (x ?? -1) || byDeadline();

  switch (sort) {
    case 'deadline':
      return byDeadline();
    case 'published':
      return desc(
        parseISODate(a.concurso.published)?.getTime() ?? null,
        parseISODate(b.concurso.published)?.getTime() ?? null
      );
    case 'salary':
      return desc(parseMaxSalary(a.concurso.salary), parseMaxSalary(b.concurso.salary));
    case 'vacancies':
      return desc(parseVacancies(a.concurso.vacancies), parseVacancies(b.concurso.vacancies));
  }
}

/** How many filter groups differ from the defaults. Sorting is not a filter. */
export function countActiveFilters(f: Filters) {
  return (
    Number(f.registration.length > 0) +
    Number(f.includeClosed) +
    Number(f.kinds.length > 0) +
    Number(f.spheres.length > 0) +
    Number(f.states.length > 0) +
    Number(f.minSalary > 0) +
    Number(f.education.length > 0) +
    Number(f.areas.length > 0)
  );
}

export function toggleIn<T>(list: readonly T[], value: T): T[] {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

export function normalize(text: string) {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}
