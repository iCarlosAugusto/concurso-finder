import { Stack } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, View } from 'react-native';

import { ConcursoCard } from '@/components/concurso/concurso-card';
import { FilterSheet, SortSheet } from '@/components/concurso/filter-sheet';
import { SourcesSheet } from '@/components/concurso/sources-sheet';
import { useOpenConcurso, useToggleFollow } from '@/components/concurso/use-concurso-actions';
import { usePremiumSheet } from '@/components/premium-sheet';
import { Chip, ChipRow, EmptyState, Icon, IconButton, SearchField, Text, Touchable, useTheme } from '@/design-system';
import {
  CLOSING_WEEK_DAYS,
  DEFAULT_FILTERS,
  SORT_OPTIONS,
  applyFilters,
  countActiveFilters,
  toggleIn,
  type Filters,
} from '@/lib/concursos/filters';
import { GOVERNMENT_DISCLAIMER, GOVERNMENT_NOTICE_SHORT } from '@/lib/concursos/sources';
import { useConcursos } from '@/lib/concursos/use-concursos';
import { useFollowing } from '@/lib/following/store';
import { PLAN } from '@/lib/plan';

type Sheet = 'filters' | 'sort' | 'sources' | null;

export default function ConcursosScreen() {
  const theme = useTheme();
  const concursos = useConcursos();
  const { status, data, refreshing, refresh, retry } = concursos;

  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [onlyFollowing, setOnlyFollowing] = useState(false);
  const [sheet, setSheet] = useState<Sheet>(null);
  const { follows, isFollowing } = useFollowing();
  const toggleFollow = useToggleFollow();
  const openConcurso = useOpenConcurso();
  const showPremium = usePremiumSheet();
  const following = new Set(follows.map((f) => f.concurso.id));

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

      <View style={{ paddingHorizontal: theme.gutter }}>
        <Touchable
          onPress={() => setSheet('sources')}
          accessibilityRole="button"
          accessibilityLabel="Aviso de independência e fontes oficiais"
          accessibilityHint="Abre a lista de fontes governamentais oficiais (.gov.br)"
          style={[
            styles.noticeBanner,
            {
              backgroundColor: theme.colors.fill,
              borderRadius: theme.radius.md,
              paddingHorizontal: theme.space.md,
              paddingVertical: theme.space.sm,
              gap: theme.space.sm,
            },
          ]}>
          <Icon name="info" size={16} color={theme.colors.ink} weight="semibold" />
          <View style={styles.flex}>
            <Text variant="footnote" color="textSecondary">
              {GOVERNMENT_NOTICE_SHORT}{' '}
              <Text variant="footnote" color="ink">
                Ver fontes oficiais (.gov.br)
              </Text>
            </Text>
          </View>
        </Touchable>
      </View>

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
      <Stack.Screen
        options={{
          title: '',
          headerRight: () => (
            <IconButton
              icon="info"
              color={theme.colors.ink}
              accessibilityLabel="Fontes oficiais e aviso legal"
              onPress={() => setSheet('sources')}
            />
          ),
        }}
      />
      <FlatList
        data={items}
        keyExtractor={(item) => item.concurso.id}
        contentInsetAdjustmentBehavior="automatic"
        keyboardDismissMode="on-drag"
        ListHeaderComponent={header}
        ListFooterComponent={
          items.length > 0 ? (
            <Touchable
              onPress={() => setSheet('sources')}
              accessibilityRole="button"
              style={{ paddingHorizontal: theme.gutter, paddingTop: theme.space.lg }}>
              <Text variant="footnote" color="textTertiary" align="center">
                {GOVERNMENT_DISCLAIMER}{' '}
                <Text variant="footnote" color="ink">
                  Consultar fontes oficiais (.gov.br)
                </Text>
              </Text>
            </Touchable>
          ) : undefined
        }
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
              following={isFollowing(item.concurso.id)}
              onToggleFollow={() => void toggleFollow(item.concurso)}
              onPress={() => openConcurso(item.concurso)}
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
        isPro={PLAN.isPremium}
        onLockedPress={() => showPremium('areaFilter')}
      />

      <SortSheet
        visible={sheet === 'sort'}
        onClose={() => setSheet(null)}
        value={filters.sort}
        onChange={(sort) => setFilters({ ...filters, sort })}
      />

      <SourcesSheet visible={sheet === 'sources'} onClose={() => setSheet(null)} />
    </>
  );
}

const styles = StyleSheet.create({
  noticeBanner: { flexDirection: 'row', alignItems: 'center' },
  flex: { flex: 1 },
});
