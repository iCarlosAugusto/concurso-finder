# Store listing — Concursos Finder (pt-BR)

Use this text on **Google Play** (Main store listing → Short description & Full description) and on the **App Store** (Description).

## Short description (Google Play, max 80 chars — 79 chars)

Concursos abertos de diários oficiais, prazos e alertas. App não governamental.

## Full description (Google Play max 4,000 chars — ~2,200 chars)

---
⚠️ AVISO DE ISENÇÃO DE VÍNCULO GOVERNAMENTAL:
O Concursos Finder é um aplicativo independente e privado. Este app NÃO representa nenhuma entidade governamental e NÃO possui vínculo, afiliação, endosso ou autorização de governos, prefeituras, órgãos públicos ou bancas organizadoras. O aplicativo não realiza inscrições nem presta serviços públicos; toda inscrição deve ser feita exclusivamente nos canais oficiais indicados em cada edital.

FONTES OFICIAIS DAS INFORMAÇÕES GOVERNAMENTAIS:
As informações do aplicativo são públicas e extraídas das fontes abaixo. Cada concurso exibido no app mostra o link da publicação ou página de onde foi extraído:
• Diário Oficial da União — Imprensa Nacional: https://www.in.gov.br/leiturajornal
• INLABS — Dados Abertos da Imprensa Nacional: https://inlabs.in.gov.br
• Consulta ao Diário Oficial da União: https://pesquisa.in.gov.br/imprensa/
• Diário Oficial da Cidade de São Paulo: https://diariooficial.prefeitura.sp.gov.br
• Diários Oficiais dos Municípios (Associações Municipais): https://www.diariomunicipal.com.br
• Querido Diário (Open Knowledge Brasil): https://queridodiario.org.br
• Bancas organizadoras (entidades não governamentais): https://www.cebraspe.org.br/concursos/inscricoes-abertas e https://www.ibgpconcursos.com.br

As informações são extraídas automaticamente e podem sofrer retificações. Confira sempre o edital oficial antes de se inscrever.

SOBRE O CONCURSOS FINDER:
Encontre concursos públicos e processos seletivos com inscrições abertas e acompanhe cada prazo em um só lugar.

• Contagem regressiva de inscrições: veja quantos dias faltam para cada seleção encerrar, vagas, remuneração, escolaridade, local e link para a fonte.
• Alertas de novos concursos: escolha os estados de seu interesse e receba notificações quando saírem novas seleções.
• Lembretes de prazo e prova: acompanhe os concursos do seu interesse para receber avisos antes do fim das inscrições e antes da data da prova, ou adicione os prazos ao calendário do celular.
• Busca e filtros rápidos: filtre por estado, remuneração mínima, escolaridade, tipo de seleção e esfera municipal, estadual ou federal.

Sem cadastro, sem login e sem coleta de dados pessoais.
---

## Checklist obrigatório no Google Play Console antes de reenviar

1. **Ficha principal da loja (Crescer → Presença na loja → Ficha principal da loja):**
   Cole a **Breve descrição** e a **Descrição completa** acima (entre os traços `---`) e salve.
2. **Conteúdo do app (Política e programas → Conteúdo do app → Apps governamentais):**
   Confirme que está marcado **"Não"** (o app não é afiliado a uma entidade governamental).
3. **Política de Privacidade pública:**
   Se você publica a Política de Privacidade em uma URL externa (ex.: GitHub Pages ou site próprio), atualize essa página com o novo conteúdo de `legal/politica-de-privacidade.md` para que o revisor também veja o aviso e os links `.gov.br` lá.
4. **Atualize TODAS as faixas ativas com o novo `.aab`:**
   Gere um novo build (`npx eas-cli@latest build --platform android --profile production`) e envie-o não apenas em **Produção**, mas também atualize (ou pause/desative) qualquer faixa de **Teste interno**, **Teste fechado** ou **Teste aberto** que ainda tenha um `.aab` antigo ativo — a Google Play reprova se qualquer faixa ativa ainda contiver a versão anterior.
5. **Resumo da publicação (Publishing overview):**
   Envie todas as alterações juntas para revisão.
