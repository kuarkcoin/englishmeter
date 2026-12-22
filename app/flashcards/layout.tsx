import { buildSeoMetadata } from '@/lib/seo';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, BookOpen } from 'lucide-react';
import academic from '@/data/yds_vocabulary.json';
import verbs from '@/data/daily_verbs.json';
import phrasal from '@/data/daily_phrasal_verbs.json';
import DeckNavigation from './DeckNavigation';

export const metadata: Metadata = buildSeoMetadata({
  "title": "English Vocabulary Flashcards",
  "description": "Study academic vocabulary, everyday verbs and phrasal verbs with English examples, pronunciation and Turkish translations.",
  "path": "/flashcards",
  "image": "/flashcards/opengraph-image"
});

export default function FlashcardsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <section className="min-h-screen bg-slate-50 text-slate-900 selection:bg-emerald-200 dark:bg-slate-950 dark:text-slate-100">
      <header lang="tr" className="mx-auto max-w-lg px-4 pt-3 text-center sm:pt-6">
        <div className="mb-2 flex items-center justify-between gap-2 sm:mb-4">
          <Link href="/" aria-label="Ana sayfa" className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-emerald-100 dark:hover:bg-slate-800">
            <ArrowLeft size={20} />
          </Link>
          <h1 lang="en" className="text-2xl font-black tracking-tight sm:text-3xl">Flashcards</h1>
          <Link href="/vocabulary" aria-label="Sözlük" title="Sözlük" className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-emerald-100 dark:hover:bg-slate-800">
            <BookOpen size={20} />
          </Link>
        </div>
        <DeckNavigation decks={[
          { path: '/flashcards', label: 'Akademik', count: academic.length },
          { path: '/flashcards/verbs', label: 'Günlük fiiller', count: verbs.length },
          { path: '/flashcards/phrasal-verbs', label: 'Phrasal verbs', count: phrasal.length },
        ]} />
      </header>
      {children}
    </section>
  );
}
