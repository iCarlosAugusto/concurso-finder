import { CLOSING_WEEK_DAYS } from '@/lib/concursos/filters';
import { formatShortDate, parseISODate } from '@/lib/concursos/format';
import { getRegistrationWindow, type RegistrationWindow } from '@/lib/concursos/status';
import type { Concurso } from '@/lib/concursos/types';
import type { StatusTone } from '@/design-system/tokens/colors';

/** A concurso the user follows. Keeps a snapshot so it survives leaving the public feed. */
export type FollowRecord = {
  concurso: Concurso;
  followedAt: string;
  /** Deadline reminders for this concurso. */
  alert: boolean;
  /** The user said they registered. From then on the exam date is what matters. */
  registered: boolean;
  /** ISO date (YYYY-MM-DD) the user typed in. */
  examDate: string | null;
};

export type ViewRecord = { concurso: Concurso; viewedAt: string };

/** Which reminders fire for concursos with alerts on. */
export type AlertPrefs = {
  opening: boolean;
  threeDaysLeft: boolean;
  lastDay: boolean;
  exam: boolean;
};

export const DEFAULT_ALERT_PREFS: AlertPrefs = {
  opening: true,
  threeDaysLeft: true,
  lastDay: true,
  exam: true,
};

const DAY = 24 * 60 * 60 * 1000;
const WEEKDAYS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];

function startOfDay(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

export function daysUntil(date: Date, today: Date) {
  return Math.round((startOfDay(date).getTime() - startOfDay(today).getTime()) / DAY);
}

/** "terça, 24 nov" */
export function formatWeekdayDate(date: Date) {
  return `${WEEKDAYS[date.getDay()]}, ${formatShortDate(date)}`;
}

/** "na terça, 24 nov", "no sábado, 28 nov" */
export function onWeekday(date: Date) {
  const day = date.getDay();
  return `${day === 0 || day === 6 ? 'no' : 'na'} ${formatWeekdayDate(date)}`;
}

export function toISODate(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export type FollowSection = 'thisWeek' | 'exams' | 'later' | 'ended';

/** Everything a following row needs, derived once. */
export type FollowItem = {
  record: FollowRecord;
  window: RegistrationWindow;
  section: FollowSection;
  /** The date that matters now: exam date if registered, else the registration end. */
  keyDate: Date | null;
  /** Color of the date tile and status line. */
  tone: StatusTone | 'ink';
  /** "Último dia", "Faltam 2 dias", "Prova em 12 dias", "Inscrito, falta a data da prova". */
  statusLine: string;
  /** Longer line for the "Próximo prazo" card: "Termina terça, 24 nov". */
  dateLine: string | null;
};

export function describeFollow(record: FollowRecord, today: Date): FollowItem {
  const window = getRegistrationWindow(record.concurso, today);

  if (record.registered) {
    const exam = parseISODate(record.examDate);
    if (!exam) {
      return {
        record,
        window,
        section: 'later',
        keyDate: null,
        tone: 'ink',
        statusLine: 'Inscrito, falta a data da prova',
        dateLine: null,
      };
    }
    const days = daysUntil(exam, today);
    if (days < 0) {
      return {
        record,
        window,
        section: 'ended',
        keyDate: exam,
        tone: 'closed',
        statusLine: 'Prova realizada',
        dateLine: `Prova ${onWeekday(exam)}`,
      };
    }
    return {
      record,
      window,
      section: 'exams',
      keyDate: exam,
      tone: days === 0 ? 'lastDay' : days <= 3 ? 'closing' : 'upcoming',
      statusLine: days === 0 ? 'Prova hoje' : days === 1 ? 'Prova amanhã' : `Prova em ${days} dias`,
      dateLine: `Prova ${days === 0 ? 'hoje' : onWeekday(exam)}`,
    };
  }

  const ends = window.ends;
  const base = { record, window, keyDate: ends, tone: window.tone } as const;

  switch (window.tone) {
    case 'closed':
      return { ...base, section: 'ended', statusLine: 'Inscrições encerradas', dateLine: null };
    case 'unknown':
      return { ...base, section: 'later', statusLine: 'Prazo no edital', dateLine: null };
    case 'upcoming':
      return {
        ...base,
        keyDate: window.starts,
        section: 'later',
        statusLine: window.label,
        dateLine: window.starts ? `Abre ${onWeekday(window.starts)}` : null,
      };
    default: {
      const days = window.days ?? 0;
      return {
        ...base,
        section: days <= CLOSING_WEEK_DAYS ? 'thisWeek' : 'later',
        statusLine:
          window.tone === 'lastDay' ? 'Último dia' : days === 1 ? 'Falta 1 dia' : `Faltam ${days} dias`,
        dateLine: ends ? `Termina ${days === 0 ? 'hoje' : onWeekday(ends)}` : null,
      };
    }
  }
}

const byKeyDate = (a: FollowItem, b: FollowItem) =>
  (a.keyDate?.getTime() ?? Infinity) - (b.keyDate?.getTime() ?? Infinity);

export function groupFollows(records: FollowRecord[], today: Date) {
  const items = records.map((r) => describeFollow(r, today)).sort(byKeyDate);
  const active = items.filter((i) => i.section !== 'ended');
  return {
    active,
    ended: items.filter((i) => i.section === 'ended'),
    thisWeek: active.filter((i) => i.section === 'thisWeek'),
    exams: active.filter((i) => i.section === 'exams'),
    later: active.filter((i) => i.section === 'later'),
    /** The closest real deadline: a registration end or an exam. */
    next: active.find(
      (i) => i.keyDate && (i.section === 'thisWeek' || i.section === 'exams' || i.window.tone === 'open')
    ),
  };
}
