import type { Metadata } from 'next';
import { buildSeoMetadata } from '@/lib/seo';

export const metadata: Metadata = buildSeoMetadata({
  title: 'English Quest: The Language Adventure (2D RPG)',
  description:
    'Explore Green Forest in a 2D pixel-art English RPG. Choose your hero class, battle monsters with A1 grammar and vocabulary questions, and defeat the Forest Orc!',
  path: '/games/english-quest',
});

export default function EnglishQuestLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="min-h-screen bg-[#0c241c] text-white">{children}</div>;
}
