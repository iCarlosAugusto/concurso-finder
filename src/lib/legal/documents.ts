import { APP_INFO } from '../app-info';

/**
 * The privacy policy and terms of use, shown in the Conta tab and served on the web at
 * /privacidade and /termos (the URLs to give the App Store and Google Play).
 *
 * `{owner}`, `{document}`, `{email}` and `{updatedAt}` are filled from APP_INFO. While a value
 * is missing, the bracketed placeholder shows instead, so nothing gets published half-filled
 * by accident.
 */

export type LegalBlock = { kind: 'p'; text: string } | { kind: 'list'; items: string[] };

export type LegalSection = { heading?: string; blocks: LegalBlock[] };

export type LegalDocument = {
  title: string;
  /** Short title for the navigation header. */
  shortTitle: string;
  sections: LegalSection[];
  /** The closing contact section, which ends with the support e-mail. */
  contact: { heading: string; label: string };
};

const p = (text: string): LegalBlock => ({ kind: 'p', text });
const list = (...items: string[]): LegalBlock => ({ kind: 'list', items });

const placeholders = {
  owner: () => APP_INFO.legal.owner ?? 'Tukanos Apps',
  document: () => APP_INFO.legal.document ?? '47.235.079/0001-01',
  email: () => APP_INFO.supportEmail ?? 'rickfontes007@gmail.com',
  updatedAt: () => APP_INFO.legal.updatedAt ?? '23 de dezembro de 2026',
};

/** Replaces `{owner}`-style tokens with their current values. */
export function fillLegalText(text: string) {
  return text.replace(/\{(owner|document|email|updatedAt)\}/g, (_, key: keyof typeof placeholders) =>
    placeholders[key]()
  );
}

/** True once every value the documents need is filled in. */
export const legalInfoComplete = () =>
  !!(APP_INFO.legal.owner && APP_INFO.legal.document && APP_INFO.legal.updatedAt && APP_INFO.supportEmail);

export const privacyPolicy: LegalDocument = {
  title: 'Política de Privacidade',
  shortTitle: 'Privacidade',
  contact: { heading: '10. Contato', label: 'Dúvidas sobre esta Política ou sobre privacidade:' },
  sections: [
    {
      blocks: [
        p(
          'Esta Política de Privacidade explica como o aplicativo Concursos Finder ("App") trata as informações de quem o utiliza ("você"). O App é disponibilizado por {owner}, {document}, doravante "nós".'
        ),
        p('Ao usar o App, você concorda com esta Política. Se não concordar, não utilize o App.'),
      ],
    },
    {
      heading: '1. Resumo e aviso de não afiliação governamental',
      blocks: [
        p(
          'Aviso importante: o Concursos Finder é um aplicativo independente e não representa nenhuma entidade governamental. Não possuímos vínculo, afiliação ou autorização de governos, prefeituras, órgãos públicos ou bancas organizadoras, e não realizamos inscrições.'
        ),
        list(
          'O App não exige cadastro, login, nome, e-mail ou telefone.',
          'Não coletamos, vendemos nem compartilhamos dados pessoais.',
          'O App não usa ferramentas de publicidade, rastreamento ou análise de uso.',
          'Tudo o que você salva no App (concursos acompanhados, preferências de alerta, histórico) fica guardado apenas no seu aparelho.'
        ),
      ],
    },
    {
      heading: '2. Informações armazenadas no seu aparelho',
      blocks: [
        p('Para funcionar, o App guarda localmente, no armazenamento interno do seu celular:'),
        list(
          'os concursos que você escolhe acompanhar;',
          'se você marcou "Já me inscrevi" e a data da prova que informou;',
          'os concursos vistos recentemente;',
          'suas preferências de alerta, como os estados escolhidos e os tipos de aviso ligados;',
          'a lista de concursos já verificados, para avisar apenas sobre os novos.'
        ),
        p(
          'Essas informações não são enviadas para nós nem para terceiros. Você pode apagá-las a qualquer momento removendo os concursos acompanhados no App ou desinstalando o App.'
        ),
      ],
    },
    {
      heading: '3. Conexão com a internet',
      blocks: [
        p(
          'O App baixa periodicamente uma lista pública de concursos, hospedada em um serviço de terceiros (GitHub Pages). Essa consulta apenas recebe dados e não envia nenhuma informação sua. Como em qualquer acesso à internet, o servidor que hospeda a lista pode registrar dados técnicos da conexão, como endereço IP e data e hora do acesso, conforme a política de privacidade do próprio provedor. Não temos acesso a esses registros.'
        ),
        p(
          'Os dados dos concursos vêm de publicações oficiais, repositórios públicos abertos e páginas de bancas organizadoras, sem relação com dados pessoais de usuários, incluindo:'
        ),
        list(
          'Diário Oficial da União — Imprensa Nacional: https://www.in.gov.br/leiturajornal',
          'INLABS — Dados Abertos da Imprensa Nacional: https://inlabs.in.gov.br',
          'Consulta ao Diário Oficial da União: https://pesquisa.in.gov.br/imprensa/',
          'Diário Oficial da Cidade de São Paulo: https://diariooficial.prefeitura.sp.gov.br',
          'Diários Oficiais dos Municípios: https://www.diariomunicipal.com.br',
          'Querido Diário (Open Knowledge Brasil): https://queridodiario.org.br',
          'Bancas organizadoras (entidades não governamentais): Cebraspe, https://www.cebraspe.org.br/concursos/inscricoes-abertas, e IBGP, https://www.ibgpconcursos.com.br'
        ),
      ],
    },
    {
      heading: '4. Permissões do aparelho',
      blocks: [
        p('O App pode pedir as permissões abaixo. Todas são opcionais, e o App continua funcionando se você recusar.'),
        list(
          'Notificações: para avisar sobre prazos dos concursos que você acompanha e sobre concursos novos nos estados que você escolheu. Os avisos são criados no próprio aparelho, sem servidor de notificações.',
          'Atualização em segundo plano: para conferir a lista de concursos algumas vezes por dia, mesmo com o App fechado, e avisar quando sair concurso novo.',
          'Calendário: ao tocar em "Adicionar ao calendário", o App abre a tela do sistema com o evento já preenchido. Você decide se salva. O App não lê os eventos da sua agenda.'
        ),
        p('Você pode mudar essas permissões a qualquer momento nos ajustes do aparelho.'),
      ],
    },
    {
      heading: '5. Recursos do sistema e de terceiros',
      blocks: [
        p(
          'Alguns recursos usam funções do próprio sistema operacional ou de outros aplicativos, que têm suas próprias políticas de privacidade:'
        ),
        list(
          'Compartilhar: abre a tela de compartilhamento do sistema. Você escolhe com quem e por qual app compartilha.',
          'Enviar sugestão ou problema: abre o seu app de e-mail com uma mensagem pronta, que inclui a versão do App e do sistema operacional. Só recebemos o e-mail se você decidir enviá-lo, e usaremos o conteúdo apenas para responder e melhorar o App.',
          'Avaliar o app: usa a janela de avaliação da App Store ou da Google Play.',
          'Abrir edital ou site da banca: abre páginas de terceiros no navegador. Não somos responsáveis pelas práticas de privacidade desses sites.'
        ),
      ],
    },
    {
      heading: '6. Crianças e adolescentes',
      blocks: [
        p(
          'O App não é direcionado a menores de 13 anos e não coleta dados de nenhum usuário, incluindo crianças e adolescentes.'
        ),
      ],
    },
    {
      heading: '7. Seus direitos (LGPD)',
      blocks: [
        p(
          'A Lei Geral de Proteção de Dados (Lei nº 13.709/2018) garante a você direitos como confirmação, acesso, correção e eliminação de dados pessoais. Como não coletamos dados pessoais, não mantemos informações suas em nossos sistemas. Se você nos enviar um e-mail, pode pedir a exclusão dessa mensagem a qualquer momento pelo contato abaixo.'
        ),
      ],
    },
    {
      heading: '8. Segurança',
      blocks: [
        p(
          'As informações do App ficam no armazenamento do seu aparelho, protegidas pelos mecanismos de segurança do sistema operacional. Recomendamos manter o aparelho com bloqueio de tela e o sistema atualizado.'
        ),
      ],
    },
    {
      heading: '9. Alterações nesta Política',
      blocks: [
        p(
          'Podemos atualizar esta Política quando o App mudar, por exemplo, se passarmos a oferecer assinatura ou contas de usuário. A versão em vigor estará sempre neste endereço, com a data da última atualização. Se houver mudança relevante na forma como tratamos dados, avisaremos no App antes de ela valer.'
        ),
      ],
    },
  ],
};

export const termsOfUse: LegalDocument = {
  title: 'Termos de Uso',
  shortTitle: 'Termos de uso',
  contact: { heading: '12. Contato', label: 'Dúvidas, sugestões ou problemas:' },
  sections: [
    {
      blocks: [
        p(
          'Estes Termos de Uso regulam o uso do aplicativo Concursos Finder ("App"), disponibilizado por {owner}, {document} ("nós"). Ao baixar ou usar o App, você ("usuário") concorda com estes Termos e com a nossa Política de Privacidade. Se não concordar, não utilize o App.'
        ),
      ],
    },
    {
      heading: '1. O que o App faz',
      blocks: [
        p(
          'O App reúne informações públicas sobre concursos públicos e processos seletivos no Brasil e ajuda você a acompanhar prazos de inscrição. Entre os recursos estão:'
        ),
        list(
          'lista de concursos com filtros por estado, salário, tipo e esfera;',
          'contagem regressiva do período de inscrição;',
          'acompanhamento de concursos e lembretes de prazo;',
          'alertas de concursos novos nos estados escolhidos;',
          'atalho para adicionar prazos ao calendário do aparelho.'
        ),
      ],
    },
    {
      heading: '2. Origem das informações e ausência de vínculo governamental',
      blocks: [
        p(
          'O App não representa nenhuma entidade governamental, não é um serviço oficial e não possui vínculo, afiliação ou autorização de governos, prefeituras, órgãos públicos ou bancas organizadoras. O App não realiza inscrições.'
        ),
        p(
          'As informações dos concursos são extraídas automaticamente de fontes oficiais e públicas, incluindo:'
        ),
        list(
          'Diário Oficial da União — Imprensa Nacional: https://www.in.gov.br/leiturajornal',
          'INLABS — Dados Abertos da Imprensa Nacional: https://inlabs.in.gov.br',
          'Consulta ao Diário Oficial da União: https://pesquisa.in.gov.br/imprensa/',
          'Diário Oficial da Cidade de São Paulo: https://diariooficial.prefeitura.sp.gov.br',
          'Diários Oficiais dos Municípios: https://www.diariomunicipal.com.br',
          'Querido Diário (Open Knowledge Brasil): https://queridodiario.org.br',
          'Bancas organizadoras (entidades não governamentais): Cebraspe, https://www.cebraspe.org.br/concursos/inscricoes-abertas, e IBGP, https://www.ibgpconcursos.com.br',
          'Editais publicados nos portais oficiais dos órgãos públicos (domínios .gov.br, .edu.br, .jus.br, .leg.br) e das bancas organizadoras.'
        ),
        p(
          'As informações podem conter erros, estar incompletas ou desatualizadas, ou mudar depois de publicadas, por exemplo, com retificações e prorrogações de edital. O App é uma ferramenta de apoio e não substitui o edital. Antes de se inscrever, pagar taxas ou tomar qualquer decisão, confira sempre a publicação oficial vinculada em cada concurso.'
        ),
      ],
    },
    {
      heading: '3. Notificações e lembretes',
      blocks: [
        p(
          'Os avisos dependem das permissões e das configurações do seu aparelho, como notificações, atualização em segundo plano e modo de economia de bateria, e da disponibilidade da internet e das fontes de dados. Por isso, não garantimos que todo aviso será entregue nem que chegará no horário previsto. A responsabilidade de acompanhar os prazos é do usuário.'
        ),
      ],
    },
    {
      heading: '4. Uso permitido',
      blocks: [
        p('Você se compromete a usar o App apenas para fins pessoais e lícitos. Não é permitido:'),
        list(
          'copiar, modificar, distribuir, vender ou explorar comercialmente o App ou parte dele sem nossa autorização;',
          'tentar acessar o código-fonte, fazer engenharia reversa ou contornar mecanismos de segurança, exceto quando a lei permitir;',
          'usar o App de forma que prejudique seu funcionamento ou o de serviços de terceiros.'
        ),
      ],
    },
    {
      heading: '5. Propriedade intelectual',
      blocks: [
        p(
          'O nome, a marca, o design e o código do App pertencem a nós ou a nossos licenciadores. As informações sobre concursos são públicas e pertencem aos respectivos órgãos. Estes Termos concedem a você uma licença pessoal, gratuita, não exclusiva e intransferível para usar o App no seu aparelho.'
        ),
      ],
    },
    {
      heading: '6. Planos e recursos pagos',
      blocks: [
        p(
          'O App pode oferecer, agora ou no futuro, um plano pago (Premium) com recursos adicionais. Se oferecido, preços, cobrança, renovação e cancelamento seguirão as regras da App Store ou da Google Play, informadas antes da compra. Pedidos de reembolso devem ser feitos pela loja em que a compra foi realizada.'
        ),
      ],
    },
    {
      heading: '7. Links de terceiros',
      blocks: [
        p(
          'O App pode abrir editais, sites de bancas e outras páginas de terceiros. Não controlamos esses sites e não somos responsáveis pelo seu conteúdo, disponibilidade ou práticas de privacidade.'
        ),
      ],
    },
    {
      heading: '8. Disponibilidade e alterações do App',
      blocks: [
        p(
          'Podemos alterar, suspender ou encerrar o App, ou qualquer recurso dele, a qualquer momento, inclusive para manutenção. Também podemos interromper o acesso de quem violar estes Termos.'
        ),
      ],
    },
    {
      heading: '9. Limitação de responsabilidade',
      blocks: [
        p(
          'O App é fornecido "no estado em que se encontra". Na extensão máxima permitida pela lei, não nos responsabilizamos por perdas decorrentes de informações incorretas ou desatualizadas, de avisos não entregues, de prazos perdidos, de inscrições não realizadas ou de indisponibilidade do App ou das fontes de dados. Nada nestes Termos limita direitos garantidos ao consumidor pela legislação brasileira, incluindo o Código de Defesa do Consumidor.'
        ),
      ],
    },
    {
      heading: '10. Alterações destes Termos',
      blocks: [
        p(
          'Podemos atualizar estes Termos. A versão em vigor estará sempre neste endereço, com a data da última atualização. Se a mudança for relevante, avisaremos no App. Continuar usando o App depois da atualização significa que você concorda com a nova versão.'
        ),
      ],
    },
    {
      heading: '11. Lei aplicável e foro',
      blocks: [
        p(
          'Estes Termos são regidos pelas leis do Brasil. Fica eleito o foro do domicílio do usuário para resolver eventuais conflitos.'
        ),
      ],
    },
  ],
};
