'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

type DeckLink = { path: string; label: string; count: number };

export default function DeckNavigation({ decks }: { decks: DeckLink[] }) {
  const path = usePathname();
  return (
    <nav aria-label="Kart desteleri" className="grid grid-cols-3 gap-1 rounded-2xl bg-slate-200/70 p-1 dark:bg-slate-800">
      {decks.map(deck => (
        <Link
          key={deck.path}
          href={deck.path}
          prefetch={false}
          aria-current={path === deck.path ? 'page' : undefined}
          className="flex flex-col items-center justify-center rounded-xl px-1 py-2 text-xs font-bold text-slate-600 transition-colors hover:bg-white/70 aria-[current=page]:bg-emerald-700 aria-[current=page]:text-white dark:text-slate-200 dark:hover:bg-slate-700 sm:text-sm"
        >
          {deck.label}
          <span className="mt-0.5 text-xs font-medium opacity-90">{deck.count.toLocaleString('tr-TR')} kart</span>
        </Link>
      ))}
    </nav>
  );
}
