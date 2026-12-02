import { linkKindLabel } from './format';
import type { Concurso } from './types';

/** Shown wherever the app presents government information (store policy: Google Play Misleading Claims). */
export const GOVERNMENT_DISCLAIMER =
  'Aviso: o Concursos Finder é um aplicativo independente e não representa nenhuma entidade governamental. Não possui vínculo, afiliação ou autorização de governos, prefeituras, órgãos públicos ou bancas organizadoras, e não realiza inscrições.';

/** Concise notice shown above the fold on the main list screen, paired with a tappable link to the official sources. */
export const GOVERNMENT_NOTICE_SHORT =
  'App independente, sem vínculo governamental. Dados públicos extraídos de diários oficiais (.gov.br) e editais.';

export type OfficialSource = {
  name: string;
  description: string;
  url: string;
  kind: 'gov' | 'gazette';
};

/**
 * The public official portals and gazette repositories the feed is built from.
 * Displayed with full clickable URLs in the Sources sheet and Conta tab.
 */
export const OFFICIAL_SOURCES: OfficialSource[] = [
  {
    name: 'Diário Oficial da União — Imprensa Nacional',
    description: 'Publicações oficiais de órgãos federais',
    url: 'https://www.in.gov.br/leiturajornal',
    kind: 'gov',
  },
  {
    name: 'INLABS — Dados Abertos da Imprensa Nacional',
    description: 'Acervo público oficial do Diário Oficial da União',
    url: 'https://inlabs.in.gov.br',
    kind: 'gov',
  },
  {
    name: 'Portal do Servidor Público Federal — Gov.br',
    description: 'Informações oficiais sobre seleções e carreiras federais',
    url: 'https://www.gov.br/servidor/pt-br',
    kind: 'gov',
  },
  {
    name: 'Concurso Público Nacional Unificado — Gov.br',
    description: 'Ministério da Gestão e da Inovação em Serviços Públicos',
    url: 'https://www.gov.br/gestao/pt-br/concursonacional',
    kind: 'gov',
  },
  {
    name: 'Diários Oficiais dos Municípios',
    description: 'Publicações oficiais das associações estaduais de municípios',
    url: 'https://www.diariomunicipal.com.br',
    kind: 'gazette',
  },
  {
    name: 'Querido Diário (Open Knowledge Brasil)',
    description: 'Repositório aberto de diários oficiais municipais',
    url: 'https://queridodiario.org.br',
    kind: 'gazette',
  },
];

export const GOV_SOURCES = OFFICIAL_SOURCES.filter((s) => s.kind === 'gov');
export const GAZETTE_SOURCES = OFFICIAL_SOURCES.filter((s) => s.kind === 'gazette');

const sourceName: Record<Concurso['source'], string> = {
  dou: 'Diário Oficial da União (Imprensa Nacional)',
  diario_municipal: 'Diário Oficial dos Municípios',
  querido_diario: 'Diário oficial municipal (via Querido Diário)',
  banca: 'Página da banca organizadora',
};

/** Known hosts that safely support HTTPS even when old feed entries use http://. */
const HTTPS_HOSTS = new Set([
  'pesquisa.in.gov.br',
  'www.in.gov.br',
  'in.gov.br',
  'inlabs.in.gov.br',
  'www.gov.br',
  'gov.br',
  'www.diariomunicipal.com.br',
  'diariomunicipal.com.br',
  'queridodiario.ok.org.br',
  'data.queridodiario.ok.org.br',
  'queridodiario.org.br',
]);

/** Upgrades known official hosts from http:// to https:// without breaking HTTP-only small municipal sites. */
export function normalizeSourceUrl(url: string): string {
  const trimmed = url.trim();
  const host = hostOf(trimmed).toLowerCase();
  if (trimmed.startsWith('http://') && HTTPS_HOSTS.has(host)) {
    return `https://${trimmed.slice('http://'.length)}`;
  }
  return trimmed;
}

/** Host without "www.", e.g. "pesquisa.in.gov.br". */
export function hostOf(url: string): string {
  const match = /^[a-z]+:\/\/([^/?#]+)/i.exec(url);
  return (match?.[1] ?? url).replace(/^www\./i, '');
}

/** True when a URL belongs to an official Brazilian public-sector or public university domain. */
export function isOfficialPublicDomain(url: string): boolean {
  const host = hostOf(url).toLowerCase();
  return (
    /\.(gov|jus|leg|mp|def|mil|edu)\.br$/.test(host) ||
    /(^|\.)(uf[a-z]{1,4}|cefet[a-z]*|usp|unicamp|unesp)\.br$/.test(host)
  );
}

/**
 * Accurate label for a concurso's outbound link so third-party forms or banca websites
 * are never mislabeled as "site do órgão".
 */
export function actionLabelFor(concurso: Pick<Concurso, 'linkKind' | 'url'>): string {
  const host = hostOf(concurso.url).toLowerCase();
  if (host === 'forms.gle' || host.endsWith('docs.google.com')) {
    return 'Abrir formulário indicado no edital';
  }
  if (concurso.linkKind === 'orgao' && !isOfficialPublicDomain(concurso.url)) {
    return 'Abrir página da seleção';
  }
  return linkKindLabel[concurso.linkKind];
}

/** The publication a concurso was extracted from: the gazette when known, otherwise its direct link. */
export function officialSourceOf(concurso: Concurso): {
  name: string;
  url: string;
  host: string;
  isGovDomain: boolean;
} {
  const rawUrl = concurso.gazetteUrl || concurso.url;
  const url = normalizeSourceUrl(rawUrl);
  const name = concurso.gazetteUrl
    ? concurso.gazetteName || sourceName[concurso.source]
    : sourceName[concurso.source];
  return { name, url, host: hostOf(url), isGovDomain: isOfficialPublicDomain(url) };
}
