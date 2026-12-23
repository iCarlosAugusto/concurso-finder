# Design system: Concursos

Guia de design do app. Explica as decisões, os tokens e como usar cada componente.
O código mora em `src/design-system/` e os componentes de domínio em `src/components/concurso/`.
Para ver tudo funcionando, abra a aba **Componentes** do app. Ela tem um seletor para comparar o visual de iOS e Android.

---

## 1. O produto

**Para quem:** quem estuda para concursos públicos e processos seletivos e precisa saber onde há inscrições abertas e quando elas encerram.

**O trabalho principal da interface:** mostrar **quanto tempo falta** para cada inscrição. Os dados ([concursos.json](https://willianhonda.github.io/concursos-data/concursos.json)) vêm de diários oficiais e trazem órgão, edital, cidade/UF, salário, vagas, escolaridade, áreas e as datas de inscrição (`registrationStarts`, `registrationEnds`). Mais da metade dos registros não tem data e diz só "veja o edital". O design trata esse caso como um estado próprio, não como erro.

## 2. Princípios

1. **Nativo primeiro.** No iPhone o app segue o iOS e no Android segue o Material 3: fontes, tamanhos, cantos, feedback de toque, sheets, listas e abas. A marca aparece na cor, não em uma "pele" própria.
2. **O prazo é o protagonista.** A *janela de inscrição* (seção 6) é o único elemento expressivo do app. Todo o resto fica quieto e disciplinado.
3. **Cor só quando significa algo.** A tinta violeta é a cor da marca. Verde, âmbar, vermelho e cinza aparecem **apenas** para indicar a situação do prazo.
4. **O texto sempre diz.** Cor e ícone reforçam, mas nunca são o único sinal ("Encerra em 2 dias", não só um ponto vermelho).
5. **Ação clara.** Um botão preenchido por tela ou sheet. O rótulo diz o que acontece ("Acompanhar concurso", "Abrir edital").

## 3. Cor

### Conceito: tinta de carimbo

A cor da marca vem da tinta violeta das almofadas de carimbo usadas em documentos públicos no Brasil: protocolos, editais, "recebido em". É o mundo do usuário, e ela foge do azul institucional genérico.

| Token | Claro | Escuro | Uso |
|---|---|---|---|
| `ink` | `#4A2FA0` | `#BBA9FF` | Ação principal, seleção, links, abas ativas |
| `onInk` | `#FFFFFF` | `#21115A` | Texto sobre `ink` |
| `inkContainer` | `#E9E3FF` (iOS) / `#E8DEF8` (Android) | `#3A2B80` / `#4A4458` | Botão tonal, chip selecionado (Android) |
| `danger` | `#C62828` | `#FF8A80` | Ações destrutivas |

### Neutros por plataforma

Os neutros copiam a paleta de cada sistema, e é isso que faz as telas parecerem nativas.

| Token | iOS (claro / escuro) | Android (claro / escuro) |
|---|---|---|
| `background` | `#F2F2F7` / `#000000` (systemGroupedBackground) | `#FDF7FF` / `#141218` (surface) |
| `surface` | `#FFFFFF` / `#1C1C1E` | `#F7F2FA` / `#1D1B20` (surfaceContainerLow) |
| `surfaceRaised` | `#F7F7FA` / `#2C2C2E` | `#ECE6F0` / `#2B2930` (surfaceContainerHigh) |
| `fill` | `rgba(118,118,128,.12)` / `.24` | `#ECE6F0` / `#2B2930` |
| `text` | `#000` / `#FFF` (label) | `#1D1B20` / `#E6E0E9` (onSurface) |
| `textSecondary` | `rgba(60,60,67,.6)` / `rgba(235,235,245,.6)` | `#49454F` / `#CAC4D0` |
| `separator` | `rgba(60,60,67,.29)` / `rgba(84,84,88,.65)` | `#CAC4D0` / `#49454F` |
| `outline` | igual a `separator` | `#79747E` / `#948F99` |

### Cores de status (prazo)

Cada status tem três tons: `fg` (texto), `bg` (fundo suave) e `solid` (trilha e ponto).

| Status | Quando | `fg` claro | `solid` claro |
|---|---|---|---|
| `open` | Inscrições abertas, mais de 3 dias | `#17693F` | `#1F8A53` |
| `closing` | Faltam 1 a 3 dias | `#8A4B00` | `#D27A0A` |
| `lastDay` | Hoje é o último dia | `#B3261E` | `#D93A2F` |
| `upcoming` | Ainda vai abrir | `#4A2FA0` | `#6A4FD0` |
| `closed` | Já encerrou | `#5E5B66` | `#9C99A5` |
| `unknown` | Sem data ("veja o edital") | `#5E5B66` | `#9C99A5` |

O limite de "encerra em breve" é `CLOSING_SOON_DAYS = 3`, em `src/lib/concursos/status.ts`.

## 4. Tipografia

A fonte do sistema em cada plataforma: **SF Pro** no iOS e **Roboto** no Android, nas escalas oficiais (Dynamic Type "Large" e escala do Material 3). Os nomes das variantes são os mesmos nas duas plataformas.

| Variante | iOS | Android | Uso |
|---|---|---|---|
| `largeTitle` | 34/41 bold | 32/40 | Título grande de tela (o header nativo já faz isso) |
| `title1` | 28/34 bold | 28/36 | Raro: telas de boas-vindas |
| `title2` | 22/28 bold | 22/28 | Título de sheet no Android |
| `title3` | 20/25 semibold | 18/24 medium | Títulos de seção, estado vazio |
| `headline` | 17/22 semibold | 16/24 medium | Nome do órgão no card, título de sheet no iOS |
| `body` | 17/22 | 16/24 | Texto e linhas de lista |
| `callout` | 16/21 | 15/22 | Texto de apoio maior |
| `subheadline` | 15/20 | 14/20 | Edital, subtítulos |
| `footnote` | 13/18 | 12/16 | Fatos do card, rodapés de seção |
| `caption` | 12/16 | 11/16 | Datas da trilha |
| `label` | 13/18 semibold | 14/20 medium | Rótulos de controle, cabeçalho de seção no Android |
| `numeral` | 44/48 SF Pro Rounded | 44/48 Roboto Condensed | **Só** a contagem regressiva |

Regras:
- Datas, contagens e dinheiro usam algarismos tabulares (`tabular`), para os números não "dançarem".
- O texto acompanha o tamanho de fonte do sistema. Estilos de display limitam o crescimento a 1,4× e os demais a 2×.
- Sem CAIXA ALTA em rótulos. Tudo em sentence case.
- Uma ênfase por bloco: peso **ou** cor, nunca os dois para destacar uma palavra.

## 5. Espaço, forma e movimento

**Espaçamento** (grade de 4 pt): `xxs 2 · xs 4 · sm 8 · md 12 · lg 16 · xl 20 · xxl 24 · xxxl 32 · huge 48`. Margem lateral de tela (`gutter`): 16.

**Raios**

| Token | iOS | Android |
|---|---|---|
| `sm` | 8 | 8 (chips M3) |
| `md` | 10 | 12 |
| `card` | 20 | 16 |
| `sheet` | 32 | 28 |
| `full` | cápsula | cápsula |

**Alturas e toque**: área mínima de toque de 44 pt (iOS) e 48 dp (Android). Controles menores ganham `hitSlop` automático. Botões: `sm 32 · md 44/40 · lg 50/56`. Linhas de lista: `44/60` (iOS) e `56/72` (Android).

**Movimento**
- iOS: molas criticamente amortecidas, sem quicar.
- Android: curvas *emphasized* do Material 3 (entrada 400 ms, saída 250 ms).
- Só existe um movimento que não vem do usuário: a trilha do prazo se preenche ao aparecer (600 ms).
- Todo componente animado respeita "Reduzir movimento" (`useReducedMotion`).

**Háptico** (`haptics`): `selection` ao trocar filtro, chip ou segmento; `impact` no botão principal e ao arrastar um sheet até fechar; `success` ao acompanhar um concurso.

## 6. Elemento assinatura: a janela de inscrição

`DeadlineTrack` (`src/components/concurso/deadline-track.tsx`) desenha o período de inscrição como uma trilha que vai da data de abertura à de encerramento. A parte preenchida é o tempo que já passou, e o marcador é **hoje**.

- `variant="compact"`: trilha fina de 4 pt com as duas datas. Vai nos cards.
- `variant="full"`: soma o numeral grande ("4 dias para encerrar", "Hoje é o último dia"). Vai no detalhe.
- Sem datas: mostra "O período de inscrição está no edital" em vez da trilha.
- Leitores de tela ouvem uma frase completa, como "4 dias para encerrar. Inscrições até 28 nov".

A regra que gera o status, os textos e o progresso fica em `getRegistrationWindow()` (`src/lib/concursos/status.ts`). Componentes não calculam datas por conta própria.

## 7. Componentes

Importe tudo de `@/design-system`.

| Componente | iOS | Android | Regras de uso |
|---|---|---|---|
| `Text` | Dynamic Type | Escala M3 | Sempre com `variant`; cor por token (`color`) ou `tint` para status |
| `Icon` | SF Symbols | Material Symbols | Use nomes semânticos (`icons` em `icon.tsx`). Decorativo por padrão |
| `Button` | Cápsula; escurece ao tocar | Cápsula M3 com ripple | `filled` (1 por tela), `tonal`, `outlined` (no iOS vira botão cinza "bordered"), `plain`. Aceita `loading`, `destructive`, `block` e ícone |
| `IconButton` | Glifo, ou círculo cinza (fechar) | Ícone 24 dp com ripple sem borda | `accessibilityLabel` obrigatório. Com `selected` vira botão alternável (acompanhar) |
| `Chip` / `ChipRow` / `ChipGroup` | Cápsula cinza; selecionado fica violeta | Filter chip M3: contorno, tonal com ✓ | `selected` liga e desliga; `menu` abre um sheet de opções; `count` mostra quantos estão ativos. `variant="tile"` vira um quadrado para siglas (UFs). `locked` mostra um cadeado para opções do plano Premium. `ChipRow` rola na horizontal; `ChipGroup` quebra linha (painéis de filtro) |
| `StepSlider` | Trilha fina cinza, polegar branco com sombra | Slider M3: trilha ativa violeta, pontos de parada | Valores com paradas fixas (salário mínimo). Vibra a cada parada e no leitor de tela ajusta uma parada por vez |
| `StatusBadge` | Cápsula | Canto 8 dp | Sempre com o texto do status |
| `Card` | Branco sobre fundo agrupado, sem sombra | Filled card M3 | Um item por card. Com `onPress`, o card inteiro é tocável |
| `ListSection` + `ListItem` | Inset grouped, separadores, ícone em quadradinho colorido | Lista M3 sem separador, cabeçalho em violeta | `value` à direita, `navigates` (chevron no iOS), `checked` (escolha), `trailing` (switch), `destructive` |
| `SegmentedControl` | UISegmentedControl com polegar deslizante | Segmented buttons M3 com ✓ | 2 a 4 opções que trocam a visão do mesmo conteúdo |
| `SearchField` | Campo cinza com lupa e botão de limpar | Search bar M3 de 56 dp | O placeholder diz o que dá para buscar |
| `Toggle` | Switch do sistema (verde) | Switch tingido de violeta | Ação imediata, sem botão "salvar" |
| `BottomSheet` | Grabber, título centralizado, botão fechar redondo, fundo agrupado | Alça de arrasto, cantos de 28 dp, scrim, título à esquerda | Fecha ao arrastar o cabeçalho, tocar fora, no botão fechar ou no voltar do Android. `detent="fit"` ou `"large"`. Ações fixas em `footer`. `headerAction` ("Limpar") fica à esquerda do título no iOS e no fim da linha do título no Android |
| `EmptyState` | — | — | Diz o que aconteceu e oferece a próxima ação |
| `Divider` | Linha fina com recuo | — | Raro. Listas já desenham os próprios separadores |

Componentes de domínio (`src/components/concurso/`):
- `ConcursoCard`: status, órgão, edital, fatos (local, vagas, salário), trilha compacta e botão de acompanhar.
- `ConcursoDetailScreen` (`concurso-detail.tsx`): tela de detalhe com a trilha completa, as ações "Abrir edital" e "Acompanhar concurso", "Minha inscrição" (já me inscrevi e data da prova), avisos e dados do concurso.
- `use-concurso-actions.ts`: `useOpenConcurso` (abre o detalhe e registra como visto), `useConcurso(id)` e `useToggleFollow` (respeita o limite do plano grátis e confirma antes de apagar uma inscrição).
- `DeadlineTrack`: ver seção 6.
- `FilterSheet` / `SortSheet`: o painel de filtros e a ordenação (seção 7.1).

### 7.1 Filtros

O painel abre pelo chip **Filtros** da lista, que mostra quantos grupos estão ativos. Os filtros valem na hora: a lista atrás do sheet já muda, e o botão do rodapé diz quantos concursos sobraram ("Mostrar 12 concursos"). **Limpar** volta tudo ao padrão. A regra fica em `src/lib/concursos/filters.ts` (`applyFilters`).

| Seção | Opções | Regra |
|---|---|---|
| Inscrições | Abertas · Abrem em breve · Encerram em 7 dias · Incluir encerradas | As três primeiras se somam (vale qualquer uma). Sem nenhuma marcada, aparece tudo que não encerrou, inclusive os sem data. Encerradas só aparecem com "Incluir encerradas" |
| Tipo e esfera | Concurso público · Processo seletivo; Municipal · Estadual · Federal | Quando o registro não traz `sphere`, a esfera vem da fonte: Querido Diário e diários municipais → municipal; DOU → federal |
| Estado | 11 UFs mais comuns + "Ver todos os 27 estados" | Concursos nacionais (sem UF) aparecem com qualquer estado |
| Salário a partir de | Qualquer, R$ 2, 3, 4, 5, 7, 10, 15 e 20 mil | Compara com o maior valor da faixa salarial. Sem salário informado, o concurso sai quando há um mínimo |
| Escolaridade | Fundamental · Médio · Técnico · Superior | Basta um cargo com o nível |
| Área do cargo (Premium) | Saúde, Educação, Tecnologia, Jurídica, Segurança, Engenharia, Administrativa, Assistência social, Operacional | Bloqueado fora do Premium (`PLAN.isPremium` em `src/lib/plan.ts`). Tocar abre a explicação do Premium |
| Ordenar por | Prazo mais próximo · Publicados mais recentemente · Maior salário · Mais vagas | Valores desconhecidos vão para o fim; empates seguem o prazo |

Atalhos na lista: os chips **Abertas**, **Encerram em 7 dias** e **Acompanhando** e o chip de ordenação, que abre um sheet só com a ordem.

### Navegação

- Abas nativas (`NativeTabs` do expo-router): a barra Liquid Glass no iOS e a navigation bar M3 no Android.
- Cada aba tem um `Stack` nativo (`src/components/screen-stack.tsx`). No iOS o título é grande e recolhe ao rolar; no Android é uma top app bar plana.
- O detalhe de um concurso é uma **tela** empilhada na aba atual, não um sheet. A rota `src/app/(concursos,acompanhando)/concurso/[id].tsx` é compartilhada pelas duas abas, e a navegação interna mantém a aba em que o usuário está.
- Filtros, ordenação, avisos e a explicação do Premium abrem em bottom sheet, para o usuário não perder o lugar na lista.

### 7.2 Acompanhando

A segunda aba reúne os concursos que o usuário acompanha. A regra fica em `src/lib/following/model.ts` (`groupFollows`) e o estado em `src/lib/following/store.tsx`, salvo no aparelho com AsyncStorage.

- **Título e resumo**: "5 concursos e 5 alertas ligados". O sino no cabeçalho abre o sheet **Avisos**, que escolhe quais lembretes chegam (abertura, 3 dias antes, último dia, 7 dias e 1 dia antes da prova).
- **Próximo prazo**: um card tingido com a cor do status mostra o prazo mais próximo (fim de inscrição ou prova), com a trilha e o botão "Ver detalhes".
- **Ativos / Encerrados**: controle segmentado com a contagem de cada lado.
- **Seções**: "Encerram esta semana" (até 7 dias), "Próximas provas" (inscrito com data) e "Mais adiante" (o resto). Cada linha tem um bloco de calendário com a data que importa (ou "?" sem data), o órgão, o edital, uma linha de status ("Último dia", "Faltam 2 dias", "Prova em 12 dias", "Inscrito, falta a data da prova", "Prazo no edital") e o sino do concurso.
- **Compartilhar**: o botão no cabeçalho do detalhe abre a folha de compartilhamento do sistema com título, salário, prazo, link do edital e uma linha sobre o app (`src/lib/concursos/share.ts`; nome e link do app em `src/lib/app-info.ts`).
- **Calendário**: a seção "Calendário" do detalhe adiciona ao calendário do aparelho a abertura das inscrições (se ainda vai abrir), o último dia de inscrição e a prova (se informada). Usa `createEventInCalendarAsync` de `expo-calendar/legacy`, que abre o editor de evento do próprio sistema, já preenchido, sem pedir permissão de calendário. O evento ocupa o dia inteiro e tem lembrete na véspera às 9h. No web, baixa um arquivo `.ics` (`src/lib/concursos/calendar*.ts`).
- **Inscrição**: no detalhe, "Já me inscrevi" e "Data da prova". Depois de marcar a inscrição, a data que importa passa a ser a da prova.
- **Plano grátis**: até 5 concursos (`PLAN.freeFollowLimit`). A barra fica âmbar no limite, e acompanhar mais um abre a explicação do Premium.
- **Vistos recentemente**: carrossel dos concursos abertos; no plano grátis guarda 7 dias.
- **Lembretes**: notificações locais agendadas às 9h (`src/lib/following/reminders.ts`). A permissão é pedida ao acompanhar o primeiro concurso ou ligar um sino. Se negada, o sheet Avisos leva aos ajustes do aparelho. Não há lembretes no web. Os lembretes são refeitos a cada mudança e a cada volta ao app, um por vez, com identificador fixo e no máximo 60 (o iOS guarda 64). Sem data de inscrição na publicação, não há lembrete.

### 7.3 Conta

Terceira aba (`src/app/(conta)/conta.tsx`, tela em `src/components/account/account-screen.tsx`).

- **Premium**: card em `inkContainer` com o resumo dos benefícios e o botão "Ver o Premium", que abre a explicação do plano.
- **Sobre**: "Indicar o app a um amigo" (folha de compartilhamento), "Enviar sugestão ou problema" (app de e-mail com versão e sistema já no texto), "Política de privacidade" (navegador do app) e "Avaliar o app" (pedido de avaliação do sistema via `expo-store-review`; se o sistema não mostrar, abre a página da loja). As ações ficam em `src/lib/account.ts`.
- **Links**: e-mail de suporte, política de privacidade e páginas das lojas ficam em `src/lib/app-info.ts`. Enquanto faltarem, a linha some no app publicado e aparece com "Falta configurar" em desenvolvimento.
- **Fontes e versão**: aviso de que os dados vêm dos diários oficiais e que o app não tem vínculo com órgãos públicos, e a versão do `app.json`.
- **Alertas** (`src/app/(conta)/alertas.tsx`): liga o aviso de **novos concursos** e escolhe os estados (sem estado marcado vale o país inteiro; concursos nacionais avisam em qualquer estado). Na mesma tela ficam os avisos de prazo dos concursos acompanhados.

#### Verificação em segundo plano

- `src/lib/new-concursos/task.ts` define a tarefa com `expo-task-manager` no escopo global (importada no `app/_layout.tsx`) e a registra com `expo-background-task` a cada 6 horas, no mínimo. O feed muda uma vez por dia; no iOS quem decide o horário real é o sistema.
- `check.ts` baixa o feed, compara com os ids já vistos (AsyncStorage), filtra pelo perfil (`profile.ts`, também no AsyncStorage, porque em segundo plano não há React) e mostra **uma** notificação local por verificação: "Novo concurso em GO" ou "3 concursos novos (GO)".
- Ao ligar o alerta, o feed atual é marcado como visto, para só avisar o que for publicado depois.
- A mesma verificação roda ao abrir o app, no máximo uma vez por hora: no iOS o sistema decide quando a tarefa em segundo plano roda, e ela para se o usuário encerrar o app.
- Tocar na notificação abre o concurso (ou a lista, quando são vários) pelo `NotificationRouter`. Os lembretes de prazo também abrem o concurso.
- Em desenvolvimento, a tela Alertas tem "Simular concurso novo", "Verificar agora" e "Rodar a tarefa em segundo plano" para testar.
- Limites: intervalo mínimo de 15 minutos; o iOS não roda tarefas no simulador nem depois de o usuário fechar o app à força; no Android alguns fabricantes matam tarefas em segundo plano. O push do Firebase (seção do scraper) pode usar a mesma `checkNewConcursos()`.

Cada aba fixa sua tela inicial com `unstable_settings.anchor` no `_layout.tsx`, para a rota compartilhada `concurso/[id]` nunca virar a primeira tela da pilha.

## 8. Escrita

- Português do Brasil, sentence case, voz ativa, sem jargão de sistema ("Acompanhar", não "Favoritar item").
- Um mesmo nome em todo o fluxo: o botão "Acompanhar concurso" muda para "Acompanhando", e o filtro se chama "Acompanhando".
- Prazos sempre relativos e concretos: "Encerra amanhã", "Abre em 6 dias", "Último dia".
- Erros dizem o que houve e como resolver: "Não foi possível carregar os concursos. Verifique sua conexão e tente de novo."
- Dados extraídos automaticamente sempre levam o aviso "Confira sempre o edital oficial."

## 9. Acessibilidade

- Contraste: todos os pares de marca e de status passam de 4,5:1 (AA) nos dois temas (status de 5,3 a 8,3; `onInk` sobre `ink` 9,5 no claro). A exceção é o `textSecondary` do iOS, que é o `secondaryLabel` do sistema (cerca de 3,4:1 sobre branco). Ele foi mantido por fidelidade ao iOS e só aparece em texto de apoio. Se for preciso subir o contraste, troque por `PlatformColor('secondaryLabel')`, que respeita o ajuste "Aumentar contraste".
- Toque mínimo de 44/48 com `hitSlop`.
- `accessibilityRole` e `accessibilityState` em todos os controles (`button`, `togglebutton`, `tab`, `radio`, `progressbar`).
- Sheets marcam `accessibilityViewIsModal`. Ações destrutivas (deixar de acompanhar um concurso com inscrição marcada) pedem confirmação no diálogo nativo. No Android, a alça de arrasto também funciona como botão "Fechar".
- Respeita o tamanho de fonte do sistema e o "Reduzir movimento".

## 10. Estrutura de arquivos

```
src/
  design-system/
    tokens/colors.ts       paletas iOS/Android, claro/escuro, status
    tokens/typography.ts   escalas de tipo
    tokens/layout.ts       espaço, raios, alturas, movimento
    theme.tsx              ThemeProvider, useTheme, useThemeController
    haptics.ts
    components/            componentes genéricos
    index.ts               exportações públicas
  components/
    concurso/              DeadlineTrack, ConcursoCard, ConcursoDetailScreen, FilterSheet
    following/             linhas, card de próximo prazo, plano, vistos, sheet de avisos
    premium-sheet.tsx      explicação do Premium (usePremiumSheet)
    screen-stack.tsx       Stack nativo com headers de plataforma
  lib/
    concursos/             tipos, formatação, prazo, filtros, ConcursosProvider
    following/             modelo, store persistido, lembretes locais
    plan.ts                limites do plano grátis e nome do Premium
    confirm.ts             diálogo de confirmação nativo
  app/
    _layout.tsx            providers + abas nativas
    (concursos)/index.tsx  lista com busca, filtros e ordenação
    (acompanhando)/acompanhando.tsx  concursos acompanhados
    (concursos,acompanhando)/concurso/[id].tsx  detalhe, compartilhado pelas duas abas
    (componentes)/componentes.tsx  catálogo do design system (só em desenvolvimento)
```

### Como criar um componente novo

1. Leia `useTheme()` e use só tokens: nada de cor, tamanho ou espaçamento soltos.
2. Decida como ele fica em cada plataforma (`theme.platform`) e escreva isso no comentário do componente.
3. Use `Touchable` para o feedback de toque (ripple no Android, escurecer no iOS).
4. Inclua papel e estado de acessibilidade, e garanta a área mínima de toque.
5. Coloque um exemplo na aba **Componentes**.

## 11. Limitações conhecidas e próximos passos

- O `BottomSheet` é feito em React Native, para funcionar igual em todas as plataformas e no Expo Go. Para um sheet 100% do sistema, a alternativa é a rota com `presentation: 'formSheet'` do expo-router ou o `@expo/ui` (`BottomSheet` em SwiftUI e `ModalBottomSheet` em Compose), que exigem development build.
- No web (só para pré-visualização), os ícones usam Material Symbols mesmo no modo iOS, e as abas web do expo-router mostram um aviso de hidratação do Radix.
- Ainda não existe snackbar/toast.
- A assinatura Premium ainda não existe: o sheet explica os benefícios e o botão diz "Assinatura disponível em breve".
- Filtros e ordenação ficam só em memória; acompanhados, inscrição, avisos e vistos ficam salvos no aparelho.
- Os lembretes locais e o seletor de data nativo ainda não foram testados em aparelho; no navegador o seletor é o campo de data do próprio browser.
- Um link direto (frio) para `/concurso/[id]` abre na primeira aba em ordem alfabética, `(acompanhando)`.
