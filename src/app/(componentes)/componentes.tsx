import { Stack } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { SplashPreviewCard } from '@/components/animated-splash';
import { DeadlineTrack } from '@/components/concurso/deadline-track';
import {
  BottomSheet,
  Button,
  Card,
  Chip,
  ChipRow,
  EmptyState,
  IconButton,
  ListItem,
  ListSection,
  SearchField,
  SegmentedControl,
  StatusBadge,
  Text,
  Toggle,
  useTheme,
  useThemeController,
  type StatusTone,
  type TypeVariant,
} from '@/design-system';
import { getRegistrationWindow } from '@/lib/concursos/status';

const TYPE_VARIANTS: TypeVariant[] = [
  'largeTitle',
  'title1',
  'title2',
  'title3',
  'headline',
  'body',
  'callout',
  'subheadline',
  'footnote',
  'caption',
  'label',
];

const TONES: { tone: StatusTone; label: string }[] = [
  { tone: 'open', label: 'Inscrições abertas' },
  { tone: 'closing', label: 'Encerra em 2 dias' },
  { tone: 'lastDay', label: 'Último dia' },
  { tone: 'upcoming', label: 'Abre em 6 dias' },
  { tone: 'closed', label: 'Inscrições encerradas' },
  { tone: 'unknown', label: 'Datas no edital' },
];

function isoFromToday(days: number) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

const SAMPLE_WINDOWS = [
  { name: 'Aberta', starts: -6, ends: 9 },
  { name: 'Encerrando', starts: -12, ends: 2 },
  { name: 'Último dia', starts: -10, ends: 0 },
  { name: 'Em breve', starts: 6, ends: 20 },
  { name: 'Encerrada', starts: -20, ends: -3 },
];

export default function ComponentesScreen() {
  const theme = useTheme();
  const { platformOverride, setPlatformOverride } = useThemeController();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [chips, setChips] = useState<Set<string>>(new Set(['Saúde']));
  const [follow, setFollow] = useState(true);
  const [notify, setNotify] = useState(true);
  const [segment, setSegment] = useState<'abertos' | 'todos'>('abertos');

  return (
    <>
      <Stack.Screen options={{ title: 'Componentes' }} />
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ paddingBottom: theme.space.huge, gap: theme.space.xxxl }}>
        <Section title="Plataforma" note="Mostra os componentes com as convenções de cada sistema.">
          <SegmentedControl
            accessibilityLabel="Estilo de plataforma"
            options={[
              { value: 'auto', label: 'Aparelho' },
              { value: 'ios', label: 'iOS' },
              { value: 'android', label: 'Android' },
            ]}
            value={platformOverride ?? 'auto'}
            onChange={(v) => setPlatformOverride(v === 'auto' ? null : v)}
          />
        </Section>

        <Section title="Tipografia" note={theme.platform === 'ios' ? 'SF Pro, escala Dynamic Type' : 'Roboto, escala Material 3'}>
          <Card style={{ gap: theme.space.sm }}>
            {TYPE_VARIANTS.map((v) => (
              <View key={v} style={styles.typeRow}>
                <Text variant={v} numberOfLines={1} style={styles.flex}>
                  Edital publicado
                </Text>
                <Text variant="caption" color="textTertiary" tabular>
                  {v} {theme.type[v].fontSize}
                </Text>
              </View>
            ))}
            <View style={styles.typeRow}>
              <Text variant="numeral" tint={theme.colors.status.open.fg}>
                12
              </Text>
              <Text variant="caption" color="textTertiary">
                numeral {theme.type.numeral.fontSize}
              </Text>
            </View>
          </Card>
        </Section>

        <Section title="Cores" note="A tinta violeta é a única cor da marca. Verde, âmbar e vermelho só aparecem para indicar prazo.">
          <View style={styles.swatches}>
            <Swatch name="ink" color={theme.colors.ink} />
            <Swatch name="inkContainer" color={theme.colors.inkContainer} />
            <Swatch name="background" color={theme.colors.background} />
            <Swatch name="surface" color={theme.colors.surface} />
            <Swatch name="fill" color={theme.colors.fill} />
            <Swatch name="separator" color={theme.colors.separator} />
            {(Object.keys(theme.colors.status) as StatusTone[]).slice(0, 5).map((t) => (
              <Swatch key={t} name={t} color={theme.colors.status[t].solid} />
            ))}
          </View>
        </Section>

        <Section title="Botões" note="Um botão preenchido por tela. O rótulo diz o que acontece.">
          <Card style={{ gap: theme.space.md }}>
            <Button title="Acompanhar concurso" icon="bookmark" block size="lg" />
            <Button title="Abrir edital" icon="external" iconPosition="trailing" variant="tonal" block size="lg" />
            <View style={styles.wrap}>
              <Button title="Filtrar" variant="outlined" icon="filter" />
              <Button title="Ver todos" variant="plain" />
              <Button title="Salvando" loading />
            </View>
            <View style={styles.wrap}>
              <Button title="Pequeno" size="sm" />
              <Button title="Tonal" size="sm" variant="tonal" />
              <Button title="Indisponível" size="sm" disabled />
            </View>
            <Button title="Deixar de acompanhar" variant="tonal" destructive block />
          </Card>
        </Section>

        <Section title="Botões de ícone">
          <Card style={[styles.wrap, { alignItems: 'center' }]}>
            <IconButton
              icon="bookmark"
              selectedIcon="bookmarkFilled"
              selected={follow}
              onPress={() => setFollow(!follow)}
              accessibilityLabel={follow ? 'Deixar de acompanhar' : 'Acompanhar concurso'}
            />
            <IconButton icon="bell" accessibilityLabel="Notificações" />
            <IconButton icon="filter" variant="tonal" accessibilityLabel="Filtros" />
            <IconButton icon="add" variant="filled" accessibilityLabel="Adicionar" />
            <IconButton icon="close" variant="tonal" size="sm" accessibilityLabel="Fechar" />
          </Card>
        </Section>

        <Section title="Chips" note="Filtros ligam e desligam. Chips com seta abrem uma lista de opções.">
          <View style={{ marginHorizontal: -theme.gutter }}>
            <ChipRow>
              {['Saúde', 'Educação', 'Segurança', 'Tecnologia'].map((label) => (
                <Chip
                  key={label}
                  label={label}
                  selected={chips.has(label)}
                  onPress={() => {
                    const next = new Set(chips);
                    if (next.has(label)) next.delete(label);
                    else next.add(label);
                    setChips(next);
                  }}
                />
              ))}
              <Chip label="Estado" menu count={2} selected />
              <Chip label="Escolaridade" menu />
              <Chip label="Perto de mim" icon="location" />
            </ChipRow>
          </View>
        </Section>

        <Section title="Status do prazo" note="O texto sempre diz o status; a cor reforça.">
          <Card style={[styles.wrap]}>
            {TONES.map((t) => (
              <StatusBadge key={t.tone} tone={t.tone} label={t.label} />
            ))}
          </Card>
        </Section>

        <Section title="Janela de inscrição" note="O elemento assinatura do app: o período de inscrição, com o dia de hoje marcado.">
          <Card style={{ gap: theme.space.lg }}>
            <DeadlineTrack variant="full" window={getRegistrationWindow({ registrationStarts: isoFromToday(-6), registrationEnds: isoFromToday(4) })} />
          </Card>
          <Card style={{ gap: theme.space.xl }}>
            {SAMPLE_WINDOWS.map((s) => {
              const w = getRegistrationWindow({
                registrationStarts: isoFromToday(s.starts),
                registrationEnds: isoFromToday(s.ends),
              });
              return (
                <View key={s.name} style={{ gap: theme.space.sm }}>
                  <StatusBadge tone={w.tone} label={w.label} size="sm" />
                  <DeadlineTrack window={w} />
                </View>
              );
            })}
          </Card>
        </Section>

        <View style={{ gap: theme.space.sm }}>
          <SectionTitle title="Lista" />
          <ListSection header="Notificações" footer="Avisos chegam quando as inscrições abrem e 3 dias antes de encerrarem.">
            <ListItem
              icon="bell"
              iconTint="#FF3B30"
              title="Avisar sobre prazos"
              trailing={<Toggle value={notify} onValueChange={setNotify} accessibilityLabel="Avisar sobre prazos" />}
            />
            <ListItem icon="location" iconTint="#FF9500" title="Estados" value="MG, SP" navigates onPress={() => {}} />
            <ListItem icon="education" iconTint="#007AFF" title="Escolaridade" subtitle="Médio e superior" navigates onPress={() => {}} />
            <ListItem title="Apagar concursos acompanhados" destructive onPress={() => {}} />
          </ListSection>
        </View>

        <Section title="Campos">
          <SearchField value={query} onChangeText={setQuery} placeholder="Buscar por órgão ou cidade" />
          <SegmentedControl
            accessibilityLabel="Mostrar"
            options={[
              { value: 'abertos', label: 'Abertos' },
              { value: 'todos', label: 'Todos' },
            ]}
            value={segment}
            onChange={setSegment}
          />
        </Section>

        <Section title="Bottom sheet" note="Arraste para baixo, toque fora ou use o botão para fechar.">
          <Button title="Abrir bottom sheet" variant="tonal" icon="filter" onPress={() => setSheetOpen(true)} />
        </Section>

        <Section title="Estado vazio">
          <Card>
            <EmptyState
              icon="search"
              title="Nenhum concurso com esses filtros"
              message="Tente outra busca ou remova algum filtro."
              actionLabel="Limpar filtros"
              onAction={() => {}}
            />
          </Card>
        </Section>

        <Section
          title="Tela de abertura"
          note="Transição em tinta de carimbo com selo oficial e trilha da janela de inscrição.">
          <SplashPreviewCard />
        </Section>
      </ScrollView>

      <BottomSheet
        visible={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title="Filtros"
        subtitle="Escolha o que aparece na sua lista"
        padded={false}
        footer={<Button title="Mostrar resultados" size="lg" block onPress={() => setSheetOpen(false)} />}>
        <ListSection header="Situação">
          <ListItem title="Inscrições abertas" checked onPress={() => {}} />
          <ListItem title="Encerram em breve" checked={false} onPress={() => {}} />
          <ListItem title="Em breve" checked={false} onPress={() => {}} />
        </ListSection>
        <ListSection header="Avisos">
          <ListItem
            title="Avisar sobre prazos"
            trailing={<Toggle value={notify} onValueChange={setNotify} accessibilityLabel="Avisar sobre prazos" />}
          />
        </ListSection>
      </BottomSheet>
    </>
  );
}

function SectionTitle({ title, note }: { title: string; note?: string }) {
  const theme = useTheme();
  return (
    <View style={{ paddingHorizontal: theme.gutter, gap: theme.space.xxs }}>
      <Text variant="title3" accessibilityRole="header">
        {title}
      </Text>
      {note && (
        <Text variant="footnote" color="textSecondary">
          {note}
        </Text>
      )}
    </View>
  );
}

function Section({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  const theme = useTheme();
  return (
    <View style={{ gap: theme.space.md }}>
      <SectionTitle title={title} note={note} />
      <View style={{ paddingHorizontal: theme.gutter, gap: theme.space.md }}>{children}</View>
    </View>
  );
}

function Swatch({ name, color }: { name: string; color: string }) {
  const theme = useTheme();
  return (
    <View style={styles.swatch}>
      <View
        style={[
          styles.swatchChip,
          { backgroundColor: color, borderRadius: theme.radius.md, borderColor: theme.colors.separator },
        ]}
      />
      <Text variant="caption" color="textSecondary" numberOfLines={1}>
        {name}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  typeRow: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 12 },
  swatches: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  swatch: { width: 76, gap: 4 },
  swatchChip: { height: 48, borderWidth: StyleSheet.hairlineWidth },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
});
