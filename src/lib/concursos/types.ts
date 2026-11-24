/** One record from https://willianhonda.github.io/concursos-data/concursos.json */
export type Concurso = {
  id: string;
  /** "Município de Laranjal - Processo Seletivo nº 010/2026" */
  title: string;
  /** Human text, e.g. "Inscrições: 30/11/2026 a 08/12/2026" or "Inscrições: veja o edital". */
  deadline: string;
  /** UF, e.g. "MG". */
  state: string;
  city?: string | null;
  /** "Faixa salarial: R$ 2.000,00 - R$ 2.402,41", "Salário: R$ 2.856,67" or "". */
  salary: string;
  /** "Vagas 12" or "". */
  vacancies: string;
  description: string;
  url: string;
  linkKind: 'orgao' | 'banca' | 'diario' | 'edital';
  kind: 'concurso' | 'processo_seletivo';
  source: 'diario_municipal' | 'querido_diario' | 'dou' | 'banca';
  /** ISO date (YYYY-MM-DD). */
  published: string;
  registrationStarts: string | null;
  registrationEnds: string | null;
  gazetteUrl?: string;
  gazetteName?: string;
  banca: string | null;
  roles?: string[] | null;
  education?: Education[] | null;
  areas?: Area[] | null;
  sphere?: 'municipal' | 'estadual' | 'federal' | null;
};

export type Education = 'fundamental' | 'medio' | 'tecnico' | 'superior';

export type Area =
  | 'educacao'
  | 'saude'
  | 'administrativa'
  | 'operacional'
  | 'assistencia_social'
  | 'seguranca'
  | 'ti'
  | 'engenharia'
  | 'juridica';
