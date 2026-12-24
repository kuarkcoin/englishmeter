import type { AssessmentEvaluation } from '@/lib/assessment/scoring';
import type { AssessmentSkill } from '@/lib/assessment/types';
import type { AssessmentLocale } from '@/lib/assessment/i18n';

/**
 * Pure, dependency-free PDF 1.4 binary generator for EnglishMeter Level Reports.
 * Renders crisp vector graphics (brand header, EnglishMeter logo emblem, CEFR badge,
 * skill progress bars, disclaimer box) with zero server round-trips or external packages.
 */

const SKILL_LABELS: Record<AssessmentSkill, { en: string; tr: string }> = {
  grammar: { en: 'Grammar', tr: 'Grammar (Dilbilgisi)' },
  vocabulary: { en: 'Vocabulary', tr: 'Vocabulary (Kelime)' },
  reading: { en: 'Reading Comprehension', tr: 'Reading (Okuma)' },
  listening: { en: 'Listening Comprehension', tr: 'Listening (Dinleme)' },
};

/**
 * PDF Standard Type1 Helvetica uses WinAnsiEncoding. Transliterate non-WinAnsi glyphs
 * (such as Turkish ı/İ/ğ/Ğ/ş/Ş) cleanly so user names and labels always render legibly.
 */
function toPdfSafeAscii(input: string): string {
  const map: Record<string, string> = {
    'ç': 'c', 'Ç': 'C',
    'ğ': 'g', 'Ğ': 'G',
    'ı': 'i', 'İ': 'I',
    'ö': 'o', 'Ö': 'O',
    'ş': 's', 'Ş': 'S',
    'ü': 'u', 'Ü': 'U',
    '’': "'", '‘': "'", '“': '"', '”': '"',
    '–': '-', '—': '-', '·': '-', '•': '-', '…': '...',
  };
  return input
    .replace(/[^\x20-\x7E]/g, (ch) => map[ch] ?? '')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function wrapText(text: string, maxChars: number): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= maxChars) {
      current += ` ${word}`;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}m ${String(s).padStart(2, '0')}s`;
}

export function generateLevelReportPdfBytes(params: {
  evaluation: AssessmentEvaluation;
  learnerName?: string;
  locale?: AssessmentLocale;
}): Uint8Array {
  const { evaluation } = params;
  const locale: AssessmentLocale = params.locale === 'tr' ? 'tr' : 'en';
  const cleanName = params.learnerName?.trim() ? params.learnerName.trim().slice(0, 64) : '';
  const dateStr = new Date(evaluation.completedAt).toISOString().slice(0, 10);

  // A4 page: 595 x 842 pt
  const ops: string[] = [];

  const setFill = (r: number, g: number, b: number) => ops.push(`${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} rg`);
  const setStroke = (r: number, g: number, b: number) => ops.push(`${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} RG`);
  const fillRect = (x: number, y: number, w: number, h: number) => ops.push(`${x} ${y} ${w} ${h} re f`);
  const strokeRect = (x: number, y: number, w: number, h: number, lw = 1) => {
    ops.push(`${lw} w ${x} ${y} ${w} ${h} re S`);
  };
  const drawText = (
    text: string,
    x: number,
    y: number,
    size: number,
    font: 'F1' | 'F2' = 'F1',
  ) => {
    ops.push(`BT /${font} ${size} Tf 1 0 0 1 ${x} ${y} Tm (${toPdfSafeAscii(text)}) Tj ET`);
  };

  // --- TOP BRAND HEADER BANNER ---
  setFill(0.06, 0.14, 0.36); // Deep navy #0F245C
  fillRect(0, 732, 595, 110);

  // Vector EnglishMeter Emblem (shield/meter icon)
  setFill(0.18, 0.45, 0.94); // Blue accent
  fillRect(42, 764, 42, 42);
  setFill(1, 1, 1);
  drawText('EM', 48, 778, 18, 'F2');

  // Brand title & subtitle
  setFill(1, 1, 1);
  drawText('ENGLISHMETER', 98, 791, 20, 'F2');
  setFill(0.75, 0.85, 0.99);
  drawText(
    locale === 'tr'
      ? 'Kuresel Ingilizce Seviye Belirleme Merkezi - Seviye Raporu'
      : 'Global English Level Assessment Center - Level Report',
    98,
    771,
    10.5,
    'F1',
  );
  drawText('https://www.englishmeter.net/english-level-test', 98, 754, 9, 'F1');

  // Unique Report Number pill on right
  setFill(0.13, 0.24, 0.52);
  fillRect(398, 762, 155, 44);
  setFill(0.75, 0.85, 0.99);
  drawText(locale === 'tr' ? 'RAPOR NUMARASI' : 'REPORT ID', 410, 792, 8, 'F2');
  setFill(1, 1, 1);
  drawText(evaluation.reportId, 410, 774, 11, 'F2');

  // --- CANDIDATE & TEST META STRIP ---
  setFill(0.96, 0.97, 0.99);
  fillRect(42, 650, 511, 64);
  setStroke(0.84, 0.88, 0.94);
  strokeRect(42, 650, 511, 64, 0.8);

  setFill(0.35, 0.42, 0.53);
  drawText(locale === 'tr' ? 'KATILIMCI' : 'LEARNER', 56, 696, 8, 'F2');
  drawText(locale === 'tr' ? 'SINAV TURU' : 'ASSESSMENT', 240, 696, 8, 'F2');
  drawText(locale === 'tr' ? 'TARIH / SURE' : 'DATE / DURATION', 430, 696, 8, 'F2');

  setFill(0.08, 0.12, 0.22);
  drawText(
    cleanName || (locale === 'tr' ? 'Misafir Katilimci' : 'Guest Learner'),
    56,
    676,
    11.5,
    'F2',
  );
  drawText(evaluation.testTitle.slice(0, 32), 240, 676, 10.5, 'F2');
  drawText(`${dateStr}  (${formatDuration(evaluation.durationSeconds)})`, 430, 676, 10, 'F1');

  setFill(0.42, 0.48, 0.58);
  drawText(
    `${evaluation.correctCount}/${evaluation.totalQuestions} ${locale === 'tr' ? 'dogru' : 'correct'} - ${evaluation.incorrectCount} ${locale === 'tr' ? 'yanlis' : 'incorrect'} - ${evaluation.unansweredCount} ${locale === 'tr' ? 'bos' : 'unanswered'}`,
    240,
    660,
    8.5,
    'F1',
  );

  // --- PRIMARY CEFR & OVERALL PERFORMANCE CARDS ---
  // Left Card: CEFR Level
  setFill(0.93, 0.96, 1.0);
  fillRect(42, 526, 248, 108);
  setStroke(0.58, 0.75, 0.98);
  strokeRect(42, 526, 248, 108, 1.2);

  setFill(0.14, 0.32, 0.72);
  drawText(
    locale === 'tr' ? 'TAHMINI CEFR SEVIYESI' : 'ESTIMATED CEFR LEVEL',
    58,
    614,
    9,
    'F2',
  );
  setFill(0.06, 0.14, 0.36);
  drawText(evaluation.estimatedLevel, 58, 566, 40, 'F2');
  setFill(0.14, 0.32, 0.72);
  drawText(
    locale === 'tr' ? evaluation.cefrBandNameTr : evaluation.cefrBandName,
    132,
    582,
    14,
    'F2',
  );
  setFill(0.32, 0.4, 0.52);
  drawText(
    `${locale === 'tr' ? 'Olcum guveni' : 'Confidence'}: ${evaluation.confidenceLevel.toUpperCase()} (IRT)`,
    132,
    564,
    9,
    'F1',
  );
  drawText(
    locale === 'tr'
      ? 'Soru zorlugu ve olculen beceriler agirliklandirildi.'
      : 'Weighted by item difficulty & measured skills.',
    58,
    540,
    8.5,
    'F1',
  );

  // Right Card: Overall Performance / 100
  setFill(0.95, 0.99, 0.97);
  fillRect(305, 526, 248, 108);
  setStroke(0.52, 0.84, 0.72);
  strokeRect(305, 526, 248, 108, 1.2);

  setFill(0.05, 0.44, 0.32);
  drawText(
    locale === 'tr' ? 'GENEL PERFORMANS PUANI' : 'OVERALL PERFORMANCE SCORE',
    321,
    614,
    9,
    'F2',
  );
  setFill(0.04, 0.28, 0.2);
  drawText(`${evaluation.performanceScore}`, 321, 566, 40, 'F2');
  setFill(0.3, 0.44, 0.4);
  drawText('/ 100', 392, 574, 15, 'F2');

  // Progress bar inside score card
  setFill(0.84, 0.93, 0.89);
  fillRect(321, 548, 212, 8);
  setFill(0.06, 0.58, 0.42);
  fillRect(321, 548, Math.max(4, Math.round((evaluation.performanceScore / 100) * 212)), 8);

  setFill(0.32, 0.4, 0.52);
  drawText(
    `${locale === 'tr' ? 'Ham dogruluk' : 'Raw accuracy'}: ${evaluation.rawAccuracyPercent}%`,
    321,
    534,
    8.5,
    'F1',
  );

  // --- SKILL BREAKDOWN SECTION ---
  setFill(0.08, 0.12, 0.22);
  drawText(
    locale === 'tr' ? 'BECERI PUANLARI (OLCULMEYEN BECERILERE PUAN VERILMEZ)' : 'SKILL SCORES (UNMEASURED SKILLS ARE NOT SCORED)',
    42,
    498,
    10.5,
    'F2',
  );

  const skillsOrder: AssessmentSkill[] = ['grammar', 'vocabulary', 'reading', 'listening'];
  let yCursor = 468;
  for (const skill of skillsOrder) {
    const s = evaluation.skillScores[skill];
    setFill(0.98, 0.98, 0.99);
    fillRect(42, yCursor - 10, 511, 32);
    setStroke(0.89, 0.91, 0.95);
    strokeRect(42, yCursor - 10, 511, 32, 0.6);

    setFill(0.1, 0.15, 0.25);
    drawText(SKILL_LABELS[skill][locale], 54, yCursor + 6, 10, 'F2');

    if (s.measured && s.score100 !== null && s.estimatedLevel) {
      // Bar background
      setFill(0.9, 0.93, 0.97);
      fillRect(225, yCursor + 4, 190, 9);
      setFill(0.18, 0.45, 0.94);
      fillRect(225, yCursor + 4, Math.max(4, Math.round((s.score100 / 100) * 190)), 9);

      setFill(0.08, 0.14, 0.28);
      drawText(
        `${s.score100}/100  (${s.estimatedLevel})  -  ${s.correct}/${s.total}`,
        426,
        yCursor + 6,
        9.5,
        'F2',
      );
    } else {
      setFill(0.48, 0.53, 0.62);
      drawText(
        locale === 'tr' ? 'Bu sinavda olculmedi' : 'Not assessed in this test',
        225,
        yCursor + 6,
        9.5,
        'F1',
      );
    }
    yCursor -= 38;
  }

  // Speaking & Writing explicit scope line
  setFill(0.99, 0.96, 0.89);
  fillRect(42, 286, 511, 34);
  setStroke(0.93, 0.78, 0.42);
  strokeRect(42, 286, 511, 34, 0.8);
  setFill(0.55, 0.34, 0.04);
  drawText(
    locale === 'tr'
      ? 'Speaking ve Writing: Bu sinavda olculmedi. Genel sonuc bu becerileri kapsamaz.'
      : 'Speaking & Writing: Not assessed in this test. Overall estimate excludes these skills.',
    54,
    300,
    9,
    'F2',
  );

  // --- STRENGTHS & PRIORITY FOCUS TOPICS ---
  setFill(0.08, 0.12, 0.22);
  drawText(locale === 'tr' ? 'GUCLU KONULAR' : 'STRONG AREAS', 42, 260, 10, 'F2');
  drawText(locale === 'tr' ? 'ONCELIKLI GELISIM ALANLARI' : 'PRIORITY FOCUS AREAS', 306, 260, 10, 'F2');

  const strongList = evaluation.strongTopics.slice(0, 4);
  const weakList = evaluation.weakTopics.slice(0, 4);

  setFill(0.14, 0.42, 0.28);
  if (strongList.length) {
    strongList.forEach((item, idx) => {
      drawText(`+ ${item.topic.slice(0, 32)} (${item.percentage}%)`, 42, 240 - idx * 16, 9, 'F1');
    });
  } else {
    setFill(0.45, 0.5, 0.58);
    drawText(locale === 'tr' ? 'Daha fazla soruyla tespit edilir.' : 'Complete a longer test to map strengths.', 42, 240, 9, 'F1');
  }

  setFill(0.68, 0.18, 0.18);
  if (weakList.length) {
    weakList.forEach((item, idx) => {
      drawText(`- ${item.topic.slice(0, 32)} (${item.percentage}%)`, 306, 240 - idx * 16, 9, 'F1');
    });
  } else {
    setFill(0.14, 0.42, 0.28);
    drawText(locale === 'tr' ? 'Belirgin zayif konu saptanmadi.' : 'No critical weak areas detected.', 306, 240, 9, 'F1');
  }

  // --- OFFICIAL DISCLAIMER BOX (MANDATORY) ---
  setFill(0.96, 0.96, 0.98);
  fillRect(42, 74, 511, 88);
  setStroke(0.76, 0.8, 0.88);
  strokeRect(42, 74, 511, 88, 1);

  setFill(0.15, 0.2, 0.32);
  drawText(
    locale === 'tr' ? 'ONEMLI BILGILENDIRME - RESMI SERTIFIKA DEGILDIR' : 'IMPORTANT NOTICE - NOT AN OFFICIAL CERTIFICATE',
    54,
    144,
    9,
    'F2',
  );

  const disclaimerText =
    locale === 'tr'
      ? 'Bu EnglishMeter Seviye Raporu yalnizca kisisel egitim ve seviye takibi icin hazirlanmis gayriresmi bir olcum tahminidir. Resmi veya akredite bir dil sertifikasi (IELTS, TOEFL, Cambridge, YDS veya resmi CEFR belgesi) yerine gecmez. Olculmeyen beceriler (ozellikle Speaking ve Writing) genel tahmine dahil edilmemistir.'
      : 'This EnglishMeter Level Report is an unofficial self-assessment estimate created for personal study guidance. It is NOT an official, accredited, or certified language qualification (such as IELTS, TOEFL, Cambridge, or certified CEFR accreditation). Skills not assessed in this test (including Speaking and Writing) are excluded from the reported estimate.';

  const disclaimerLines = wrapText(disclaimerText, 92);
  setFill(0.32, 0.37, 0.46);
  disclaimerLines.slice(0, 4).forEach((line, idx) => {
    drawText(line, 54, 128 - idx * 13, 8.2, 'F1');
  });

  // Footer
  setFill(0.48, 0.53, 0.62);
  drawText(
    `Generated by EnglishMeter.net  |  Report ID: ${evaluation.reportId}  |  Date: ${dateStr}`,
    42,
    42,
    8,
    'F1',
  );

  // Assemble valid PDF 1.4 document with exact byte xref offsets
  const contentStream = ops.join('\n');
  const encoder = new TextEncoder();
  const streamBytes = encoder.encode(contentStream);

  const objects: string[] = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n',
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
    `6 0 obj\n<< /Length ${streamBytes.length} >>\nstream\n${contentStream}\nendstream\nendobj\n`,
  ];

  const header = '%PDF-1.4\n';
  const chunks: Uint8Array[] = [encoder.encode(header)];
  const offsets: number[] = [0];
  let cursor = chunks[0].length;

  for (const obj of objects) {
    offsets.push(cursor);
    const bytes = encoder.encode(obj);
    chunks.push(bytes);
    cursor += bytes.length;
  }

  const xrefStart = cursor;
  const xrefLines = [
    'xref',
    `0 ${objects.length + 1}`,
    '0000000000 65535 f ',
    ...offsets.slice(1).map((off) => `${String(off).padStart(10, '0')} 00000 n `),
    'trailer',
    `<< /Size ${objects.length + 1} /Root 1 0 R >>`,
    'startxref',
    `${xrefStart}`,
    '%%EOF\n',
  ];
  chunks.push(encoder.encode(xrefLines.join('\n')));

  const totalLength = chunks.reduce((sum, c) => sum + c.length, 0);
  const result = new Uint8Array(totalLength);
  let pos = 0;
  for (const c of chunks) {
    result.set(c, pos);
    pos += c.length;
  }
  return result;
}

export function downloadLevelReportPdf(params: {
  evaluation: AssessmentEvaluation;
  learnerName?: string;
  locale?: AssessmentLocale;
}): void {
  if (typeof window === 'undefined') return;
  const bytes = generateLevelReportPdfBytes(params);
  const blob = new Blob([bytes.buffer as ArrayBuffer], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `EnglishMeter-Level-Report-${params.evaluation.reportId}.pdf`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 10000);
}
