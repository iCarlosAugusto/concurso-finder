import { Platform, Share } from 'react-native';

import { APP_INFO } from '@/lib/app-info';

import { parseMaxSalary } from './filters';
import { normalizeSourceUrl, officialSourceOf } from './sources';
import { getRegistrationWindow } from './status';
import type { Concurso } from './types';

const LINK_LABEL: Record<Concurso['linkKind'], string> = {
  edital: 'Edital',
  banca: 'Site da banca',
  orgao: 'Site do órgão',
  diario: 'Diário oficial',
};

/** "15/12" */
function dayMonth(date: Date) {
  return `${String(date.getDate()).padStart(2, '0')}/${String(date.getMonth() + 1).padStart(2, '0')}`;
}

/** "R$ 9.190 a 24.803" or "R$ 2.856": whole reais, the range kept short for chat. */
function compactSalary(salary: string): string | null {
  const values = [...salary.matchAll(/R\$\s*([\d.]+(?:,\d+)?)/g)].map((m) =>
    Math.round(Number(m[1].replace(/\./g, '').replace(',', '.')))
  );
  if (!values.length || !parseMaxSalary(salary)) return null;
  const fmt = (n: number) => n.toLocaleString('pt-BR');
  const min = Math.min(...values);
  const max = Math.max(...values);
  return min === max ? `R$ ${fmt(max)}` : `R$ ${fmt(min)} a ${fmt(max)}`;
}

function deadlineLine(concurso: Concurso, today: Date): string {
  const w = getRegistrationWindow(concurso, today);
  switch (w.tone) {
    case 'unknown':
      return 'inscrições: veja o edital';
    case 'closed':
      return `inscrições encerradas em ${dayMonth(w.ends!)}`;
    case 'upcoming':
      return w.starts
        ? `inscrições de ${dayMonth(w.starts)} a ${dayMonth(w.ends!)}`
        : `inscrições até ${dayMonth(w.ends!)}`;
    case 'lastDay':
      return `hoje é o último dia de inscrição (${dayMonth(w.ends!)})`;
    default:
      return `inscrições até ${dayMonth(w.ends!)}`;
  }
}

/** The text sent to WhatsApp, Telegram, email: what it is, the money, the deadline, the link. */
export function buildShareMessage(concurso: Concurso, today: Date = new Date()): string {
  const salary = compactSalary(concurso.salary);
  const facts = [salary, deadlineLine(concurso, today)].filter(Boolean).join(', ');
  const link = normalizeSourceUrl(concurso.url);
  const source = officialSourceOf(concurso);
  const appLine = `Vi no ${APP_INFO.name}, que ${APP_INFO.tagline}${APP_INFO.url ? `: ${APP_INFO.url}` : '.'}`;

  return [
    concurso.title.replace(' - ', ' – '),
    facts.charAt(0).toUpperCase() + facts.slice(1),
    `${LINK_LABEL[concurso.linkKind]}: ${link}`,
    ...(source.url !== link ? [`Fonte: ${source.url}`] : []),
    '',
    appLine,
  ].join('\n');
}

/**
 * Opens the system share sheet. Web uses the Web Share API when the browser has it and
 * copies the text otherwise. Resolves to what happened, so the screen can confirm a copy.
 */
export async function shareConcurso(concurso: Concurso): Promise<'shared' | 'copied' | 'dismissed'> {
  const message = buildShareMessage(concurso);

  if (Platform.OS === 'web') {
    const nav = globalThis.navigator as Navigator | undefined;
    if (nav?.share) {
      try {
        await nav.share({ title: concurso.title, text: message });
        return 'shared';
      } catch {
        return 'dismissed';
      }
    }
    await nav?.clipboard?.writeText(message);
    return 'copied';
  }

  const result = await Share.share({ message, title: concurso.title }, { dialogTitle: 'Compartilhar concurso' });
  return result.action === Share.sharedAction ? 'shared' : 'dismissed';
}
