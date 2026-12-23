import { useRouter } from 'expo-router';

import { usePremiumSheet } from '@/components/premium-sheet';
import { haptics } from '@/design-system';
import type { Concurso } from '@/lib/concursos/types';
import { useConcursos } from '@/lib/concursos/use-concursos';
import { confirm } from '@/lib/confirm';
import { useFollowing } from '@/lib/following/store';

/**
 * Opens a concurso's detail screen on top of the current tab and records it as viewed.
 * The route is shared by both tabs, and in-app navigation keeps the current tab.
 */
export function useOpenConcurso() {
  const router = useRouter();
  const { markViewed } = useFollowing();
  return (concurso: Concurso) => {
    markViewed(concurso);
    router.push({ pathname: '/concurso/[id]', params: { id: concurso.id } });
  };
}

/**
 * Finds a concurso by id: the public feed first, then the snapshots kept for followed
 * and recently viewed concursos, so detail still opens after it leaves the feed.
 */
export function useConcurso(id: string | undefined) {
  const { data, status, refreshing } = useConcursos();
  const { get, viewed } = useFollowing();
  if (!id) return { concurso: undefined, loading: false };
  const concurso =
    data.find((c) => c.id === id) ?? get(id)?.concurso ?? viewed.find((v) => v.concurso.id === id)?.concurso;
  return { concurso, loading: !concurso && (status === 'loading' || refreshing) };
}

/** Follows a concurso, or explains the free plan limit. Returns whether it is followed. */
export function useToggleFollow() {
  const following = useFollowing();
  const showPremium = usePremiumSheet();

  return async (concurso: Concurso) => {
    const record = following.get(concurso.id);
    if (!record) {
      if (following.follow(concurso) === 'limit') {
        haptics.warning();
        showPremium('followLimit');
        return false;
      }
      haptics.success();
      return true;
    }
    if (record.registered) {
      const ok = await confirm(
        'Deixar de acompanhar?',
        'Você vai perder a data da prova e os avisos deste concurso.',
        'Deixar de acompanhar'
      );
      if (!ok) return true;
    }
    following.unfollow(concurso.id);
    return false;
  };
}
