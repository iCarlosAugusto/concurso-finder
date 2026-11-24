import { formatPlace, linkKindLabel, parseISODate, splitTitle } from './format';
import { getRegistrationWindow } from './status';
import type { Concurso } from './types';

export type CalendarEventKind = 'opening' | 'lastDay' | 'exam';

/** One all-day event ready for the device calendar. */
export type ConcursoCalendarEvent = {
  kind: CalendarEventKind;
  /** Row label in the app: "Último dia de inscrição". */
  label: string;
  date: Date;
  title: string;
  notes: string;
  location: string;
  url: string;
};

const LABELS: Record<CalendarEventKind, string> = {
  opening: 'Abertura das inscrições',
  lastDay: 'Último dia de inscrição',
  exam: 'Prova',
};

/** Alarm 9h on the day before, as minutes from the all-day event's midnight start. */
export const DAY_BEFORE_9AM_MINUTES = -15 * 60;

/**
 * Events worth adding for a concurso, from today on: the registration opening (when it is
 * still ahead), the last day to register, and the exam if the user registered and set it.
 */
export function calendarEventsFor(
  concurso: Concurso,
  exam: { registered: boolean; examDate: string | null } | undefined,
  today: Date = new Date()
): ConcursoCalendarEvent[] {
  const { organ } = splitTitle(concurso.title);
  const w = getRegistrationWindow(concurso, today);
  const notes = `${concurso.title}\n${linkKindLabel[concurso.linkKind]}: ${concurso.url}\n\nConfira sempre o edital oficial.`;
  const base = { notes, location: formatPlace(concurso), url: concurso.url };

  const make = (kind: CalendarEventKind, date: Date | null): ConcursoCalendarEvent | null =>
    date ? { ...base, kind, label: LABELS[kind], date, title: `${LABELS[kind]}: ${organ}` } : null;

  const events = [
    w.tone === 'upcoming' ? make('opening', w.starts) : null,
    w.tone !== 'closed' ? make('lastDay', w.ends) : null,
    exam?.registered ? make('exam', parseISODate(exam.examDate)) : null,
  ];

  const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
  return events.filter((e): e is ConcursoCalendarEvent => !!e && e.date.getTime() >= startOfToday);
}

/** All-day bounds: midnight to 23:59 of the same local day. */
export function allDayBounds(date: Date) {
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const end = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59);
  return { start, end };
}
