export type AssessmentLocale = 'en' | 'tr';

export const ASSESSMENT_LOCALE_STORAGE_KEY = 'em_assessment_locale_v1';

export function readAssessmentLocale(): AssessmentLocale {
  if (typeof window === 'undefined') return 'en';
  try {
    const stored = window.localStorage.getItem(ASSESSMENT_LOCALE_STORAGE_KEY);
    if (stored === 'tr' || stored === 'en') return stored;
  } catch {
    // Default to English.
  }
  return 'en';
}

export function writeAssessmentLocale(locale: AssessmentLocale): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ASSESSMENT_LOCALE_STORAGE_KEY, locale);
  } catch {
    // Ignore storage error.
  }
}

export const ASSESSMENT_COPY = {
  en: {
    brandCenter: 'Global English Level Assessment Center',
    freeNoAccount: '100% Free Results · No Account Required · Free PDF Report',
    resumeTitle: 'Resume Unfinished Assessment',
    resumeCta: 'Continue Test',
    discardCta: 'Discard',
    startTest: 'Start Assessment',
    questions: 'questions',
    minutes: 'min',
    adaptiveRange: '20–45 adaptive questions',
    finishTest: 'Finish & See Level Report',
    nextQuestion: 'Next Question',
    previousQuestion: 'Previous',
    skipQuestion: 'Skip',
    submitAnswer: 'Submit & Next',
    timeRemaining: 'Time Left',
    timeSpent: 'Time Spent',
    estimatedLevel: 'Estimated CEFR Level',
    performanceScore: 'Performance Score',
    correct: 'Correct',
    incorrect: 'Incorrect',
    unanswered: 'Unanswered',
    skillBreakdown: 'Skill Performance Breakdown',
    notAssessed: 'Not assessed in this test',
    takeSkillTest: 'Measure this skill',
    speakingWritingNoticeTitle: 'Scope Notice: Speaking & Writing Not Assessed',
    speakingWritingNoticeBody:
      'Speaking and Writing were not assessed in this test. Your overall CEFR estimate reflects only the measured skills shown above and does not evaluate spoken fluency or extended written production.',
    unofficialDisclaimer:
      'This EnglishMeter Level Report is an unofficial self-assessment estimate for learning guidance. It is not an official or accredited language certificate.',
    strongTopics: 'Strong Areas',
    weakTopics: 'Priority Focus Areas',
    previousComparison: 'Comparison With Your Previous Assessments',
    downloadPdf: 'Download Free PDF Level Report',
    namePlaceholder: 'Optional: Your name for the PDF report',
    shareResult: 'Share Result',
    copiedShare: 'Result summary copied!',
    answerReview: 'Detailed Answer Review & Explanations',
    filterAll: 'All',
    filterIncorrect: 'Incorrect',
    filterUnanswered: 'Unanswered',
    filterCorrect: 'Correct',
    retakeTest: 'Take Again (Fresh Questions)',
    backToCenter: 'Assessment Center',
    studyPlanTitle: 'Your Personalized Study Plan',
    plan7: '7-Day Sprint',
    plan30: '30-Day Core Plan',
    plan90: '90-Day Mastery',
    audioCheckTitle: 'Audio Check Before Listening Test',
    audioCheckDesc: 'Click the button below to make sure you can hear spoken English clearly on this device.',
    playTestClip: 'Play Sound Check',
    replayAudio: 'Play Audio',
    replaysLeft: 'replays left',
    showTranscriptAfter: 'Transcript unlocks in Answer Review after completion.',
    adaptiveBadge: 'Adaptive IRT Engine · Difficulty adjusts smoothly',
    confidenceLabel: 'Measurement Confidence',
    exitConfirm: 'Your progress is auto-saved on this browser. Leave the test and continue later?',
    grammar: 'Grammar',
    vocabulary: 'Vocabulary',
    reading: 'Reading',
    listening: 'Listening',
  },
  tr: {
    brandCenter: 'Küresel İngilizce Seviye Belirleme Merkezi',
    freeNoAccount: 'Ücretsiz Sonuçlar · Üyelik Gerekmez · Ücretsiz PDF Raporu',
    resumeTitle: 'Yarım Kalan Sınava Devam Et',
    resumeCta: 'Sınava Devam Et',
    discardCta: 'Sil',
    startTest: 'Sınava Başla',
    questions: 'soru',
    minutes: 'dk',
    adaptiveRange: '20–45 adaptif soru',
    finishTest: 'Sınavı Bitir ve Raporu Gör',
    nextQuestion: 'Sonraki Soru',
    previousQuestion: 'Önceki',
    skipQuestion: 'Boş Bırak',
    submitAnswer: 'Onayla ve İlerle',
    timeRemaining: 'Kalan Süre',
    timeSpent: 'Harcanan Süre',
    estimatedLevel: 'Tahmini CEFR Seviyesi',
    performanceScore: 'Performans Puanı',
    correct: 'Doğru',
    incorrect: 'Yanlış',
    unanswered: 'Boş',
    skillBreakdown: 'Beceri Bazlı Performans Analizi',
    notAssessed: 'Bu sınavda ölçülmedi',
    takeSkillTest: 'Bu beceriyi ölç',
    speakingWritingNoticeTitle: 'Kapsam Notu: Speaking ve Writing Ölçülmedi',
    speakingWritingNoticeBody:
      'Bu sınavda Speaking (Konuşma) ve Writing (Yazma) becerileri ölçülmemiştir. Genel CEFR tahmininiz yalnızca yukarıda ölçülen becerileri yansıtır ve konuşma ya da yazma yeterliliğini kapsamaz.',
    unofficialDisclaimer:
      'Bu EnglishMeter Seviye Raporu yalnızca kişisel öğrenme rehberliği sunan gayriresmî bir seviye tahminidir. Resmî veya akredite bir dil sertifikası değildir.',
    strongTopics: 'Güçlü Konularınız',
    weakTopics: 'Geliştirmeniz Gereken Konular',
    previousComparison: 'Önceki Sınavlarınızla Karşılaştırma',
    downloadPdf: 'Ücretsiz PDF Seviye Raporu İndir',
    namePlaceholder: 'İsteğe bağlı: PDF belgesinde görünecek adınız',
    shareResult: 'Sonucu Paylaş',
    copiedShare: 'Sonuç özeti kopyalandı!',
    answerReview: 'Detaylı Cevap İncelemesi ve Açıklamalar',
    filterAll: 'Tümü',
    filterIncorrect: 'Yanlışlar',
    filterUnanswered: 'Boşlar',
    filterCorrect: 'Doğrular',
    retakeTest: 'Farklı Sorularla Tekrar Gir',
    backToCenter: 'Seviye Merkezi',
    studyPlanTitle: 'Kişiselleştirilmiş Çalışma Planınız',
    plan7: '7 Günlük Plan',
    plan30: '30 Günlük Plan',
    plan90: '90 Günlük Plan',
    audioCheckTitle: 'Dinleme Sınavı Öncesi Ses Kontrolü',
    audioCheckDesc: 'Cihazınızda İngilizce seslendirmeyi net duyabildiğinizden emin olmak için aşağıdaki düğmeye tıklayın.',
    playTestClip: 'Ses Kontrolünü Oynat',
    replayAudio: 'Sesi Oynat',
    replaysLeft: 'tekrar hakkı kaldı',
    showTranscriptAfter: 'Metin dökümü sınav tamamlandıktan sonra cevap incelemesinde açılır.',
    adaptiveBadge: 'Adaptif IRT Motoru · Zorluk dengeli olarak güncellenir',
    confidenceLabel: 'Ölçüm Güveni',
    exitConfirm: 'İlerlemeniz bu tarayıcıda otomatik kaydedildi. Sınavdan çıkıp daha sonra devam etmek ister misiniz?',
    grammar: 'Grammar',
    vocabulary: 'Vocabulary',
    reading: 'Reading',
    listening: 'Listening',
  },
} as const;
