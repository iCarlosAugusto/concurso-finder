import { useLocalSearchParams } from 'expo-router';

import { ConcursoDetailScreen } from '@/components/concurso/concurso-detail';

/** Shared by the Concursos and Acompanhando tabs, so detail opens inside the current tab. */
export default function ConcursoRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <ConcursoDetailScreen id={id} />;
}
