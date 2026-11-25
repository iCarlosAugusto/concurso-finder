import { LegalScreen } from '@/components/account/legal-screen';
import { privacyPolicy } from '@/lib/legal/documents';

export default function PrivacidadeRoute() {
  return <LegalScreen document={privacyPolicy} />;
}
