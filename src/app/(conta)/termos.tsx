import { LegalScreen } from '@/components/account/legal-screen';
import { termsOfUse } from '@/lib/legal/documents';

export default function TermosRoute() {
  return <LegalScreen document={termsOfUse} />;
}
