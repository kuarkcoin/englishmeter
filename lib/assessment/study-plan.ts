import type { CEFRLevel } from '@/lib/placement';
import { LEVEL_CATALOG } from '@/lib/level-catalog';
import type { AssessmentEvaluation } from '@/lib/assessment/scoring';

export type StudyLink = {
  title: string;
  titleTr: string;
  href: string;
  skill: 'grammar' | 'vocabulary' | 'reading' | 'listening' | 'flashcards' | 'mistakes' | 'speaking';
  detail: string;
  detailTr: string;
};

export type StudyMilestone = {
  period: string;
  periodTr: string;
  focus: string;
  focusTr: string;
  tasks: string[];
  tasksTr: string[];
  link?: StudyLink;
};

export type PersonalizedStudyPlan = {
  currentLevel: CEFRLevel;
  nextLevel: CEFRLevel;
  summary: string;
  summaryTr: string;
  grammarTests: StudyLink[];
  vocabularyTests: StudyLink[];
  readingListeningLinks: StudyLink[];
  flashcardLinks: StudyLink[];
  mistakeBankLink: StudyLink;
  plan7Days: StudyMilestone[];
  plan30Days: StudyMilestone[];
  plan90Days: StudyMilestone[];
};

const NEXT_LEVEL_MAP: Record<CEFRLevel, CEFRLevel> = {
  A1: 'A2',
  A2: 'B1',
  B1: 'B2',
  B2: 'C1',
  C1: 'C2',
  C2: 'C2',
};

function findMatchingTopics(level: CEFRLevel, weakTopicNames: readonly string[]): StudyLink[] {
  const levelKey = level.toLowerCase();
  const def = LEVEL_CATALOG.find((l) => l.key === levelKey);
  if (!def) return [];

  const normalizedWeak = weakTopicNames.map((t) => t.toLowerCase());
  const scored = def.topics.map((topic) => {
    const hay = `${topic.title} ${topic.slug} ${topic.description}`.toLowerCase();
    const matchScore = normalizedWeak.reduce(
      (acc, w) => acc + (w.split(/\s+/).some((word) => word.length > 3 && hay.includes(word)) ? 2 : 0),
      0,
    );
    return { topic, matchScore };
  });

  scored.sort((a, b) => b.matchScore - a.matchScore);
  return scored.slice(0, 4).map(({ topic }) => ({
    title: `${def.label} Grammar: ${topic.title}`,
    titleTr: `${def.label} Grammar: ${topic.title}`,
    href: `/levels/${def.key}/${topic.slug}`,
    skill: 'grammar',
    detail: `${topic.questionCount} questions with study guide & explanations`,
    detailTr: `${topic.questionCount} soru · konu anlatımı ve açıklamalar`,
  }));
}

export function buildPersonalizedStudyPlan(evaluation: AssessmentEvaluation): PersonalizedStudyPlan {
  const currentLevel = evaluation.estimatedLevel;
  const nextLevel = NEXT_LEVEL_MAP[currentLevel];
  const levelKey = currentLevel.toLowerCase();
  const weakNames = evaluation.weakTopics.map((t) => t.topic);

  // 1. Recommended Grammar Tests
  const grammarTests: StudyLink[] = [
    ...findMatchingTopics(currentLevel, weakNames),
  ];
  if (['B1', 'B2', 'C1', 'C2'].includes(currentLevel)) {
    grammarTests.push({
      title: 'IELTS Grammar Practice Sets',
      titleTr: 'IELTS Grammar Pratik Setleri',
      href: '/ielts-grammar-tests',
      skill: 'grammar',
      detail: '10 focused accuracy sets for intermediate to advanced structures',
      detailTr: 'Orta ve ileri düzey yapılar için 10 odaklı pratik seti',
    });
  } else {
    grammarTests.push({
      title: `Full ${currentLevel} Topic Hub`,
      titleTr: `Tüm ${currentLevel} Konu Testleri`,
      href: `/levels/${levelKey}`,
      skill: 'grammar',
      detail: 'Complete guided curriculum for your current CEFR foundation',
      detailTr: 'Mevcut CEFR seviyeniz için tam rehberli konu müfredatı',
    });
  }

  // 2. Recommended Vocabulary Tests
  const vocabularyTests: StudyLink[] = [];
  if (currentLevel === 'A1' || currentLevel === 'A2') {
    vocabularyTests.push(
      {
        title: `${currentLevel} Everyday Thematic Vocabulary`,
        titleTr: `${currentLevel} Günlük Tematik Kelime Testleri`,
        href: '/practice/vocabulary',
        skill: 'vocabulary',
        detail: 'High-frequency words in clear everyday sentences',
        detailTr: 'Günlük yaşam cümleleri içinde en sık kullanılan kelimeler',
      },
      {
        title: 'Daily English Vocabulary Lists',
        titleTr: 'Günlük İngilizce Kelime Listeleri',
        href: '/daily-english',
        skill: 'vocabulary',
        detail: 'Everyday words with Turkish translations and timed recall quizzes',
        detailTr: 'Türkçe anlamlı günlük kelimeler ve süreli hatırlama testleri',
      },
    );
  } else if (currentLevel === 'B1' || currentLevel === 'B2') {
    vocabularyTests.push(
      {
        title: `${currentLevel} Word Formation Practice`,
        titleTr: `${currentLevel} Kelime Türetme (Word Formation)`,
        href: `/practice/word-formation/${levelKey}-word-formation`,
        skill: 'vocabulary',
        detail: 'Master prefixes, suffixes, and contextual word families',
        detailTr: 'Ön ekler, son ekler ve bağlamsal kelime aileleri',
      },
      {
        title: 'Business English Vocabulary',
        titleTr: 'İş İngilizcesi Kelime Testleri',
        href: '/business-english-tests',
        skill: 'vocabulary',
        detail: 'Workplace collocations, emails, and professional expressions',
        detailTr: 'İş hayatı eşdizimleri, e-postalar ve profesyonel ifadeler',
      },
      {
        title: 'Vocabulary Challenge (B1–C1)',
        titleTr: 'Kelime Testi (B1–C1)',
        href: '/tests/vocab-b1-c1-50',
        skill: 'vocabulary',
        detail: '50 intermediate-to-advanced contextual vocabulary questions',
        detailTr: '50 orta-ileri düzey bağlamsal kelime sorusu',
      },
    );
  } else {
    vocabularyTests.push(
      {
        title: 'Cambridge Use of English (B2–C1)',
        titleTr: 'Cambridge Use of English (B2–C1)',
        href: '/cambridge-english-tests',
        skill: 'vocabulary',
        detail: 'High-precision collocations, idioms, and lexical cloze passages',
        detailTr: 'Yüksek hassasiyetli eşdizimler, deyimler ve cloze parçaları',
      },
      {
        title: 'Advanced English Mixed Sets',
        titleTr: 'İleri Düzey Karma İngilizce Testleri',
        href: '/advanced-tests',
        skill: 'vocabulary',
        detail: '10 challenging upper-band grammar & academic lexical sets',
        detailTr: '10 zorlayıcı üst düzey dilbilgisi ve akademik kelime seti',
      },
      {
        title: 'YDS Academic Synonyms & Vocabulary',
        titleTr: 'YDS Akademik Eş Anlamlılar ve Kelimeler',
        href: '/yds-preparation',
        skill: 'vocabulary',
        detail: 'Academic lexis, phrasal verbs, and high-level synonym precision',
        detailTr: 'Akademik kelimeler, phrasal verb’ler ve eş anlamlı pratikleri',
      },
    );
  }

  // 3. Reading & Listening Practice
  const readingHref =
    currentLevel === 'C2' ? '/english-level-test/reading' : `/practice/reading/${levelKey}-reading`;
  const readingListeningLinks: StudyLink[] = [
    {
      title: currentLevel === 'C2' ? 'C1–C2 Reading Level Assessment' : `${currentLevel} Reading Comprehension`,
      titleTr: currentLevel === 'C2' ? 'C1–C2 Okuma Seviye Testi' : `${currentLevel} Okuduğunu Anlama`,
      href: readingHref,
      skill: 'reading',
      detail: 'Structured passages with main-idea, detail, and inference questions',
      detailTr: 'Ana fikir, detay ve çıkarım sorularıyla okuma parçaları',
    },
    {
      title: 'English Listening Level Test (A1–C2)',
      titleTr: 'İngilizce Dinleme Seviye Testi (A1–C2)',
      href: '/english-level-test/listening',
      skill: 'listening',
      detail: '40 spoken comprehension clips with replay control and transcripts',
      detailTr: 'Tekrar kontrollü ve metin dökümlü 40 sesli anlama sorusu',
    },
    {
      title: ['B2', 'C1', 'C2'].includes(currentLevel) ? 'TOEIC & Workplace Reading' : 'All Reading Comprehension Sets',
      titleTr: ['B2', 'C1', 'C2'].includes(currentLevel) ? 'TOEIC ve İş Hayatı Okuma Setleri' : 'Tüm Okuma Parçası Testleri',
      href: ['B2', 'C1', 'C2'].includes(currentLevel) ? '/toeic-reading-tests' : '/practice/reading',
      skill: 'reading',
      detail: 'Build scanning speed and reading stamina across authentic texts',
      detailTr: 'Özgün metinlerde okuma hızı ve anlama dayanıklılığı kazanın',
    },
    {
      title: 'Speaking & Writing Practice Workshop',
      titleTr: 'Speaking ve Writing Pratik Atölyesi',
      href: '/english-level-test/speaking-writing',
      skill: 'speaking',
      detail: 'Guided productive practice prompts and AI conversation coach',
      detailTr: 'Rehberli konuşma/yazma görevleri ve AI konuşma koçu',
    },
  ];

  // 4. Flashcards
  const flashcardLinks: StudyLink[] = [
    {
      title: '1,000 Everyday Verb Flashcards',
      titleTr: '1.000 Günlük Fiil Flashcard Destesi',
      href: '/flashcards/verbs',
      skill: 'flashcards',
      detail: 'Spaced repetition with real sentences and Turkish meanings',
      detailTr: 'Örnek cümleler ve Türkçe anlamlarla aralıklı tekrar',
    },
    {
      title: '600 Phrasal Verb Flashcards',
      titleTr: '600 Phrasal Verb Flashcard Destesi',
      href: '/flashcards/phrasal-verbs',
      skill: 'flashcards',
      detail: 'Essential multi-word verbs that separate B1 from B2–C1',
      detailTr: 'B1 ile B2–C1 arasını belirleyen temel phrasal verb’ler',
    },
    {
      title: 'Academic Vocabulary Flashcards',
      titleTr: 'Akademik Kelime Flashcard Destesi',
      href: '/flashcards',
      skill: 'flashcards',
      detail: 'Daily 15-card active recall drills',
      detailTr: 'Günde 15 kartlık aktif hatırlama tekrarları',
    },
  ];

  // 5. Mistake Bank
  const mistakeBankLink: StudyLink = {
    title: 'Mistake Bank Review',
    titleTr: 'Hata Bankası (Mistake Bank) Tekrarı',
    href: '/mistakes',
    skill: 'mistakes',
    detail: 'Revisit every question you missed until you answer it accurately',
    detailTr: 'Yanlış yaptığınız tüm soruları hatasız çözene kadar tekrar edin',
  };

  const topWeak = weakNames[0] || `${currentLevel} Core Structures`;
  const secondWeak = weakNames[1] || `${currentLevel} Contextual Vocabulary`;

  // 7-Day Sprint
  const plan7Days: StudyMilestone[] = [
    {
      period: 'Day 1–2',
      periodTr: '1–2. Gün',
      focus: `Fix top weak area: ${topWeak}`,
      focusTr: `En zayıf alanı güçlendir: ${topWeak}`,
      tasks: [
        'Review every missed question from today’s report in Mistake Bank.',
        `Complete 1 focused ${currentLevel} grammar topic test in Practice mode.`,
        'Study 20 Verb Flashcards aloud to reinforce natural sentence patterns.',
      ],
      tasksTr: [
        'Bugünkü raporda yanlış yaptığınız soruları Hata Bankasından tekrar edin.',
        `Pratik modunda 1 adet ${currentLevel} dilbilgisi konu testi çözün.`,
        'Doğal cümle kalıplarını pekiştirmek için 20 Fiil Flashcard kartı çalışın.',
      ],
      link: grammarTests[0],
    },
    {
      period: 'Day 3–4',
      periodTr: '3–4. Gün',
      focus: `Expand active vocabulary (${secondWeak})`,
      focusTr: `Aktif kelime dağarcığını genişlet (${secondWeak})`,
      tasks: [
        'Complete 1 recommended vocabulary test and write 5 original example sentences.',
        'Practise 15 Phrasal Verb flashcards with active recall.',
        'Read 2 short passages at your current CEFR level without a dictionary first.',
      ],
      tasksTr: [
        'Önerilen 1 kelime testini tamamlayın ve 5 özgün örnek cümle yazın.',
        '15 Phrasal Verb flashcard kartıyla aktif hatırlama yapın.',
        'Mevcut CEFR seviyenizde önce sözlük kullanmadan 2 kısa okuma parçası okuyun.',
      ],
      link: vocabularyTests[0],
    },
    {
      period: 'Day 5–6',
      periodTr: '5–6. Gün',
      focus: 'Listening & Reading Comprehension Sprint',
      focusTr: 'Dinleme ve Okuma Anlama Sprinti',
      tasks: [
        'Complete a Reading practice set focusing on main ideas and inference.',
        'Take the Listening Level Test or practise 10 audio clips and read their transcripts afterward.',
        'Spend 10 minutes in the Speaking Coach practising everyday responses.',
      ],
      tasksTr: [
        'Ana fikir ve çıkarım odaklı bir Reading pratik setini çözün.',
        'Listening Seviye Testini çözün veya 10 sesli soruyu metin dökümüyle inceleyin.',
        'Speaking Koçunda 10 dakika günlük konuşma pratiği yapın.',
      ],
      link: readingListeningLinks[0],
    },
    {
      period: 'Day 7',
      periodTr: '7. Gün',
      focus: 'Consolidation & Mistake Zero Day',
      focusTr: 'Pekiştirme ve Hata Sıfırlama Günü',
      tasks: [
        'Clear your Mistake Bank by re-solving saved errors and explaining the rule out loud.',
        'Take a Quick Level Test (25Q) to measure your 7-day progress.',
      ],
      tasksTr: [
        'Hata Bankasındaki kayıtlı hataları kuralı yüksek sesle açıklayarak sıfırlayın.',
        '7 günlük gelişiminizi görmek için 25 soruluk Hızlı Seviye Testini çözün.',
      ],
      link: mistakeBankLink,
    },
  ];

  // 30-Day Core Plan
  const plan30Days: StudyMilestone[] = [
    {
      period: 'Week 1',
      periodTr: '1. Hafta',
      focus: `Close ${currentLevel} foundation gaps`,
      focusTr: `${currentLevel} temel eksiklerini kapat`,
      tasks: [
        `Complete 3 ${currentLevel} grammar topic tests targeting your weakest areas.`,
        'Daily 15-minute flashcard routine (100 new verbs/phrasal verbs in Week 1).',
        'Review Mistake Bank every second day.',
      ],
      tasksTr: [
        `En zayıf konularınıza odaklanan 3 adet ${currentLevel} grammar konu testini tamamlayın.`,
        'Günde 15 dakika flashcard rutini (1. haftada 100 yeni fiil/phrasal verb).',
        'İki günde bir Hata Bankasını tekrar edin.',
      ],
      link: grammarTests[0],
    },
    {
      period: 'Week 2',
      periodTr: '2. Hafta',
      focus: 'Vocabulary Depth & Collocations',
      focusTr: 'Kelime Derinliği ve Eşdizimler',
      tasks: [
        'Complete 3 contextual vocabulary / word-formation sets.',
        'Join the Global English Daily Challenge 3 times to build exam pacing.',
        'Note 10 recurring collocations from explanations in a personal notebook.',
      ],
      tasksTr: [
        '3 bağlamsal kelime / kelime türetme setini tamamlayın.',
        'Sınav temposu kazanmak için haftada 3 kez Günlük Yarışmaya (Challenge) katılın.',
        'Açıklamalardaki 10 eşdizimi kişisel çalışma defterinize not edin.',
      ],
      link: vocabularyTests[0],
    },
    {
      period: 'Week 3',
      periodTr: '3. Hafta',
      focus: 'Reading Stamina & Spoken Comprehension',
      focusTr: 'Okuma Dayanıklılığı ve Dinleme Anlama',
      tasks: [
        'Complete 2 full Reading practice sets and track time per passage.',
        'Take the 40-question Listening Level Test and shadow 5 audio scripts aloud.',
        'Write two 150-word structured paragraphs in the Speaking & Writing Workshop.',
      ],
      tasksTr: [
        '2 tam Reading pratik setini çözün ve parça başı sürenizi takip edin.',
        '40 soruluk Listening Seviye Testini tamamlayın ve 5 metni sesli tekrarlayın.',
        'Speaking & Writing Atölyesinde 150 kelimelik iki yapılandırılmış paragraf yazın.',
      ],
      link: readingListeningLinks[1],
    },
    {
      period: 'Week 4',
      periodTr: '4. Hafta',
      focus: `Bridge toward ${nextLevel} & Re-Assess`,
      focusTr: `${nextLevel} Geçişi ve Yeniden Değerlendirme`,
      tasks: [
        `Try 2 introductory ${nextLevel} topic tests to stretch beyond your comfort zone.`,
        'Take the Adaptive Level Test (20–45Q) and compare your new PDF Level Report with Day 1.',
      ],
      tasksTr: [
        `Konfor alanınızın dışına çıkmak için 2 adet ${nextLevel} başlangıç testi deneyin.`,
        'Adaptif Seviye Testini çözün ve yeni PDF raporunuzu ilk günkü sonuçla karşılaştırın.',
      ],
      link: {
        title: 'Take Adaptive Re-Assessment',
        titleTr: 'Adaptif Yeniden Değerlendirme',
        href: '/english-level-test/adaptive',
        skill: 'grammar',
        detail: 'Measure your 30-day CEFR progression with fresh unseen questions',
        detailTr: '30 günlük CEFR gelişiminizi yeni sorularla ölçün',
      },
    },
  ];

  // 90-Day Mastery Plan
  const plan90Days: StudyMilestone[] = [
    {
      period: 'Month 1 (Days 1–30)',
      periodTr: '1. Ay (1–30. Gün)',
      focus: `Stabilize ${currentLevel} Accuracy (80%+ Target)`,
      focusTr: `${currentLevel} Doğruluğunu Sabitle (%80+ Hedef)`,
      tasks: [
        `Finish all core ${currentLevel} grammar guides and topic quizzes.`,
        'Build a 300-word active deck from EnglishMeter Flashcards + Mistake Bank.',
        'Complete one Standard Level Test (50Q) at Day 30.',
      ],
      tasksTr: [
        `Tüm temel ${currentLevel} dilbilgisi rehberlerini ve konu testlerini bitirin.`,
        'EnglishMeter Flashcards + Hata Bankasından 300 kelimelik aktif tekrar seti oluşturun.',
        '30. günde bir Standart Seviye Testi (50 soru) çözün.',
      ],
      link: {
        title: `Complete ${currentLevel} Level Hub`,
        titleTr: `${currentLevel} Seviye Merkezi`,
        href: `/levels/${levelKey}`,
        skill: 'grammar',
        detail: 'Systematic topic-by-topic mastery',
        detailTr: 'Konu konu sistematik ilerleme',
      },
    },
    {
      period: 'Month 2 (Days 31–60)',
      periodTr: '2. Ay (31–60. Gün)',
      focus: `Transition into ${nextLevel} Reading, Listening & Lexis`,
      focusTr: `${nextLevel} Okuma, Dinleme ve Kelime Geçişi`,
      tasks: [
        `Complete ${nextLevel} reading passages and contextual vocabulary/word-formation tests.`,
        'Do 3 weekly Listening sessions and 2 Speaking/Writing productive practice tasks.',
        'Review Mistake Bank weekly so recurring errors drop below 10%.',
      ],
      tasksTr: [
        `${nextLevel} okuma parçalarını ve kelime/kelime türetme testlerini tamamlayın.`,
        'Haftada 3 Listening oturumu ve 2 Speaking/Writing üretim pratiği yapın.',
        'Tekrarlayan hataları %10’un altına indirmek için haftalık Hata Bankası tekrarı yapın.',
      ],
      link: readingListeningLinks[0],
    },
    {
      period: 'Month 3 (Days 61–90)',
      periodTr: '3. Ay (61–90. Gün)',
      focus: `Full ${nextLevel} Readiness & Comprehensive Benchmark`,
      focusTr: `Tam ${nextLevel} Hazırlığı ve Kapsamlı Ölçüm`,
      tasks: [
        'Take timed 60-question Grammar and Vocabulary skill diagnostics.',
        'Complete the 100-question Comprehensive Level Test + 40-question Listening Test.',
        'Download your updated 90-day EnglishMeter PDF Level Report to verify growth.',
      ],
      tasksTr: [
        '60 soruluk süreli Grammar ve Vocabulary seviye testlerini tamamlayın.',
        '100 soruluk Kapsamlı Seviye Testi ve 40 soruluk Listening Testini çözün.',
        'Gelişiminizi belgelemek için 90. gün PDF Seviye Raporunuzu indirin.',
      ],
      link: {
        title: '100-Question Comprehensive Benchmark',
        titleTr: '100 Soruluk Kapsamlı Ölçüm',
        href: '/english-level-test/proficiency',
        skill: 'reading',
        detail: 'Full diagnostic across A1–C2 after 90 days of structured study',
        detailTr: '90 günlük düzenli çalışma sonrası tam A1–C2 tanı sınavı',
      },
    },
  ];

  const summary =
    currentLevel === 'C2'
      ? 'You demonstrated C2-band performance in the measured skills. Focus on lexical precision, nuanced academic reading, listening to complex arguments, and maintaining productive fluency.'
      : `Your current measured estimate is ${currentLevel} (${evaluation.cefrBandName}). Follow this staged roadmap to consolidate ${currentLevel} gaps and move reliably toward ${nextLevel}.`;

  const summaryTr =
    currentLevel === 'C2'
      ? 'Ölçülen becerilerde C2 düzeyinde güçlü performans gösterdiniz. İnce anlam ayrımları, akademik okuma, karmaşık dinleme metinleri ve üretim akıcılığını korumaya odaklanın.'
      : `Ölçülen mevcut tahmininiz ${currentLevel} (${evaluation.cefrBandNameTr}). ${currentLevel} eksiklerini kapatıp ${nextLevel} seviyesine güvenle geçmek için bu aşamalı planı izleyin.`;

  return {
    currentLevel,
    nextLevel,
    summary,
    summaryTr,
    grammarTests: grammarTests.slice(0, 4),
    vocabularyTests: vocabularyTests.slice(0, 4),
    readingListeningLinks,
    flashcardLinks,
    mistakeBankLink,
    plan7Days,
    plan30Days,
    plan90Days,
  };
}
