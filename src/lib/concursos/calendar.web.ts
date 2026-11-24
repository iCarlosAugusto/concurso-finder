import type { ConcursoCalendarEvent } from './calendar-events';
import type { AddToCalendarResult } from './calendar';

const pad = (n: number) => String(n).padStart(2, '0');
const icsDate = (d: Date) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
const escape = (text: string) =>
  text.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');

/** Web preview: downloads an .ics file the browser or OS can open in its calendar. */
export async function addToCalendar(event: ConcursoCalendarEvent): Promise<AddToCalendarResult> {
  const next = new Date(event.date);
  next.setDate(next.getDate() + 1);
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Concursos//PT-BR',
    'BEGIN:VEVENT',
    `UID:${icsDate(event.date)}-${event.kind}-${Math.random().toString(36).slice(2)}`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '')}`,
    `DTSTART;VALUE=DATE:${icsDate(event.date)}`,
    `DTEND;VALUE=DATE:${icsDate(next)}`,
    `SUMMARY:${escape(event.title)}`,
    `DESCRIPTION:${escape(event.notes)}`,
    `LOCATION:${escape(event.location)}`,
    `URL:${event.url}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    'TRIGGER:-PT15H',
    `DESCRIPTION:${escape(event.title)}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = href;
  a.download = `${event.kind}.ics`;
  a.click();
  URL.revokeObjectURL(href);
  return 'done';
}

export type { AddToCalendarResult };
