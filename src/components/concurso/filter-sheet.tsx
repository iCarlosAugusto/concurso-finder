import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  BottomSheet,
  Button,
  Chip,
  ChipGroup,
  Icon,
  ListItem,
  ListSection,
  StepSlider,
  Text,
  useTheme,
} from '@/design-system';
import {
  ALL_STATES,
  DEFAULT_FILTERS,
  KIND_OPTIONS,
  POPULAR_STATES,
  REGISTRATION_OPTIONS,
  SALARY_STEPS,
  SORT_OPTIONS,
  SPHERE_OPTIONS,
  countActiveFilters,
  formatSalaryStep,
  toggleIn,
  type Filters,
  type SortKey,
} from '@/lib/concursos/filters';
import { areaLabel, educationLabel } from '@/lib/concursos/format';
import { PLAN } from '@/lib/plan';
import type { Area, Education } from '@/lib/concursos/types';

const EDUCATION: Education[] = ['fundamental', 'medio', 'tecnico', 'superior'];
const AREAS: Area[] = [
  'saude',
  'educacao',
  'ti',
  'juridica',
  'seguranca',
  'engenharia',
  'administrativa',
  'assistencia_social',
  'operacional',
];

export type FilterSheetProps = {
  visible: boolean;
  onClose: () => void;
  filters: Filters;
  /** Filters apply live; the list behind the sheet updates as they change. */
  onChange: (filters: Filters) => void;
  /** Concursos that match right now, for the footer button. */
  resultCount: number;
  /** Area filters need the Pro plan. */
  isPro: boolean;
  onLockedPress?: () => void;
};

export function FilterSheet({
  visible,
  onClose,
  filters: f,
  onChange,
  resultCount,
  isPro,
  onLockedPress,
}: FilterSheetProps) {
  const theme = useTheme();
  const isIOS = theme.platform === 'ios';
  const [allStates, setAllStates] = useState(false);
  const set = (patch: Partial<Filters>) => onChange({ ...f, ...patch });

  const visibleStates = allStates
    ? ALL_STATES
    : [...POPULAR_STATES, ...f.states.filter((uf) => !POPULAR_STATES.includes(uf))];
  const salaryIndex = Math.max(0, SALARY_STEPS.indexOf(f.minSalary as (typeof SALARY_STEPS)[number]));
  const isDefault = countActiveFilters(f) === 0 && f.sort === DEFAULT_FILTERS.sort;

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title="Filtros"
      detent="large"
      padded={false}
      headerAction={{ label: 'Limpar', onPress: () => onChange(DEFAULT_FILTERS), disabled: isDefault }}
      footer={
        <Button
          title={
            resultCount === 0
              ? 'Nenhum concurso encontrado'
              : resultCount === 1
                ? 'Mostrar 1 concurso'
                : `Mostrar ${resultCount} concursos`
          }
          size="lg"
          block
          disabled={resultCount === 0}
          onPress={onClose}
        />
      }>
      <Section title="Inscrições">
        <ChipGroup>
          {REGISTRATION_OPTIONS.map((o) => (
            <Chip
              key={o.value}
              label={o.label}
              selected={f.registration.includes(o.value)}
              onPress={() => set({ registration: toggleIn(f.registration, o.value) })}
            />
          ))}
          <Chip
            label="Incluir encerradas"
            selected={f.includeClosed}
            onPress={() => set({ includeClosed: !f.includeClosed })}
          />
        </ChipGroup>
      </Section>

      <Section title="Tipo e esfera">
        <ChipGroup>
          {KIND_OPTIONS.map((o) => (
            <Chip
              key={o.value}
              label={o.label}
              selected={f.kinds.includes(o.value)}
              onPress={() => set({ kinds: toggleIn(f.kinds, o.value) })}
            />
          ))}
        </ChipGroup>
        <ChipGroup>
          {SPHERE_OPTIONS.map((o) => (
            <Chip
              key={o.value}
              label={o.label}
              selected={f.spheres.includes(o.value)}
              onPress={() => set({ spheres: toggleIn(f.spheres, o.value) })}
            />
          ))}
        </ChipGroup>
      </Section>

      <Section title="Estado" note="Concursos nacionais aparecem com qualquer estado.">
        <ChipGroup>
          {visibleStates.map((uf) => (
            <Chip
              key={uf}
              variant="tile"
              label={uf}
              selected={f.states.includes(uf)}
              onPress={() => set({ states: toggleIn(f.states, uf) })}
            />
          ))}
        </ChipGroup>
        <Button
          title={allStates ? 'Mostrar menos estados' : `Ver todos os ${ALL_STATES.length} estados`}
          variant="plain"
          size="sm"
          onPress={() => setAllStates(!allStates)}
          style={[styles.flushTop, { marginLeft: isIOS ? -4 : -12 }]}
        />
      </Section>

      <Section
        title="Salário a partir de"
        accessory={
          <Text variant="subheadline" color="ink" weight="semibold" tabular>
            {formatSalaryStep(f.minSalary)}
          </Text>
        }
        note={f.minSalary > 0 ? 'Concursos sem salário informado ficam de fora.' : undefined}>
        <StepSlider
          steps={SALARY_STEPS.length}
          value={salaryIndex}
          onChange={(i) => set({ minSalary: SALARY_STEPS[i] })}
          accessibilityLabel="Salário a partir de"
          formatValue={(i) => formatSalaryStep(SALARY_STEPS[i])}
        />
      </Section>

      <Section title="Escolaridade">
        <ChipGroup>
          {EDUCATION.map((e) => (
            <Chip
              key={e}
              label={educationLabel[e]}
              selected={f.education.includes(e)}
              onPress={() => set({ education: toggleIn(f.education, e) })}
            />
          ))}
        </ChipGroup>
      </Section>

      <Section
        title="Área do cargo"
        badge={!isPro && <PremiumBadge />}
        note={isPro ? undefined : `Filtrar por área do cargo faz parte do ${PLAN.premiumName}.`}>
        <ChipGroup>
          {AREAS.map((a) => (
            <Chip
              key={a}
              label={areaLabel[a]}
              locked={!isPro}
              selected={f.areas.includes(a)}
              onPress={() => (isPro ? set({ areas: toggleIn(f.areas, a) }) : onLockedPress?.())}
            />
          ))}
        </ChipGroup>
      </Section>

      <SortList value={f.sort} onChange={(sort) => set({ sort })} />
    </BottomSheet>
  );
}

/** Sort options as a single-choice list. Used in the filter sheet and in its own sheet. */
export function SortList({
  value,
  onChange,
  header = 'Ordenar por',
}: {
  value: SortKey;
  onChange: (sort: SortKey) => void;
  header?: string;
}) {
  return (
    <ListSection header={header || undefined}>
      {SORT_OPTIONS.map((o) => (
        <ListItem key={o.value} title={o.label} checked={value === o.value} onPress={() => onChange(o.value)} />
      ))}
    </ListSection>
  );
}

export function SortSheet({
  visible,
  onClose,
  value,
  onChange,
}: {
  visible: boolean;
  onClose: () => void;
  value: SortKey;
  onChange: (sort: SortKey) => void;
}) {
  return (
    <BottomSheet visible={visible} onClose={onClose} title="Ordenar por" padded={false}>
      <SortList
        header=""
        value={value}
        onChange={(sort) => {
          onChange(sort);
          onClose();
        }}
      />
    </BottomSheet>
  );
}

function Section({
  title,
  note,
  accessory,
  badge,
  children,
}: {
  title: string;
  note?: string;
  /** Trailing content in the header row, such as the current value. */
  accessory?: ReactNode;
  /** Shown right after the title, such as the Pro badge. */
  badge?: ReactNode;
  children: ReactNode;
}) {
  const theme = useTheme();
  const isIOS = theme.platform === 'ios';
  return (
    <View style={{ paddingHorizontal: theme.gutter, paddingBottom: theme.space.sm, gap: theme.space.md }}>
      <View style={styles.sectionHeader}>
        <Text
          variant={isIOS ? 'headline' : 'label'}
          color={isIOS ? 'text' : 'ink'}
          accessibilityRole="header">
          {title}
        </Text>
        {badge}
        <View style={styles.flex} />
        {accessory}
      </View>
      {children}
      {note && (
        <Text variant="footnote" color="textSecondary">
          {note}
        </Text>
      )}
    </View>
  );
}

function PremiumBadge() {
  const theme = useTheme();
  return (
    <View
      accessibilityLabel={`Plano ${PLAN.premiumName}`}
      style={[styles.pro, { backgroundColor: theme.colors.inkContainer, borderRadius: theme.radius.full }]}>
      <Icon name="sparkle" size={12} color={theme.colors.onInkContainer} />
      <Text variant="caption" tint={theme.colors.onInkContainer} weight="bold">
        {PLAN.premiumName}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  flushTop: { marginTop: -4 },
  pro: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, height: 22 },
});
