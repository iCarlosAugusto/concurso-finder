import type { Area, Concurso, Education } from './types';

const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

/** Parses "YYYY-MM-DD" as a local calendar date (no timezone shift). */
export function parseISODate(value: string | null | undefined): Date | null {
  if (!value) return null;
  const [y, m, d] = value.split('-').map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
}

/** "30 nov" */
export function formatShortDate(date: Date): string {
  return `${date.getDate()} ${MONTHS[date.getMonth()]}`;
}

/** "30 nov 2026" */
export function formatLongDate(date: Date): string {
  return `${formatShortDate(date)} ${date.getFullYear()}`;
}

/** Splits "Município de Laranjal - Processo Seletivo nº 010/2026" into organ and notice. */
export function splitTitle(title: string): { organ: string; notice: string | null } {
  const index = title.indexOf(' - ');
  if (index === -1) return { organ: title, notice: null };
  return { organ: title.slice(0, index), notice: title.slice(index + 3) };
}

/** "R$ 2.000,00 a R$ 2.402,41" or null. */
export function formatSalary(salary: string): string | null {
  const value = salary.replace(/^(Faixa salarial|Salário|Remuneração):\s*/i, '').trim();
  if (!value) return null;
  return value.replace(' - ', ' a ');
}

/** "12 vagas", "1 vaga" or null. */
export function formatVacancies(vacancies: string): string | null {
  const count = Number(vacancies.replace(/\D/g, ''));
  if (!count) return null;
  return count === 1 ? '1 vaga' : `${count.toLocaleString('pt-BR')} vagas`;
}

export function formatPlace(concurso: Pick<Concurso, 'city' | 'state'>): string {
  return concurso.city ? `${concurso.city}, ${concurso.state}` : concurso.state;
}

export const kindLabel: Record<Concurso['kind'], string> = {
  concurso: 'Concurso público',
  processo_seletivo: 'Processo seletivo',
};

export const educationLabel: Record<Education, string> = {
  fundamental: 'Fundamental',
  medio: 'Médio',
  tecnico: 'Técnico',
  superior: 'Superior',
};

export const areaLabel: Record<Area, string> = {
  educacao: 'Educação',
  saude: 'Saúde',
  administrativa: 'Administrativa',
  operacional: 'Operacional',
  assistencia_social: 'Assistência social',
  seguranca: 'Segurança',
  ti: 'Tecnologia',
  engenharia: 'Engenharia',
  juridica: 'Jurídica',
};

export const linkKindLabel: Record<Concurso['linkKind'], string> = {
  edital: 'Abrir edital',
  banca: 'Abrir site da banca',
  orgao: 'Abrir site do órgão',
  diario: 'Abrir no diário oficial',
};
