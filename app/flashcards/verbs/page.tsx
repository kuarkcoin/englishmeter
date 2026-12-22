import { buildSeoMetadata } from '@/lib/seo';
import cards from '@/data/daily_verbs.json';
import DailyDeck from '../DailyDeck';

export const metadata = buildSeoMetadata({
  title: 'Günlük İngilizce Fiiller',
  description: 'Günlük hayatta kullanılan İngilizce fiilleri örnek cümlelerle çalış. Türkçe anlamı ve cümle çevirisini görmek için karta dokun.',
  path: '/flashcards/verbs',
  locale: 'tr_TR',
});

export default function VerbsPage() {
  return <DailyDeck deck="verbs" cards={cards} />;
}
