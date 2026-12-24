'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Mic, PenTool, ShieldAlert, CheckSquare, ArrowRight } from 'lucide-react';
import type { CEFRLevel } from '@/lib/placement';

type PromptSet = {
  level: CEFRLevel;
  speakingPrompt: string;
  writingPrompt: string;
  targetWords: number;
  checklist: string[];
};

const WORKSHOP_PROMPTS: readonly PromptSet[] = [
  {
    level: 'A1',
    speakingPrompt: 'Introduce yourself in 4–5 simple sentences: name, city, job or studies, and one hobby you enjoy.',
    writingPrompt: 'Write a short message (40–60 words) inviting a friend to visit your home this weekend. Include the day, time, and what you will do.',
    targetWords: 45,
    checklist: ['Clear subject + verb in every sentence', 'Correct basic prepositions (at, on, in)', 'Simple greeting and closing'],
  },
  {
    level: 'A2',
    speakingPrompt: 'Describe a memorable weekend trip or family meal from the past year. Explain where you went and why you liked it.',
    writingPrompt: 'Write an email (70–100 words) to a colleague explaining why you will arrive 30 minutes late tomorrow and suggesting a solution.',
    targetWords: 80,
    checklist: ['Accurate past simple or future forms', 'Basic linking words (because, so, but)', 'Polite opening and clear request'],
  },
  {
    level: 'B1',
    speakingPrompt: 'Should remote work remain optional for office jobs? Give your opinion with two clear reasons and one real example.',
    writingPrompt: 'Write a structured paragraph (120–160 words) comparing studying online with attending a physical classroom. State your preference and justify it.',
    targetWords: 130,
    checklist: ['Clear topic sentence and conclusion', 'Connectors showing contrast and reason (however, although, therefore)', 'Consistent tense control'],
  },
  {
    level: 'B2',
    speakingPrompt: 'Discuss one technological change transforming your field or daily life. Weigh both its practical benefits and an unintended drawback.',
    writingPrompt: 'Write a short analytical essay (180–220 words) evaluating whether cities should restrict private cars in historic centres.',
    targetWords: 180,
    checklist: ['Balanced argument addressing counterpoints', 'Precise B2 collocations and complex clauses', 'Cohesive paragraph transitions'],
  },
  {
    level: 'C1',
    speakingPrompt: 'Argue for or against standardized language testing in university admissions, addressing validity, fairness, and practical alternatives.',
    writingPrompt: 'Write a concise position paper (220–280 words) examining how short-form algorithmic media affects deep reading habits and civic debate.',
    targetWords: 220,
    checklist: ['Nuanced thesis with hedged academic register', 'Varied syntax (inversion, participle clauses, nominalisation)', 'Cohesive logical progression without repetition'],
  },
  {
    level: 'C2',
    speakingPrompt: 'Evaluate the tension between institutional transparency and candid decision-making in public governance, using concrete analogies.',
    writingPrompt: 'Write a refined editorial (260–320 words) exploring whether quantitative performance metrics clarify institutional goals or inevitably distort them.',
    targetWords: 260,
    checklist: ['Effortless precision in lexical nuance and register', 'Sophisticated rhetorical structure and rhetorical signposting', 'Zero mechanical filler; every sentence advances the argument'],
  },
];

export default function SpeakingWritingWorkshop() {
  const [selectedLevel, setSelectedLevel] = useState<CEFRLevel>('B1');
  const [draft, setDraft] = useState('');
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  const prompt = useMemo(
    () => WORKSHOP_PROMPTS.find((p) => p.level === selectedLevel) ?? WORKSHOP_PROMPTS[2],
    [selectedLevel],
  );

  const wordCount = useMemo(
    () => draft.trim().split(/\s+/).filter(Boolean).length,
    [draft],
  );

  const sentenceCount = useMemo(
    () => draft.split(/[.!?]+/).map((s) => s.trim()).filter(Boolean).length,
    [draft],
  );

  return (
    <div className="space-y-8">
      {/* STRICT INTEGRITY NOTICE */}
      <section
        role="note"
        className="rounded-2xl border border-amber-300 bg-amber-50 p-5 text-amber-950 dark:border-amber-700/70 dark:bg-amber-950/40 dark:text-amber-100"
      >
        <div className="flex items-start gap-3">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-700 dark:text-amber-300" aria-hidden="true" />
          <div className="space-y-1 text-sm">
            <h2 className="font-black">Practice & Self-Check Only — No Automated CEFR Score Issued</h2>
            <p className="leading-relaxed">
              Reliable CEFR certification for Speaking (pronunciation, prosody, spontaneous interaction) and Writing
              (discourse coherence, communicative adequacy) requires calibrated human raters or validated multimodal
              scoring infrastructure. EnglishMeter intentionally does <strong>not</strong> fabricate a CEFR level or
              0–100 score for Speaking or Writing until calibrated evaluation is ready.
            </p>
          </div>
        </div>
      </section>

      {/* LEVEL SELECTOR */}
      <div className="flex flex-wrap items-center gap-2">
        {WORKSHOP_PROMPTS.map((item) => (
          <button
            key={item.level}
            type="button"
            onClick={() => {
              setSelectedLevel(item.level);
              setChecked({});
            }}
            className={`min-h-11 rounded-xl border px-4 py-2 text-sm font-black transition ${
              selectedLevel === item.level
                ? 'border-blue-600 bg-blue-600 text-white shadow-sm'
                : 'border-slate-200 bg-white text-slate-700 hover:border-blue-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
            }`}
          >
            {item.level} Task
          </button>
        ))}
      </div>

      {/* SPEAKING MODULE */}
      <section className="em-card rounded-3xl p-6 sm:p-8" aria-labelledby="speaking-task-heading">
        <div className="flex items-center gap-2 text-blue-700 dark:text-blue-300">
          <Mic className="h-5 w-5" aria-hidden="true" />
          <span className="text-xs font-black uppercase tracking-wider">Speaking Practice · {prompt.level}</span>
        </div>
        <h2 id="speaking-task-heading" className="mt-2 text-2xl font-black text-slate-900 dark:text-slate-50">
          Structured Speaking Prompt
        </h2>
        <p className="mt-3 rounded-2xl border border-blue-100 bg-blue-50/70 p-4 text-base font-medium leading-relaxed text-slate-900 dark:border-blue-900/60 dark:bg-blue-950/30 dark:text-slate-100">
          {prompt.speakingPrompt}
        </p>
        <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
          Practice speaking aloud for 60–90 seconds, or launch EnglishMeter’s interactive transcript conversation coach
          for everyday dialogues with instant phrasing suggestions.
        </p>
        <div className="mt-4">
          <Link
            href="/speaking"
            className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white hover:bg-blue-700"
          >
            Open Interactive Speaking Coach
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* WRITING MODULE */}
      <section className="em-card rounded-3xl p-6 sm:p-8" aria-labelledby="writing-task-heading">
        <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300">
          <PenTool className="h-5 w-5" aria-hidden="true" />
          <span className="text-xs font-black uppercase tracking-wider">Writing Workshop · {prompt.level}</span>
        </div>
        <h2 id="writing-task-heading" className="mt-2 text-2xl font-black text-slate-900 dark:text-slate-50">
          Guided Writing Prompt & CEFR Rubric Self-Check
        </h2>
        <p className="mt-3 rounded-2xl border border-emerald-100 bg-emerald-50/70 p-4 text-base font-medium leading-relaxed text-slate-900 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-slate-100">
          {prompt.writingPrompt}
        </p>

        <textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          rows={7}
          placeholder={`Write your ${prompt.level} response here (target ~${prompt.targetWords}+ words)...`}
          className="em-input mt-4 w-full text-sm leading-relaxed"
        />

        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
          <span>
            Words: <strong className={wordCount >= prompt.targetWords ? 'text-emerald-600 dark:text-emerald-400' : ''}>{wordCount}</strong> / target {prompt.targetWords}+ · Sentences: <strong>{sentenceCount}</strong>
          </span>
          <span>Saved locally in this tab only · Not auto-graded as an official CEFR score</span>
        </div>

        <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-700 dark:bg-slate-800/50">
          <h3 className="flex items-center gap-2 text-sm font-black text-slate-900 dark:text-slate-100">
            <CheckSquare className="h-4 w-4 text-blue-600" aria-hidden="true" />
            {prompt.level} Self-Assessment Checklist
          </h3>
          <div className="mt-3 space-y-2">
            {prompt.checklist.map((item) => (
              <label key={item} className="flex cursor-pointer items-start gap-2.5 text-sm text-slate-700 dark:text-slate-200">
                <input
                  type="checkbox"
                  checked={Boolean(checked[item])}
                  onChange={(e) => setChecked((prev) => ({ ...prev, [item]: e.target.checked }))}
                  className="mt-1 h-4 w-4 rounded border-slate-300 text-blue-600"
                />
                <span>{item}</span>
              </label>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
