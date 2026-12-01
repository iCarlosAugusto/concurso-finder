import type { Concurso } from './types';

/** Shown wherever the app presents government information (store policy: Google Play Misleading Claims). */
export const GOVERNMENT_DISCLAIMER =
  'O Concursos Finder é um app independente. Não representa nem tem vínculo com o governo, órgãos públicos ou bancas organizadoras, e não realiza inscrições.';

export type OfficialSource = { name: string; description: string; url: string };

/** The public publications the feed is built from, linked from the Conta tab. */
export const OFFICIAL_SOURCES: OfficialSource[] = [
  {
    name: 'Diário Oficial da União',
    description: 'Imprensa Nacional, in.gov.br',
    url: 'https://www.in.gov.br/leiturajornal',
  },
  {
    name: 'Diários oficiais dos municípios',
    description: 'Associações de municípios, diariomunicipal.com.br',
    url: 'https://www.diariomunicipal.com.br',
  },
  {
    name: 'Querido Diário',
    description: 'Diários oficiais municipais, queridodiario.ok.org.br',
    url: 'https://queridodiario.ok.org.br',
  },
];

const sourceName: Record<Concurso['source'], string> = {
  dou: 'Diário Oficial da União',
  diario_municipal: 'Diário oficial do município',
  querido_diario: 'Diário oficial do município',
  banca: 'Site da banca organizadora',
};

/** Host without "www.", e.g. "pesquisa.in.gov.br". */
export function hostOf(url: string): string {
  const match = /^[a-z]+:\/\/([^/?#]+)/i.exec(url);
  return (match?.[1] ?? url).replace(/^www\./, '');
}

/** The official publication a concurso was taken from: the gazette when known, otherwise its own link. */
export function officialSourceOf(concurso: Concurso): { name: string; url: string; host: string } {
  const url = concurso.gazetteUrl || concurso.url;
  const name = concurso.gazetteUrl ? concurso.gazetteName || sourceName[concurso.source] : sourceName[concurso.source];
  return { name, url, host: hostOf(url) };
}
