import { createContext, use, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { BottomSheet, Button, Icon, Text, useTheme } from '@/design-system';
import { PLAN, PREMIUM_BENEFITS } from '@/lib/plan';

export type PremiumReason = 'followLimit' | 'areaFilter' | 'history' | 'info';

const REASON_COPY: Record<PremiumReason, string> = {
  followLimit: `No plano grátis você acompanha até ${PLAN.freeFollowLimit} concursos. Deixe de acompanhar um deles ou conheça o ${PLAN.premiumName}.`,
  areaFilter: `Filtrar por área do cargo faz parte do ${PLAN.premiumName}.`,
  history: `No plano grátis, o histórico guarda os últimos ${PLAN.freeHistoryDays} dias.`,
  info: `Com o ${PLAN.premiumName} você acompanha mais concursos sem perder nenhum prazo.`,
};

const Context = createContext<((reason: PremiumReason) => void) | null>(null);

/** Opens the Premium explanation from anywhere: `usePremiumSheet()('followLimit')`. */
export function usePremiumSheet() {
  const open = use(Context);
  if (!open) throw new Error('usePremiumSheet must be used inside <PremiumSheetProvider>.');
  return open;
}

export function PremiumSheetProvider({ children }: { children: ReactNode }) {
  const theme = useTheme();
  const [reason, setReason] = useState<PremiumReason | null>(null);
  const [lastReason, setLastReason] = useState<PremiumReason>('info');

  const open = (r: PremiumReason) => {
    setLastReason(r);
    setReason(r);
  };

  return (
    <Context value={open}>
      {children}
      <BottomSheet
        visible={reason !== null}
        onClose={() => setReason(null)}
        title={PLAN.premiumName}
        footer={
          <>
            <Button title="Assinatura disponível em breve" size="lg" block disabled />
            <Button title="Agora não" variant="plain" block onPress={() => setReason(null)} />
          </>
        }>
        <View style={{ gap: theme.space.lg }}>
          <Text variant="body" color="textSecondary">
            {REASON_COPY[lastReason]}
          </Text>
          {PREMIUM_BENEFITS.map((b) => (
            <View key={b.text} style={styles.row}>
              <View style={[styles.icon, { backgroundColor: theme.colors.inkContainer, borderRadius: theme.radius.md }]}>
                <Icon name={b.icon} size={20} color={theme.colors.onInkContainer} />
              </View>
              <Text variant="body" style={styles.flex}>
                {b.text}
              </Text>
            </View>
          ))}
        </View>
      </BottomSheet>
    </Context>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  icon: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  flex: { flex: 1 },
});
