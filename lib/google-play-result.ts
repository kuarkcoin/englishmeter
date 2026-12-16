// Result pages share a small set of campaigns. Keep raw slugs and attempt IDs local.
export function resultPromoCategory(slug?: string) {
  if (!slug) return 'general';
  // YDS includes grammar and vocabulary sets as well as full exams.
  if (/^yds[-_]/.test(slug)) return 'yds';
  if (/^(?:vocab(?:ulary)?|global-vocab|daily-english|english-deutsch-mini|turkish-greek-mini|practice-vocabulary|practice-word-formation)-/.test(slug)) return 'vocabulary';
  if (/^topic-[abc][12]-(?:numbers|days-months|telling-the-time|basic-directions|common-phrasal-verbs|advanced-idioms|academic-language)$/.test(slug)) return 'vocabulary';
  if (/^(?:test|grammar|topic-[abc][12])-/.test(slug) || /^(?:practice-)?ielts-grammar(?:-|$)/.test(slug)) return 'grammar';
  return 'general';
}
