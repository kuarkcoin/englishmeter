import type { AssessmentTestId } from '@/lib/assessment/types';

export type AssessmentSeoSample = {
  level: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
  skill: string;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
};

export type AssessmentSeoPageSpec = {
  slug: string;
  title: string;
  metaTitle: string;
  description: string;
  eyebrow: string;
  heroHeading: string;
  heroSummary: string;
  primaryTestId: AssessmentTestId;
  primaryCtaLabel: string;
  secondaryTestId?: AssessmentTestId;
  secondaryCtaLabel?: string;
  highlights: readonly { title: string; body: string }[];
  methodologyHeading: string;
  methodologyParagraphs: readonly string[];
  samples: readonly AssessmentSeoSample[];
  faqs: readonly { question: string; answer: string }[];
  relatedSlugs: readonly string[];
};

export const ASSESSMENT_SEO_PAGES: readonly AssessmentSeoPageSpec[] = [
  {
    slug: 'adaptive',
    title: 'Adaptive English Level Test',
    metaTitle: 'Adaptive English Level Test – Free 20–45 Question CEFR CAT',
    description: 'Take a free adaptive English level test starting at B1. Dynamic IRT difficulty adjustment across grammar, vocabulary, and reading with instant CEFR results and PDF report.',
    eyebrow: 'Computerized Adaptive Test · IRT Engine',
    heroHeading: 'Adaptive English Level Test (20–45 Questions)',
    heroSummary: 'Start at B1 Intermediate and let our 2-parameter Item Response Theory engine dynamically adapt to your ability across Grammar, Vocabulary, and Reading—finishing as soon as reliable confidence is reached.',
    primaryTestId: 'adaptive',
    primaryCtaLabel: 'Start Adaptive Level Test',
    secondaryTestId: 'standard',
    secondaryCtaLabel: 'Prefer a Fixed 50-Question Test?',
    highlights: [
      { title: 'Starts at B1, Adjusts Smoothly', body: 'Bayesian Expected A Posteriori (EAP) estimation prevents erratic single-question jumps while steadily homing in on your true A1–C2 band.' },
      { title: 'Multi-Skill Evaluation', body: 'Balances Grammar, Vocabulary, and Reading items rather than testing only isolated verb rules.' },
      { title: '20–45 Question Smart Stopping', body: 'Never ends before 20 questions and stops early once posterior measurement error drops below our confidence threshold.' },
      { title: 'Fresh Questions on Retake', body: 'Exposure control and seen-item memory serve new questions whenever you re-test to track improvement.' },
    ],
    methodologyHeading: 'How EnglishMeter’s Adaptive Engine Works',
    methodologyParagraphs: [
      'Traditional fixed placement tests force beginners to guess through C2 questions and bore advanced learners with A1 basics. Our computerized adaptive engine selects each next item by maximizing Fisher Information around your live estimated ability (theta), balanced across Grammar, Vocabulary, and Reading.',
      'Your final CEFR level (A1–C2) and 0–100 Performance Score weight item difficulty and discrimination rather than raw accuracy percentage alone. Speaking and Writing are not assessed and are clearly excluded from the estimate.',
    ],
    samples: [
      {
        level: 'B1',
        skill: 'Grammar',
        prompt: 'By the time we reached the station, the express train ___ already left.',
        options: ['has', 'had', 'was', 'would'],
        correctIndex: 1,
        explanation: 'The past perfect ("had already left") shows an action completed before another past event ("reached").',
      },
      {
        level: 'C1',
        skill: 'Vocabulary',
        prompt: 'The auditor noted that the preliminary figures were too ___ to justify an immediate budget expansion.',
        options: ['tentative', 'ubiquitous', 'lenient', 'redundant'],
        correctIndex: 0,
        explanation: 'Tentative means provisional or not fully confirmed—fitting preliminary figures that cannot justify immediate expansion.',
      },
    ],
    faqs: [
      { question: 'How many questions are in the adaptive English level test?', answer: 'Between 20 and 45 questions. You always answer at least 20 items covering Grammar, Vocabulary, and Reading; the test ends early once statistical confidence is reached, or at 45 questions maximum.' },
      { question: 'Why does the adaptive test start at B1?', answer: 'B1 Intermediate sits near the center of the A1–C2 CEFR scale, allowing the engine to move smoothly upward toward B2–C2 or downward toward A1–A2 in minimal steps.' },
      { question: 'Will a single careless mistake drop my level dramatically?', answer: 'No. Because ability is updated using a Bayesian prior over your full response history, one slip nudges your estimate smoothly rather than causing a sudden band drop.' },
    ],
    relatedSlugs: ['placement', 'cefr', 'pdf-report'],
  },
  {
    slug: 'placement',
    title: 'Online English Placement Test',
    metaTitle: 'Online English Placement Test – Free A1–C2 Placement Exams',
    description: 'Take a free online English placement test in 15, 35, or 75 minutes. Get instant A1–C2 CEFR placement, skill scores, explanations, and a free downloadable PDF report.',
    eyebrow: 'Quick, Standard & Comprehensive Placement',
    heroHeading: 'Online English Placement Test (A1–C2)',
    heroSummary: 'Choose the placement length that fits your schedule: a 15-minute Quick check (25Q), a balanced 35-minute Standard exam (50Q), or a full 75-minute Comprehensive diagnostic (100Q).',
    primaryTestId: 'standard',
    primaryCtaLabel: 'Start Standard Placement (50Q · 35m)',
    secondaryTestId: 'quick',
    secondaryCtaLabel: 'Start Quick Placement (25Q · 15m)',
    highlights: [
      { title: 'Three Timed Formats', body: 'Quick (25Q / 15m), Standard (50Q / 35m), and Comprehensive (100Q / 75m) all draw from our verified A1–C2 bank.' },
      { title: 'Auto-Save & Resume', body: 'Progress saves locally in your browser after every answer so accidental refreshes never wipe your attempt.' },
      { title: 'Immediate Explanations', body: 'Review every question—correct, incorrect, and skipped—with concise rules and Mistake Bank syncing.' },
      { title: 'Actionable Study Roadmap', body: 'Every completed placement test generates tailored 7-, 30-, and 90-day EnglishMeter study plans.' },
    ],
    methodologyHeading: 'Choosing the Right Placement Test Length',
    methodologyParagraphs: [
      'Use the 25-question Quick Level Test when you need an immediate starting band for self-study or topic selection. Choose the 50-question Standard Level Test for stronger reliability across Grammar, Vocabulary, and Reading with topic-level strength and weakness mapping.',
      'If you are preparing for university placement, workplace benchmarking, or an intensive 90-day study plan, the 100-question Comprehensive Level Test offers our deepest multi-skill diagnostic across all six CEFR levels.',
    ],
    samples: [
      {
        level: 'A2',
        skill: 'Grammar',
        prompt: 'We stayed indoors all afternoon ___ the heavy rain.',
        options: ['because', 'because of', 'although', 'unless'],
        correctIndex: 1,
        explanation: 'Use "because of" before a noun phrase ("the heavy rain"). "Because" requires a full subject + verb clause.',
      },
      {
        level: 'B2',
        skill: 'Vocabulary',
        prompt: 'Before publishing the report, the editors checked every citation to ensure complete ___.',
        options: ['accuracy', 'hesitation', 'scarcity', 'proximity'],
        correctIndex: 0,
        explanation: 'Accuracy means correctness and precision—the exact goal of checking citations before publication.',
      },
    ],
    faqs: [
      { question: 'Do I need to register or pay to see my placement result?', answer: 'No. Every EnglishMeter placement test is completely free with no registration required, including full answer explanations and a downloadable PDF Level Report.' },
      { question: 'Is this an official language placement certificate?', answer: 'No. EnglishMeter provides an independent self-assessment placement estimate for learning and course-level guidance, not an accredited exam certificate.' },
    ],
    relatedSlugs: ['adaptive', 'cefr', 'proficiency'],
  },
  {
    slug: 'cefr',
    title: 'CEFR English Test A1 to C2',
    metaTitle: 'CEFR English Test A1 to C2 – Free Level Assessment & Guide',
    description: 'Check your CEFR English level from A1 Beginner to C2 Proficiency. Free online CEFR test with skill breakdown, level descriptors, sample questions, and study roadmap.',
    eyebrow: 'Common European Framework · A1 to C2',
    heroHeading: 'CEFR English Test: A1 to C2 Complete Guide',
    heroSummary: 'Understand how the six CEFR bands—A1 Beginner, A2 Elementary, B1 Intermediate, B2 Upper Intermediate, C1 Advanced, and C2 Proficiency—are measured and test your current band free online.',
    primaryTestId: 'adaptive',
    primaryCtaLabel: 'Measure My CEFR Level Now',
    secondaryTestId: 'comprehensive',
    secondaryCtaLabel: 'Take 100Q Comprehensive CEFR Test',
    highlights: [
      { title: 'A1–A2 Basic User', body: 'Everyday expressions, core tenses (be, present/past simple, going to), high-frequency vocabulary, and short notices.' },
      { title: 'B1–B2 Independent User', body: 'Perfect tenses, conditionals, passives, modal deduction, academic/workplace vocabulary, and structured reading comprehension.' },
      { title: 'C1–C2 Proficient User', body: 'Inversion, subjunctive, cleft clauses, lexical nuance, implicit inference, and complex argumentative texts.' },
      { title: 'Transparent Scope', body: 'Clearly separates measured receptive/structural skills from unmeasured Speaking and Writing skills.' },
    ],
    methodologyHeading: 'Why CEFR Level Cannot Be Judged by Percentage Alone',
    methodologyParagraphs: [
      'Scoring 70% on an A2 quiz does not mean the same thing as scoring 70% on a mixed A1–C2 diagnostic. EnglishMeter maps every item to a calibrated CEFR difficulty parameter and estimates your underlying ability using 2PL Item Response Theory plus a foundation consistency check.',
      'After completing your test, explore our dedicated A1, A2, B1, B2, C1, and C2 curriculum pages for topic study guides, worked examples, and targeted practice quizzes.',
    ],
    samples: [
      {
        level: 'A1',
        skill: 'Grammar',
        prompt: 'There ___ two chairs and a small table near the window.',
        options: ['is', 'are', 'be', 'am'],
        correctIndex: 1,
        explanation: 'Use "There are" when the first noun following the verb is plural ("two chairs").',
      },
      {
        level: 'C2',
        skill: 'Grammar',
        prompt: 'Not until the final archive was digitized ___ the missing correspondence.',
        options: ['historians found', 'found historians', 'did historians find', 'have historians finding'],
        correctIndex: 2,
        explanation: 'Fronted "Not until + clause" triggers subject-auxiliary inversion in the main clause: "did historians find".',
      },
    ],
    faqs: [
      { question: 'What is a good CEFR level for international work or university?', answer: 'Most international undergraduate programmes and professional roles expect B2 Upper Intermediate or C1 Advanced. Always verify the exact official exam requirement (IELTS, TOEFL, Cambridge) with your institution.' },
      { question: 'Can my Grammar level differ from my Reading or Listening level?', answer: 'Yes—very commonly. That is why EnglishMeter reports each measured skill separately and never invents scores for unmeasured skills.' },
    ],
    relatedSlugs: ['adaptive', 'what-is-my-english-level', 'proficiency'],
  },
  {
    slug: 'proficiency',
    title: 'English Proficiency Test',
    metaTitle: 'Free English Proficiency Test – 50Q & 100Q A1–C2 Diagnostic',
    description: 'Benchmark your English proficiency online with our free 50-question Standard or 100-question Comprehensive A1–C2 diagnostic. Instant skill scores and free PDF report.',
    eyebrow: 'Deep Proficiency Diagnostic · 50Q & 100Q',
    heroHeading: 'Online English Proficiency Test (50Q & 100Q)',
    heroSummary: 'Go beyond short quizzes. Test your command of English Grammar, Vocabulary, and Reading across all six CEFR levels with a 50-question Standard or 100-question Comprehensive proficiency exam.',
    primaryTestId: 'comprehensive',
    primaryCtaLabel: 'Start 100Q Comprehensive Test (75m)',
    secondaryTestId: 'standard',
    secondaryCtaLabel: 'Start 50Q Standard Test (35m)',
    highlights: [
      { title: '100-Question Full Depth', body: 'Samples 16–17 calibrated items per CEFR band across Grammar, Vocabulary, and extended Reading passages.' },
      { title: '0–100 Performance Index', body: 'Combines IRT ability scaling with difficulty-weighted mastery for meaningful progress comparisons over time.' },
      { title: 'Topic Strengths & Gaps', body: 'Pinpoints exact high- and low-performing grammar and lexical topics so every study hour counts.' },
      { title: 'Free PDF Level Report', body: 'Export a clean EnglishMeter Level Report with a unique Report ID for personal records.' },
    ],
    methodologyHeading: 'What This Proficiency Test Measures—and What It Does Not',
    methodologyParagraphs: [
      'Our Standard and Comprehensive Proficiency Tests measure structural Grammar accuracy, contextual Vocabulary range, and Reading comprehension across A1–C2. You can pair your result with our 40-question Listening Level Test for spoken comprehension.',
      'Because this online diagnostic does not grade live speech or extended essays, your report clearly states that Speaking and Writing were not assessed and that the result is an unofficial self-assessment benchmark.',
    ],
    samples: [
      {
        level: 'B2',
        skill: 'Grammar',
        prompt: 'Had the engineers noticed the seal wear earlier, the turbine ___ shut down last week.',
        options: ['would not have', 'will not have', 'did not', 'had not been'],
        correctIndex: 0,
        explanation: 'Inverted third conditional ("Had the engineers noticed...") pairs with "would not have + past participle".',
      },
      {
        level: 'C1',
        skill: 'Vocabulary',
        prompt: 'The new coastal rail link is expected to ___ regional trade by cutting freight times in half.',
        options: ['impede', 'bolster', 'rescind', 'erode'],
        correctIndex: 1,
        explanation: 'Bolster means to strengthen or support—matching a rail link that speeds up regional trade.',
      },
    ],
    faqs: [
      { question: 'How long does the Comprehensive English Proficiency Test take?', answer: 'You have up to 75 minutes to complete 100 questions across Grammar, Vocabulary, and Reading. Your progress auto-saves if you need to resume.' },
      { question: 'Can I compare my proficiency score with earlier attempts?', answer: 'Yes. EnglishMeter stores your local assessment history in this browser and highlights score and CEFR changes on your result screen.' },
    ],
    relatedSlugs: ['placement', 'pdf-report', 'cefr'],
  },
  {
    slug: 'what-is-my-english-level',
    title: 'What Is My English Level?',
    metaTitle: 'What Is My English Level? Free 15-Minute & Adaptive Check',
    description: 'Wondering "What is my English level?" Take a free adaptive or 15-minute level test to find your A1–C2 CEFR band, weak topics, and personalized study plan.',
    eyebrow: 'Instant Level Finder · Free Results',
    heroHeading: 'What Is My English Level? Find Out in 10–15 Minutes',
    heroSummary: 'Not sure if you are A2, B1, B2, or C1? Answer 20–25 adaptive or quick questions—no signup needed—and get your estimated CEFR band, 0–100 score, and next-step study plan right away.',
    primaryTestId: 'adaptive',
    primaryCtaLabel: 'Find My Level (Adaptive Test)',
    secondaryTestId: 'quick',
    secondaryCtaLabel: 'Take 15-Min Quick Level Test',
    highlights: [
      { title: 'Zero Sign-Up Friction', body: 'Start in one click and view your complete CEFR analysis immediately—no email wall or hidden paywall.' },
      { title: 'Clear Plain-English Feedback', body: 'See exactly what your CEFR band means in real life plus which specific grammar and vocabulary topics to review next.' },
      { title: 'Mistake Bank Integration', body: 'Every question you miss is automatically saved to your Mistake Bank for easy spaced revision.' },
      { title: 'Bilingual EN / TR Interface', body: 'Switch between English (default) and Turkish UI instructions anytime without losing your progress.' },
    ],
    methodologyHeading: 'Quick Guide to Choosing Your First Test',
    methodologyParagraphs: [
      'If you want the fastest high-precision answer to "What is my English level?", choose the Adaptive English Level Test. It starts at B1 and narrows down your exact band in 20 to 45 questions.',
      'If you prefer knowing the exact question count upfront, take the 25-question Quick Level Test (15 minutes) or test a single skill directly using our Grammar, Vocabulary, Reading, or Listening diagnostics.',
    ],
    samples: [
      {
        level: 'A2',
        skill: 'Vocabulary',
        prompt: 'My phone battery is at 2%. Do you have a ___ I can borrow?',
        options: ['pillow', 'charger', 'envelope', 'suitcase'],
        correctIndex: 1,
        explanation: 'A charger replenishes a phone battery.',
      },
      {
        level: 'B1',
        skill: 'Grammar',
        prompt: 'She has lived in Lisbon ___ 2021.',
        options: ['for', 'during', 'since', 'from'],
        correctIndex: 2,
        explanation: 'Use "since" with a starting point in time (2021) and "for" with a duration (five years).',
      },
    ],
    faqs: [
      { question: 'How accurate is a free online English level test?', answer: 'Our adaptive and 50–100 question tests provide a strong practice estimate for Grammar, Vocabulary, and Reading. For official certification or Speaking/Writing evaluation, sit an accredited exam.' },
      { question: 'Should I use a dictionary while taking the test?', answer: 'No—work independently without dictionaries or translators so your study plan targets your real gaps.' },
    ],
    relatedSlugs: ['adaptive', 'cefr', 'pdf-report'],
  },
  {
    slug: 'grammar',
    title: 'English Grammar Level Test',
    metaTitle: 'English Grammar Level Test – 60 Free A1–C2 Questions',
    description: 'Test your English grammar level from A1 to C2 with 60 calibrated questions (10 per CEFR band). Free instant grammar score, weak-topic map, explanations, and PDF report.',
    eyebrow: 'Skill Diagnostic · 60 Questions · A1–C2',
    heroHeading: 'English Grammar Level Test (60 Questions)',
    heroSummary: 'Pinpoint your exact grammatical CEFR band with 10 calibrated questions at every level from A1 foundations (verb to be, present simple) to C2 mastery (inversion, subjunctive, complex clauses).',
    primaryTestId: 'grammar',
    primaryCtaLabel: 'Start 60Q Grammar Level Test',
    secondaryTestId: 'adaptive',
    secondaryCtaLabel: 'Take Multi-Skill Adaptive Test',
    highlights: [
      { title: '10 Questions Per CEFR Level', body: 'Balanced A1, A2, B1, B2, C1, and C2 distribution prevents easy or hard skew.' },
      { title: 'Topic-Level Diagnosis', body: 'Identifies exactly which structures—tenses, conditionals, modals, clauses, or passives—need work.' },
      { title: 'Direct Curriculum Links', body: 'Connects your weak grammar topics straight to EnglishMeter’s 70 guided A1–C2 topic lessons.' },
      { title: 'Focused Scope', body: 'Reports your Grammar CEFR estimate and marks Vocabulary, Reading, and Listening as Not Assessed.' },
    ],
    methodologyHeading: 'What the 60-Question Grammar Diagnostic Covers',
    methodologyParagraphs: [
      'A1–A2 items test core verb forms, articles, pronouns, prepositions, comparatives, and everyday modals. B1–B2 items evaluate perfect aspects, passive voice, conditionals, reported speech, relative clauses, and modal deduction.',
      'C1–C2 items probe negative inversion, mandative subjunctive, participle clauses, cleft sentences, ellipsis, and formal academic cohesion.',
    ],
    samples: [
      {
        level: 'B1',
        skill: 'Grammar',
        prompt: 'If I ___ enough time tomorrow afternoon, I will help you revise the presentation.',
        options: ['have', 'will have', 'had', 'would have'],
        correctIndex: 0,
        explanation: 'First conditional uses the present simple ("have") in the if-clause, not "will".',
      },
      {
        level: 'C1',
        skill: 'Grammar',
        prompt: 'Scarcely ___ the announcement been posted when applicants began calling the office.',
        options: ['was', 'did', 'had', 'has'],
        correctIndex: 2,
        explanation: '"Scarcely had + subject + past participle ... when" is a standard C1 inverted past-perfect structure.',
      },
    ],
    faqs: [
      { question: 'How many minutes do I get for the Grammar Level Test?', answer: 'You have 40 minutes for 60 questions, with auto-save enabled if you need to pause and resume.' },
      { question: 'Does a high Grammar score guarantee a C1 overall level?', answer: 'No. Grammar is only one component of language proficiency. Pair this test with our Vocabulary, Reading, and Listening diagnostics for a fuller picture.' },
    ],
    relatedSlugs: ['vocabulary', 'reading', 'adaptive'],
  },
  {
    slug: 'vocabulary',
    title: 'English Vocabulary Level Test',
    metaTitle: 'English Vocabulary Level Test – 60 Free A1–C2 Questions',
    description: 'Measure your English vocabulary level from A1 to C2 with 60 contextual questions covering collocations, phrasal verbs, word formation, and academic lexis. Free PDF report.',
    eyebrow: 'Skill Diagnostic · 60 Questions · A1–C2',
    heroHeading: 'English Vocabulary Level Test (60 Questions)',
    heroSummary: 'Assess your real lexical precision across all six CEFR bands—from A1–A2 everyday vocabulary to B1–B2 workplace collocations, word formation, phrasal verbs, and C1–C2 academic nuance.',
    primaryTestId: 'vocabulary',
    primaryCtaLabel: 'Start 60Q Vocabulary Level Test',
    secondaryTestId: 'adaptive',
    secondaryCtaLabel: 'Take Multi-Skill Adaptive Test',
    highlights: [
      { title: 'Contextual Meaning, Not Rote Lists', body: 'Every item tests vocabulary inside realistic sentences, collocations, and discourse contexts.' },
      { title: 'Balanced A1–C2 Banding', body: '10 verified lexical questions per CEFR level uncover both core gaps and upper-band precision.' },
      { title: 'Linked to 1,600+ Flashcards', body: 'Your study plan links directly to EnglishMeter’s Verb, Phrasal Verb, and Academic Flashcard decks.' },
      { title: 'Honest Single-Skill Reporting', body: 'Scores Vocabulary accurately without inventing estimates for untested skills.' },
    ],
    methodologyHeading: 'How Vocabulary Depth Scales from A1 to C2',
    methodologyParagraphs: [
      'Early CEFR bands rely on high-frequency concrete words for family, daily routines, food, and travel. Intermediate B1–B2 proficiency hinges on phrasal verbs, word formation families, and natural verb-noun collocations.',
      'Advanced C1–C2 mastery demands register sensitivity, near-synonym precision, and abstract analytical vocabulary used in journalism, policy, and academic prose.',
    ],
    samples: [
      {
        level: 'B2',
        skill: 'Vocabulary',
        prompt: 'The charity launched a campaign to ___ funds for rebuilding the local community library.',
        options: ['lift', 'grow', 'raise', 'earn'],
        correctIndex: 2,
        explanation: '"Raise funds" is the standard English collocation for collecting money for a cause.',
      },
      {
        level: 'C2',
        skill: 'Vocabulary',
        prompt: 'Independent lab trials subsequently ___ the team’s original findings on battery lifespan.',
        options: ['refuted', 'corroborated', 'obscured', 'circumvented'],
        correctIndex: 1,
        explanation: 'Corroborate means to independently confirm or support a finding.',
      },
    ],
    faqs: [
      { question: 'How can I expand my vocabulary quickly after this test?', answer: 'Combine your Mistake Bank review with 15 minutes a day on EnglishMeter’s Verb and Phrasal Verb Flashcards and contextual reading passages at your target CEFR level.' },
    ],
    relatedSlugs: ['grammar', 'reading', 'pdf-report'],
  },
  {
    slug: 'reading',
    title: 'English Reading Level Test',
    metaTitle: 'English Reading Level Test – 40 Free A1–C2 Passages & Questions',
    description: 'Take a free 40-question English reading level test spanning A1 notices to C2 analytical passages. Measure detail, main idea, and inference with instant CEFR results.',
    eyebrow: 'Skill Diagnostic · 40 Questions · A1–C2',
    heroHeading: 'English Reading Level Test (40 Questions)',
    heroSummary: 'Measure your reading comprehension across authentic A1–C2 texts—from everyday messages and workplace briefs to academic essays and nuanced C2 analytical commentary.',
    primaryTestId: 'reading',
    primaryCtaLabel: 'Start 40Q Reading Level Test',
    secondaryTestId: 'standard',
    secondaryCtaLabel: 'Take Standard Multi-Skill Test',
    highlights: [
      { title: 'Progressive A1–C2 Passages', body: 'Moves smoothly from short A1 everyday messages to C2 rhetorical analysis and inference.' },
      { title: 'Main Idea, Detail & Inference', body: 'Evaluates literal comprehension, vocabulary in context, authorial tone, and implied meaning.' },
      { title: 'Side-by-Side Passage Review', body: 'Expand any passage in your final answer review to verify exactly why each answer is correct.' },
      { title: '45-Minute Realistic Pacing', body: 'Timed exam mode builds real reading stamina for IELTS, TOEIC, Cambridge, and YDS exams.' },
    ],
    methodologyHeading: 'Building Reading Comprehension Across CEFR Bands',
    methodologyParagraphs: [
      'A1–A2 readers extract explicit facts, dates, locations, and instructions from short everyday texts. B1–B2 readers follow connected arguments, workplace policies, and cause-and-effect relationships.',
      'C1–C2 readers distinguish subtle authorial attitudes, rhetorical metaphors, implicit counterarguments, and domain-specific nuance without losing speed.',
    ],
    samples: [
      {
        level: 'B1',
        skill: 'Reading',
        prompt: 'A notice reads: "Pool lockers require a refundable one-euro coin, and goggles are available at reception." What must visitors bring to use a locker?',
        options: ['A receipt from reception', 'A one-euro coin', 'Their own goggles', 'A membership card'],
        correctIndex: 1,
        explanation: 'The notice states that lockers require a refundable one-euro coin.',
      },
      {
        level: 'C2',
        skill: 'Reading',
        prompt: 'An essay notes that "once a measure becomes a target, it ceases to be a reliable measure." What risk is the author highlighting?',
        options: ['Metrics are too expensive to collect', 'Optimizing strictly for a score can distort real performance', 'Qualitative audits are obsolete', 'Dashboards should be hidden from managers'],
        correctIndex: 1,
        explanation: 'This summarizes Goodhart’s Law: gaming a narrow metric can undermine the underlying goal.',
      },
    ],
    faqs: [
      { question: 'Are the reading passages original?', answer: 'Yes. Passages across A1–C2 are curated and validated specifically for EnglishMeter learners with clear answer explanations.' },
    ],
    relatedSlugs: ['listening', 'vocabulary', 'proficiency'],
  },
  {
    slug: 'listening',
    title: 'English Listening Level Test',
    metaTitle: 'English Listening Level Test – 40 Free A1–C2 Audio Questions',
    description: 'Take a free 40-question English listening level test from A1 announcements to C2 academic talks. Built-in audio playback, replay limits, and post-test transcripts.',
    eyebrow: 'Audio Skill Diagnostic · 40 Questions · A1–C2',
    heroHeading: 'English Listening Level Test (40 Audio Questions)',
    heroSummary: 'Benchmark your spoken English comprehension from A1 station announcements and voicemails to B2 workplace briefings and C1–C2 academic lectures—complete with sound check and post-test transcripts.',
    primaryTestId: 'listening',
    primaryCtaLabel: 'Start 40Q Listening Level Test',
    secondaryTestId: 'reading',
    secondaryCtaLabel: 'Pair With Reading Level Test',
    highlights: [
      { title: 'Pre-Test Audio Check', body: 'Test your device speakers or headphones before the timer starts.' },
      { title: 'Controlled Replays & Speed', body: 'Play each clip up to 3 times with 0.85x, 1.0x, and 1.15x speed options.' },
      { title: 'Post-Test Transcripts Unlocked', body: 'Transcripts stay hidden during the exam and unlock in Answer Review so you can study missed phrases.' },
      { title: 'Transparent Audio Note', body: 'Audio is delivered via browser speech synthesis for broad accessibility rather than studio multi-speaker recordings.' },
    ],
    methodologyHeading: 'How Our Listening Assessment Works',
    methodologyParagraphs: [
      'Each of the 40 listening items spans A1 to C2 spoken scenarios: public announcements, customer service voicemails, travel updates, workplace debates, science summaries, and C2 policy discussions.',
      'To preserve authentic listening measurement, transcripts are hidden while answering and become expandable only after you finish. Your Listening score is reported independently and never combined with untested Speaking or Writing skills.',
    ],
    samples: [
      {
        level: 'A1',
        skill: 'Listening',
        prompt: 'Sample clip: "The nine fifteen train to Bristol will leave from Platform Four." — Which platform does the train leave from?',
        options: ['Platform Two', 'Platform Four', 'Platform Five', 'Platform Nine'],
        correctIndex: 1,
        explanation: 'Listening for specific numbers and keywords is a core A1 comprehension skill.',
      },
      {
        level: 'B2',
        skill: 'Listening',
        prompt: 'Sample clip: "Successful four-day-week pilots eliminated redundant status meetings rather than compressing five days of habits into four." — What made those pilots succeed?',
        options: ['Hiring extra Friday staff', 'Removing unnecessary meetings and streamlining work', 'Paying weekend overtime', 'Tracking screen hours'],
        correctIndex: 1,
        explanation: 'B2 listening focuses on cause-and-effect contrasts within connected workplace commentary.',
      },
    ],
    faqs: [
      { question: 'What if I cannot hear audio on my device?', answer: 'Check your device volume and silent switch, and run the built-in Sound Check before starting. Chrome, Safari, and Edge provide the clearest built-in English voices.' },
      { question: 'Can I see the audio transcript after finishing?', answer: 'Yes! Every listening question includes an expandable transcript and explanation on your Result Screen.' },
    ],
    relatedSlugs: ['reading', 'adaptive', 'pdf-report'],
  },
  {
    slug: 'pdf-report',
    title: 'English Level Test with PDF Report',
    metaTitle: 'Free English Level Test with PDF Report & Instant Results',
    description: 'Take a free English level test and download an instant EnglishMeter PDF Level Report featuring your CEFR level, skill scores, date, and unique report ID.',
    eyebrow: 'Free Results · Instant PDF Download',
    heroHeading: 'English Level Test with Free Results & PDF Report',
    heroSummary: 'Every assessment in the EnglishMeter Center includes 100% free results and a clean, immediately downloadable PDF Level Report—no signup, no paywall, and no hidden fees.',
    primaryTestId: 'standard',
    primaryCtaLabel: 'Take Standard Test & Get PDF Report',
    secondaryTestId: 'adaptive',
    secondaryCtaLabel: 'Take Adaptive Test & Get PDF Report',
    highlights: [
      { title: 'Optional Learner Name', body: 'Add your name right before downloading—or leave it blank for an anonymous personal report.' },
      { title: 'Complete Skill Breakdown', body: 'Displays your estimated CEFR level, 0–100 Performance Score, measured skill bars, and top strong/weak topics.' },
      { title: 'Unique Report Number & Date', body: 'Every report includes an EnglishMeter logo mark, ISO assessment date, duration, and unique EM-YYYYMMDD-XXXXXX reference ID.' },
      { title: 'Clear Honesty Statement', body: 'Explicitly notes that the document is an unofficial self-assessment estimate, not an accredited language certificate.' },
    ],
    methodologyHeading: 'What Appears Inside Your EnglishMeter Level Report PDF',
    methodologyParagraphs: [
      'Your one-page A4 PDF is generated directly in your browser—meaning your name and scores never need to be uploaded to a third-party server. It cleanly displays your CEFR band (A1–C2), difficulty-weighted 0–100 score, measured skills, unmeasured-skill indicators, strengths, and priority focus topics.',
      'To maintain full academic and professional transparency, every PDF clearly states that Speaking and Writing were not assessed (unless measured) and that the report is not an official IELTS, TOEFL, Cambridge, or accredited CEFR certificate.',
    ],
    samples: [
      {
        level: 'B1',
        skill: 'Grammar',
        prompt: 'They have been working on the bridge renovation ___ more than eight months.',
        options: ['since', 'for', 'during', 'ago'],
        correctIndex: 1,
        explanation: 'Use "for" with a length of time ("more than eight months").',
      },
      {
        level: 'B2',
        skill: 'Vocabulary',
        prompt: 'A ___ working schedule allows employees to adjust start times around family needs.',
        options: ['flexible', 'fragile', 'narrow', 'abrupt'],
        correctIndex: 0,
        explanation: 'Flexible describes an adaptable schedule.',
      },
    ],
    faqs: [
      { question: 'Is the PDF Level Report truly free?', answer: 'Yes. You can download your PDF report immediately after completing any of our 8 assessment formats without creating an account or paying.' },
      { question: 'Can I submit this PDF as an official university or visa language certificate?', answer: 'No. The EnglishMeter Level Report is strictly an unofficial self-assessment record for personal tracking, tutoring, or study planning.' },
    ],
    relatedSlugs: ['adaptive', 'placement', 'proficiency'],
  },
];

export function getAssessmentSeoPage(slug: string): AssessmentSeoPageSpec | undefined {
  return ASSESSMENT_SEO_PAGES.find((page) => page.slug === slug);
}

export const ASSESSMENT_SEO_SLUGS = ASSESSMENT_SEO_PAGES.map((p) => p.slug);
