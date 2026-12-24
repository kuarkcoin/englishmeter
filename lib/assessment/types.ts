import type { CEFRLevel } from '@/lib/placement';

export type AssessmentSkill = 'grammar' | 'vocabulary' | 'reading' | 'listening';

export type AssessmentTestId =
  | 'quick'
  | 'standard'
  | 'comprehensive'
  | 'grammar'
  | 'vocabulary'
  | 'reading'
  | 'listening'
  | 'adaptive';

export type AssessmentPassage = {
  id: string;
  title: string;
  text: string;
};

export type AssessmentAudioClip = {
  id: string;
  title: string;
  context: string;
  speaker: string;
  accent: 'en-US' | 'en-GB';
  rate: number;
  script: string;
};

export type AssessmentChoice = {
  id: string;
  text: string;
  isCorrect: boolean;
};

export type AssessmentQuestion = {
  id: string;
  skill: AssessmentSkill;
  level: CEFRLevel;
  topic: string;
  /** IRT 2PL difficulty parameter b, typically in [-2.5, +2.5]. */
  difficulty: number;
  /** IRT 2PL discrimination parameter a, typically in [0.8, 1.8]. */
  discrimination: number;
  prompt: string;
  passage?: AssessmentPassage;
  audio?: AssessmentAudioClip;
  choices: AssessmentChoice[];
  explanation: string;
  source: string;
};

export type AssessmentTestSpec = {
  id: AssessmentTestId;
  slug: string;
  title: string;
  titleTr: string;
  shortTitle: string;
  shortTitleTr: string;
  subtitle: string;
  subtitleTr: string;
  description: string;
  descriptionTr: string;
  questionCount: number;
  minQuestions?: number;
  maxQuestions?: number;
  durationMinutes: number;
  skills: readonly AssessmentSkill[];
  isAdaptive: boolean;
  badge: string;
  badgeTr: string;
  seoPath: string;
  recommendedFor: string;
  recommendedForTr: string;
};

export const LEVEL_DIFFICULTY_BASE: Record<CEFRLevel, number> = {
  A1: -2.0,
  A2: -1.15,
  B1: -0.25,
  B2: 0.65,
  C1: 1.5,
  C2: 2.25,
};

export const CEFR_BAND_THRESHOLDS: readonly { level: CEFRLevel; minTheta: number; name: string; nameTr: string; summary: string; summaryTr: string }[] = [
  {
    level: 'C2',
    minTheta: 1.85,
    name: 'Proficiency',
    nameTr: 'Uzmanlık',
    summary: 'Understands virtually everything heard or read with ease and distinguishes finer shades of meaning in complex contexts.',
    summaryTr: 'Duyduğu ve okuduğu neredeyse her şeyi kolaylıkla anlar; karmaşık bağlamlarda ince anlam farklarını ayırt eder.',
  },
  {
    level: 'C1',
    minTheta: 1.05,
    name: 'Advanced',
    nameTr: 'İleri',
    summary: 'Understands demanding, longer texts and recognizes implicit meaning with strong lexical precision and complex syntax.',
    summaryTr: 'Zorlayıcı ve uzun metinleri anlar, örtük anlamları yakalar ve karmaşık dilbilgisi yapılarını esnek biçimde kullanır.',
  },
  {
    level: 'B2',
    minTheta: 0.2,
    name: 'Upper Intermediate',
    nameTr: 'Orta Üstü',
    summary: 'Follows the main ideas of complex concrete and abstract texts, academic discussions, and nuanced sentence structures.',
    summaryTr: 'Karmaşık somut ve soyut metinlerin ana fikrini, akademik tartışmaları ve gelişmiş cümle yapılarını takip eder.',
  },
  {
    level: 'B1',
    minTheta: -0.7,
    name: 'Intermediate',
    nameTr: 'Orta',
    summary: 'Understands clear standard input on familiar work, study, and travel topics and handles core tenses and connectors.',
    summaryTr: 'İş, eğitim ve seyahat gibi tanıdık konularda standart dili anlar; temel zamanları ve bağlaçları yönetir.',
  },
  {
    level: 'A2',
    minTheta: -1.55,
    name: 'Elementary',
    nameTr: 'Temel Üstü',
    summary: 'Understands frequently used expressions and routine information related to daily life, shopping, work, and past events.',
    summaryTr: 'Günlük yaşam, alışveriş, iş ve geçmiş olaylarla ilgili sık kullanılan ifadeleri ve rutin bilgileri anlar.',
  },
  {
    level: 'A1',
    minTheta: -Infinity,
    name: 'Beginner',
    nameTr: 'Başlangıç',
    summary: 'Recognizes familiar everyday words and very basic phrases aimed at satisfying concrete, immediate needs.',
    summaryTr: 'Tanıdık günlük kelimeleri ve somut temel ihtiyaçları karşılayan basit cümle yapılarını tanır.',
  },
];

export const ASSESSMENT_SPECS: readonly AssessmentTestSpec[] = [
  {
    id: 'adaptive',
    slug: 'level-test-adaptive',
    title: 'Adaptive English Level Test',
    titleTr: 'Adaptif İngilizce Seviye Testi',
    shortTitle: 'Adaptive Test',
    shortTitleTr: 'Adaptif Test',
    subtitle: '20–45 dynamic questions · Starts at B1 · High precision',
    subtitleTr: '20–45 dinamik soru · B1’den başlar · Yüksek ölçüm hassasiyeti',
    description: 'Adjusts question difficulty dynamically after each response using Item Response Theory across Grammar, Vocabulary, and Reading. Stops automatically once measurement confidence is reached.',
    descriptionTr: 'Madde Tepki Kuramı (IRT) ile her cevabınıza göre zorluğu dinamik olarak ayarlar. Grammar, Vocabulary ve Reading becerilerini ölçer; yeterli ölçüm güvenine ulaşınca otomatik sonlanır.',
    questionCount: 30,
    minQuestions: 20,
    maxQuestions: 45,
    durationMinutes: 30,
    skills: ['grammar', 'vocabulary', 'reading'],
    isAdaptive: true,
    badge: 'Recommended',
    badgeTr: 'Önerilen',
    seoPath: '/english-level-test/adaptive',
    recommendedFor: 'Fastest accurate CEFR estimate tailored to your real ability',
    recommendedForTr: 'Gerçek seviyenize göre en hızlı ve isabetli CEFR tahmini',
  },
  {
    id: 'quick',
    slug: 'level-test-quick',
    title: 'Quick English Level Test',
    titleTr: 'Hızlı İngilizce Seviye Testi',
    shortTitle: 'Quick Level Test',
    shortTitleTr: 'Hızlı Seviye Testi',
    subtitle: '25 questions · 15 minutes · A1–C2 snapshot',
    subtitleTr: '25 soru · 15 dakika · A1–C2 hızlı ölçüm',
    description: 'A focused 15-minute level check sampling Grammar, Vocabulary, and short Reading items from A1 to C2 with instant CEFR analysis and explanations.',
    descriptionTr: 'A1’den C2’ye Grammar, Vocabulary ve kısa Reading sorularıyla 15 dakikada hızlı CEFR seviye tahmini ve açıklamalı sonuç analizi.',
    questionCount: 25,
    durationMinutes: 15,
    skills: ['grammar', 'vocabulary', 'reading'],
    isAdaptive: false,
    badge: '15 min',
    badgeTr: '15 dk',
    seoPath: '/english-level-test/placement',
    recommendedFor: 'Busy learners who want a quick CEFR starting point today',
    recommendedForTr: 'Kısa sürede başlangıç CEFR seviyesini görmek isteyenler',
  },
  {
    id: 'standard',
    slug: 'level-test-standard',
    title: 'Standard English Level Test',
    titleTr: 'Standart İngilizce Seviye Testi',
    shortTitle: 'Standard Level Test',
    shortTitleTr: 'Standart Seviye Testi',
    subtitle: '50 questions · 35 minutes · Balanced A1–C2',
    subtitleTr: '50 soru · 35 dakika · Dengeli A1–C2',
    description: 'Our balanced 50-question placement test measuring Grammar, Vocabulary, and Reading across all six CEFR bands with topic-level strengths and weak-area diagnostics.',
    descriptionTr: 'Altı CEFR bandının tamamında Grammar, Vocabulary ve Reading performansınızı ölçen dengeli 50 soruluk yerleştirme sınavı.',
    questionCount: 50,
    durationMinutes: 35,
    skills: ['grammar', 'vocabulary', 'reading'],
    isAdaptive: false,
    badge: 'Most Balanced',
    badgeTr: 'En Dengeli',
    seoPath: '/english-level-test/proficiency',
    recommendedFor: 'Complete placement accuracy and detailed study plan generation',
    recommendedForTr: 'Kapsamlı seviye tespiti ve kişiselleştirilmiş çalışma planı',
  },
  {
    id: 'comprehensive',
    slug: 'level-test-comprehensive',
    title: 'Comprehensive English Level Test',
    titleTr: 'Kapsamlı İngilizce Seviye Testi',
    shortTitle: 'Comprehensive Test',
    shortTitleTr: 'Kapsamlı Test',
    subtitle: '100 questions · 75 minutes · Full A1–C2 diagnostic',
    subtitleTr: '100 soru · 75 dakika · Tam A1–C2 tanı sınavı',
    description: 'An in-depth 100-question proficiency diagnostic spanning A1 Beginner to C2 Proficiency across Grammar, Vocabulary, and extended Reading passages.',
    descriptionTr: 'A1 Başlangıçtan C2 Uzmanlık düzeyine kadar Grammar, Vocabulary ve uzun Reading pasajlarını kapsayan derinlemesine 100 soruluk seviye sınavı.',
    questionCount: 100,
    durationMinutes: 75,
    skills: ['grammar', 'vocabulary', 'reading'],
    isAdaptive: false,
    badge: 'Deep Diagnostic',
    badgeTr: 'Derin Analiz',
    seoPath: '/english-level-test/proficiency',
    recommendedFor: 'Exam candidates and learners seeking maximum diagnostic depth',
    recommendedForTr: 'Sınav adayları ve en ayrıntılı beceri raporu isteyenler',
  },
  {
    id: 'grammar',
    slug: 'level-test-grammar',
    title: 'English Grammar Level Test',
    titleTr: 'İngilizce Grammar Seviye Testi',
    shortTitle: 'Grammar Level Test',
    shortTitleTr: 'Grammar Seviye Testi',
    subtitle: '60 questions · 40 minutes · 10 items per CEFR level',
    subtitleTr: '60 soru · 40 dakika · Her CEFR seviyesinden 10 soru',
    description: 'Dedicated 60-question Grammar diagnostic covering verb tenses, clauses, conditionals, modals, passive structures, inversion, and C2 syntax.',
    descriptionTr: 'Zamanlar, yan cümlecikler, koşul cümleleri, kipler, edilgen yapılar ve ileri düzey sözdizimini kapsayan 60 soruluk Grammar seviye testi.',
    questionCount: 60,
    durationMinutes: 40,
    skills: ['grammar'],
    isAdaptive: false,
    badge: 'Skill Focus',
    badgeTr: 'Beceri Odaklı',
    seoPath: '/english-level-test/grammar',
    recommendedFor: 'Pinpointing exact grammar gaps from A1 foundations to C2 precision',
    recommendedForTr: 'A1 temellerinden C2 inceliklerine kadar tüm dilbilgisi eksiklerini belirleme',
  },
  {
    id: 'vocabulary',
    slug: 'level-test-vocabulary',
    title: 'English Vocabulary Level Test',
    titleTr: 'İngilizce Kelime Seviye Testi',
    shortTitle: 'Vocabulary Level Test',
    shortTitleTr: 'Kelime Seviye Testi',
    subtitle: '60 questions · 35 minutes · 10 items per CEFR level',
    subtitleTr: '60 soru · 35 dakika · Her CEFR seviyesinden 10 soru',
    description: 'Measures active lexical range across everyday vocabulary, collocations, word formation, phrasal verbs, academic register, and C2 nuance.',
    descriptionTr: 'Günlük kelimeler, eşdizimler, kelime türetme, phrasal verb’ler ve akademik/C2 sözcük dağarcığınızı ölçen 60 soruluk test.',
    questionCount: 60,
    durationMinutes: 35,
    skills: ['vocabulary'],
    isAdaptive: false,
    badge: 'Skill Focus',
    badgeTr: 'Beceri Odaklı',
    seoPath: '/english-level-test/vocabulary',
    recommendedFor: 'Evaluating vocabulary depth and lexical precision across A1–C2',
    recommendedForTr: 'A1–C2 aralığında kelime genişliğini ve bağlamsal doğruluğu ölçme',
  },
  {
    id: 'reading',
    slug: 'level-test-reading',
    title: 'English Reading Level Test',
    titleTr: 'İngilizce Okuma Seviye Testi',
    shortTitle: 'Reading Level Test',
    shortTitleTr: 'Reading Seviye Testi',
    subtitle: '40 questions · 45 minutes · A1–C2 authentic passages',
    subtitleTr: '40 soru · 45 dakika · A1–C2 özgün okuma parçaları',
    description: 'Evaluates reading comprehension across everyday notices, workplace correspondence, essays, and C2 analytical passages with detail and inference items.',
    descriptionTr: 'Günlük duyurulardan iş yazışmalarına, makalelerden C2 analitik metinlere kadar okuduğunu anlama ve çıkarım becerilerinizi ölçer.',
    questionCount: 40,
    durationMinutes: 45,
    skills: ['reading'],
    isAdaptive: false,
    badge: 'Skill Focus',
    badgeTr: 'Beceri Odaklı',
    seoPath: '/english-level-test/reading',
    recommendedFor: 'Testing comprehension speed, main-idea tracking, and inference',
    recommendedForTr: 'Okuduğunu anlama, ana fikir ve çıkarım becerilerini ölçme',
  },
  {
    id: 'listening',
    slug: 'level-test-listening',
    title: 'English Listening Level Test',
    titleTr: 'İngilizce Dinleme Seviye Testi',
    shortTitle: 'Listening Level Test',
    shortTitleTr: 'Listening Seviye Testi',
    subtitle: '40 questions · 35 minutes · Spoken audio A1–C2',
    subtitleTr: '40 soru · 35 dakika · Sesli dinleme A1–C2',
    description: 'Interactive listening comprehension assessment from A1 announcements to C2 academic discussions, with built-in audio playback, replay limits, and post-test transcripts.',
    descriptionTr: 'A1 duyurularından C2 akademik tartışmalara kadar yerleşik ses oynatıcısı, tekrar sınırı ve sınav sonrası metin dökümüyle dinleme testi.',
    questionCount: 40,
    durationMinutes: 35,
    skills: ['listening'],
    isAdaptive: false,
    badge: 'Audio Test',
    badgeTr: 'Sesli Sınav',
    seoPath: '/english-level-test/listening',
    recommendedFor: 'Practising and benchmarking spoken comprehension from A1 to C2',
    recommendedForTr: 'A1–C2 aralığında sözlü anlama becerisini sesli sorularla ölçme',
  },
];

export function getAssessmentSpec(idOrSlug: string): AssessmentTestSpec | undefined {
  return ASSESSMENT_SPECS.find((spec) => spec.id === idOrSlug || spec.slug === idOrSlug);
}

export function getCefrBandInfo(level: CEFRLevel) {
  return CEFR_BAND_THRESHOLDS.find((band) => band.level === level) ?? CEFR_BAND_THRESHOLDS[CEFR_BAND_THRESHOLDS.length - 1];
}
