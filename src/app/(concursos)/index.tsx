import { Stack } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, View } from 'react-native';

import { ConcursoCard } from '@/components/concurso/concurso-card';
import { ConcursoSheet } from '@/components/concurso/concurso-sheet';
import { FilterSheet, SortSheet } from '@/components/concurso/filter-sheet';
import { Chip, ChipRow, EmptyState, SearchField, Text, useTheme } from '@/design-system';
import {
  CLOSING_WEEK_DAYS,
  DEFAULT_FILTERS,
  SORT_OPTIONS,
  applyFilters,
  countActiveFilters,
  toggleIn,
  type Filters,
} from '@/lib/concursos/filters';
import type { Concurso } from '@/lib/concursos/types';
import { useConcursos } from '@/lib/concursos/use-concursos';

/** Area filters are a Pro feature. Flip when purchases are wired up. */
const IS_PRO = false;

type Sheet = 'filters' | 'sort' | 'detail' | null;

function toggleSet(set: ReadonlySet<string>, value: string) {
  const next = new Set(set);
  if (next.has(value)) next.delete(value);
  else next.add(value);
  return next;
}

export default function ConcursosScreen() {
  const theme = useTheme();
  const concursos = useConcursos();
  const { status, data, refreshing, refresh, retry } = concursos;

  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [onlyFollowing, setOnlyFollowing] = useState(false);
  const [following, setFollowing] = useState<ReadonlySet<string>>(new Set());
  const [notify, setNotify] = useState<ReadonlySet<string>>(new Set());
  const [sheet, setSheet] = useState<Sheet>(null);
  const [selected, setSelected] = useState<Concurso | null>(null);

  const today = new Date();
  const items = applyFilters(data, filters, { query, following, onlyFollowing, today });
  const activeCount = countActiveFilters(filters);
  const hasFilters = !!query.trim() || onlyFollowing || activeCount > 0;
  const sortLabel = SORT_OPTIONS.find((o) => o.value === filters.sort)?.label ?? '';

  const clearFilters = () => {
    setQuery('');
    setOnlyFollowing(false);
    setFilters(DEFAULT_FILTERS);
  };

  const header = (
    <View style={{ gap: theme.space.sm, paddingBottom: theme.space.sm }}>
      <View style={{ paddingHorizontal: theme.gutter }}>
        <SearchField value={query} onChangeText={setQuery} placeholder="Buscar por órgão ou cidade" />
      </View>
      <ChipRow>
        <Chip
          label="Filtros"
          icon="filter"
          count={activeCount}
          selected={activeCount > 0}
          onPress={() => setSheet('filters')}
        />
        <Chip
          label="Abertas"
          selected={filters.registration.includes('open')}
          onPress={() => setFilters({ ...filters, registration: toggleIn(filters.registration, 'open') })}
        />
        <Chip
          label={`Encerram em ${CLOSING_WEEK_DAYS} dias`}
          selected={filters.registration.includes('closingWeek')}
          onPress={() =>
            setFilters({ ...filters, registration: toggleIn(filters.registration, 'closingWeek') })
          }
        />
        <Chip label="Acompanhando" selected={onlyFollowing} onPress={() => setOnlyFollowing(!onlyFollowing)} />
        <Chip label={sortLabel} icon="sort" menu onPress={() => setSheet('sort')} />
      </ChipRow>
      {status !== 'loading' && (
        <Text
          variant="footnote"
          color="textSecondary"
          tabular
          style={{ paddingHorizontal: theme.gutter + (theme.platform === 'ios' ? 4 : 0) }}>
          {items.length === 1 ? '1 concurso' : `${items.length} concursos`}
        </Text>
      )}
    </View>
  );

  return (
    <>
      <Stack.Screen options={{ title: 'Concursos' }} />
      <FlatList
        data={items}
        keyExtractor={(item) => item.concurso.id}
        contentInsetAdjustmentBehavior="automatic"
        keyboardDismissMode="on-drag"
        ListHeaderComponent={header}
        contentContainerStyle={{ paddingBottom: theme.space.xxxl, gap: theme.space.md }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refresh}
            tintColor={theme.colors.ink}
            colors={[theme.colors.ink]}
          />
        }
        renderItem={({ item }) => (
          <View style={{ paddingHorizontal: theme.gutter }}>
            <ConcursoCard
              concurso={item.concurso}
              today={today}
              following={following.has(item.concurso.id)}
              onToggleFollow={() => setFollowing(toggleSet(following, item.concurso.id))}
              onPress={() => {
                setSelected(item.concurso);
                setSheet('detail');
              }}
            />
          </View>
        )}
        ListEmptyComponent={
          status === 'loading' ? (
            <ActivityIndicator style={{ marginTop: theme.space.huge }} color={theme.colors.ink} />
          ) : concursos.status === 'error' ? (
            <EmptyState
              icon="warning"
              title="Concursos indisponíveis"
              message={concursos.error}
              actionLabel="Tentar de novo"
              onAction={retry}
            />
          ) : hasFilters ? (
            <EmptyState
              icon="search"
              title="Nenhum concurso com esses filtros"
              message="Tente outra busca ou remova algum filtro."
              actionLabel="Limpar filtros"
              onAction={clearFilters}
            />
          ) : (
            <EmptyState title="Nenhum concurso publicado" message="Puxe a lista para baixo para atualizar." />
          )
        }
      />

      <FilterSheet
        visible={sheet === 'filters'}
        onClose={() => setSheet(null)}
        filters={filters}
        onChange={setFilters}
        resultCount={items.length}
        isPro={IS_PRO}
      />

      <SortSheet
        visible={sheet === 'sort'}
        onClose={() => setSheet(null)}
        value={filters.sort}
        onChange={(sort) => setFilters({ ...filters, sort })}
      />

      <ConcursoSheet
        concurso={selected}
        visible={sheet === 'detail'}
        onClose={() => setSheet(null)}
        following={!!selected && following.has(selected.id)}
        onToggleFollow={() => selected && setFollowing(toggleSet(following, selected.id))}
        notify={!!selected && notify.has(selected.id)}
        onToggleNotify={() => selected && setNotify(toggleSet(notify, selected.id))}
      />
    </>
  );
}
