import * as Calendar from 'expo-calendar/legacy';

import { DAY_BEFORE_9AM_MINUTES, allDayBounds, type ConcursoCalendarEvent } from './calendar-events';

export type AddToCalendarResult = 'saved' | 'canceled' | 'done';

/**
 * Opens the system "new event" editor, prefilled. The user picks the calendar and saves,
 * so the app needs no calendar permission. Android can't report whether it was saved.
 */
export async function addToCalendar(event: ConcursoCalendarEvent): Promise<AddToCalendarResult> {
  const { start, end } = allDayBounds(event.date);
  const result = await Calendar.createEventInCalendarAsync({
    title: event.title,
    startDate: start,
    endDate: end,
    allDay: true,
    notes: event.notes,
    location: event.location,
    url: event.url,
    alarms: [{ relativeOffset: DAY_BEFORE_9AM_MINUTES }],
  });
  return result.action === 'saved' ? 'saved' : result.action === 'done' ? 'done' : 'canceled';
}
