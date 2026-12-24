import type { ReactNode } from 'react';
import { buildSeoMetadata } from '@/lib/seo';

export const metadata = buildSeoMetadata({
  title: 'English Level Assessment Session',
  description: 'Interactive EnglishMeter level assessment session with saved progress and free CEFR analysis.',
  path: '/assessment',
  noindex: true,
});

export default function AssessmentLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
