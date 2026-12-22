import { buildSeoMetadata } from '@/lib/seo';
import cards from '@/data/daily_phrasal_verbs.json';
import DailyDeck from '../DailyDeck';

export const metadata = buildSeoMetadata({
  title: 'Phrasal Verbs – Örnek Cümleli İngilizce Kartlar',
  description: 'Günlük konuşmalarda sık geçen phrasal verb’leri İngilizce örnekler, Türkçe anlamlar ve cümle çevirileriyle öğren.',
  path: '/flashcards/phrasal-verbs',
  locale: 'tr_TR',
});

export default function PhrasalVerbsPage() {
  return <DailyDeck deck="phrasal-verbs" cards={cards} />;
}
