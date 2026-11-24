import type { StatusTone } from '@/design-system/tokens/colors';

import { formatShortDate, parseISODate } from './format';
import type { Concurso } from './types';

/** Days left at or below this count are shown as "closing soon". */
export const CLOSING_SOON_DAYS = 3;

const DAY = 24 * 60 * 60 * 1000;

export type RegistrationWindow = {
  tone: StatusTone;
  /** Short label for a status pill: "Encerra em 3 dias". */
  label: string;
  /** Longer sentence for detail views: "Inscrições até 8 dez". */
  detail: string;
  starts: Date | null;
  ends: Date | null;
  /** Whole days until the relevant boundary (opening or closing). */
  days: number | null;
  /** 0–1 position of today inside the window, when it is open. */
  progress: number;
};

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function daysBetween(from: Date, to: Date) {
  return Math.round((startOfDay(to).getTime() - startOfDay(from).getTime()) / DAY);
}

function plural(n: number, one: string, many: string) {
  return n === 1 ? one : many;
}

/** Derives where today sits relative to a concurso's registration period. */
export function getRegistrationWindow(
  concurso: Pick<Concurso, 'registrationStarts' | 'registrationEnds'>,
  today: Date = new Date()
): RegistrationWindow {
  const starts = parseISODate(concurso.registrationStarts);
  const ends = parseISODate(concurso.registrationEnds);

  if (!ends) {
    return {
      tone: 'unknown',
      label: 'Datas no edital',
      detail: 'O período de inscrição está no edital',
      starts,
      ends,
      days: null,
      progress: 0,
    };
  }

  const toEnd = daysBetween(today, ends);
  const toStart = starts ? daysBetween(today, starts) : -1;

  if (toEnd < 0) {
    return {
      tone: 'closed',
      label: 'Inscrições encerradas',
      detail: `Inscrições encerraram em ${formatShortDate(ends)}`,
      starts,
      ends,
      days: null,
      progress: 1,
    };
  }

  if (starts && toStart > 0) {
    return {
      tone: 'upcoming',
      label: toStart === 1 ? 'Abre amanhã' : `Abre em ${toStart} dias`,
      detail: `Inscrições de ${formatShortDate(starts)} a ${formatShortDate(ends)}`,
      starts,
      ends,
      days: toStart,
      progress: 0,
    };
  }

  const total = starts ? Math.max(daysBetween(starts, ends), 1) : 1;
  const elapsed = starts ? daysBetween(starts, today) : 0;
  const progress = starts ? Math.min(Math.max(elapsed / total, 0), 1) : 0.5;

  if (toEnd === 0) {
    return {
      tone: 'lastDay',
      label: 'Último dia',
      detail: 'Hoje é o último dia de inscrição',
      starts,
      ends,
      days: 0,
      progress: 1,
    };
  }

  return {
    tone: toEnd <= CLOSING_SOON_DAYS ? 'closing' : 'open',
    label:
      toEnd <= CLOSING_SOON_DAYS
        ? toEnd === 1
          ? 'Encerra amanhã'
          : `Encerra em ${toEnd} ${plural(toEnd, 'dia', 'dias')}`
        : 'Inscrições abertas',
    detail: `Inscrições até ${formatShortDate(ends)}`,
    starts,
    ends,
    days: toEnd,
    progress,
  };
}

/** Sort weight: what needs attention first. */
export const toneOrder: Record<StatusTone, number> = {
  lastDay: 0,
  closing: 1,
  open: 2,
  upcoming: 3,
  unknown: 4,
  closed: 5,
};
