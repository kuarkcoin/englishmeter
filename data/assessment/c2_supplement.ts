import type { CEFRLevel } from '@/lib/placement';

export type CuratedBankItem = {
  id: string;
  skill: 'grammar' | 'vocabulary';
  level: CEFRLevel;
  topic: string;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
};

/**
 * High-precision supplemental CEFR items strengthening underrepresented bands
 * (notably C2 vocabulary/grammar and B2/A2/B1 contextual vocabulary) without filler.
 */
export const ASSESSMENT_SUPPLEMENT_BANK: readonly CuratedBankItem[] = [
  // --- C2 VOCABULARY (20 items) ---
  {
    id: 'sup-v-c2-01', skill: 'vocabulary', level: 'C2', topic: 'Academic Register & Precision',
    prompt: 'The committee praised the report for its ___ analysis, noting that every claim was backed by verifiable longitudinal data.',
    options: ['rigorous', 'frivolous', 'perfunctory', 'capricious'], correctIndex: 0,
    explanation: 'Rigorous means thorough, disciplined, and exact—fitting an analysis supported by verifiable data.',
  },
  {
    id: 'sup-v-c2-02', skill: 'vocabulary', level: 'C2', topic: 'Nuanced Verbs',
    prompt: 'Far from resolving the dispute, the spokesperson’s off-the-cuff remark served only to ___ tensions between the two ministries.',
    options: ['assuage', 'exacerbate', 'corroborate', 'ameliorate'], correctIndex: 1,
    explanation: 'Exacerbate means to make an existing problem or tension worse. Assuage and ameliorate mean to ease or improve.',
  },
  {
    id: 'sup-v-c2-03', skill: 'vocabulary', level: 'C2', topic: 'Formal Adjectives',
    prompt: 'Because the witness’s account was completely ___ with the timestamped security logs, the tribunal dismissed the allegation.',
    options: ['congruent', 'tantamount', 'incompatible', 'indispensable'], correctIndex: 2,
    explanation: 'Incompatible with means unable to coexist or agree with—explaining why the tribunal dismissed the allegation.',
  },
  {
    id: 'sup-v-c2-04', skill: 'vocabulary', level: 'C2', topic: 'Collocations & Idiomatic Precision',
    prompt: 'The historian warned against viewing seventeenth-century diplomacy through the ___ of modern nation-states.',
    options: ['vortex', 'remnant', 'threshold', 'prism'], correctIndex: 3,
    explanation: 'Viewing something "through the prism of" is an idiomatic C2 collocation meaning interpreting it from a particular conceptual perspective.',
  },
  {
    id: 'sup-v-c2-05', skill: 'vocabulary', level: 'C2', topic: 'Lexical Nuance',
    prompt: 'Her critique was incisive yet remarkably ___; even opponents acknowledged the fairness of her argument.',
    options: ['measured', 'vitriolic', 'tendentious', 'bellicose'], correctIndex: 0,
    explanation: 'Measured describes a calm, balanced, and carefully restrained tone, contrasting with vitriolic, tendentious, or bellicose.',
  },
  {
    id: 'sup-v-c2-06', skill: 'vocabulary', level: 'C2', topic: 'Academic Nouns',
    prompt: 'The sudden withdrawal of the lead investor proved to be the ___ for a sweeping overhaul of the firm’s governance.',
    options: ['detriment', 'catalyst', 'vestige', 'impasse'], correctIndex: 1,
    explanation: 'A catalyst is an event or factor that precipitates significant change.',
  },
  {
    id: 'sup-v-c2-07', skill: 'vocabulary', level: 'C2', topic: 'Nuanced Verbs',
    prompt: 'The treaty contains a safeguard clause designed to ___ any unilateral attempt to alter maritime boundaries.',
    options: ['foster', 'espouse', 'forestall', 'proliferate'], correctIndex: 2,
    explanation: 'Forestall means to prevent or obstruct an anticipated action by taking advance measures.',
  },
  {
    id: 'sup-v-c2-08', skill: 'vocabulary', level: 'C2', topic: 'Formal Adjectives',
    prompt: 'Though once considered a radical fringe proposal, congestion pricing has become ___ in major European capitals.',
    options: ['ephemeral', 'clandestine', 'obsolete', 'ubiquitous'], correctIndex: 3,
    explanation: 'Ubiquitous means present or found everywhere, contrasting with its earlier status as a fringe proposal.',
  },
  {
    id: 'sup-v-c2-09', skill: 'vocabulary', level: 'C2', topic: 'Precision in Argument',
    prompt: 'The essay’s central thesis rests on a ___ premise: it assumes correlation automatically implies causation.',
    options: ['flawed', 'cogent', 'lucid', 'unassailable'], correctIndex: 0,
    explanation: 'Confusing correlation with causation is a logical error, making the premise flawed rather than cogent or unassailable.',
  },
  {
    id: 'sup-v-c2-10', skill: 'vocabulary', level: 'C2', topic: 'Collocations',
    prompt: 'Negotiators worked through the night to hammer out a compromise that would be ___ to all member delegations.',
    options: ['impervious', 'palatable', 'detrimental', 'tangential'], correctIndex: 1,
    explanation: 'Palatable to someone means acceptable or agreeable to them—a standard C2 collocation in diplomacy and policy.',
  },
  {
    id: 'sup-v-c2-11', skill: 'vocabulary', level: 'C2', topic: 'Nuanced Verbs',
    prompt: 'Independent laboratory replications subsequently ___ the research team’s initial findings on battery longevity.',
    options: ['refuted', 'obscured', 'corroborated', 'circumvented'], correctIndex: 2,
    explanation: 'Corroborate means to confirm or give independent support to a claim or finding.',
  },
  {
    id: 'sup-v-c2-12', skill: 'vocabulary', level: 'C2', topic: 'Formal Adjectives',
    prompt: 'Given the ___ nature of commodity markets, long-term price forecasts should always incorporate wide confidence bands.',
    options: ['immutable', 'stagnant', 'placid', 'volatile'], correctIndex: 3,
    explanation: 'Volatile means liable to change rapidly and unpredictably, explaining why wide confidence bands are required.',
  },
  {
    id: 'sup-v-c2-13', skill: 'vocabulary', level: 'C2', topic: 'Abstract Nouns',
    prompt: 'After three rounds of talks failed to narrow the gap on tariffs, negotiations reached a complete ___.',
    options: ['impasse', 'consensus', 'panacea', 'harbinger'], correctIndex: 0,
    explanation: 'An impasse is a deadlock in which no progress seems possible.',
  },
  {
    id: 'sup-v-c2-14', skill: 'vocabulary', level: 'C2', topic: 'Nuanced Verbs',
    prompt: 'By focusing exclusively on short-term quarterly profits, the board risked ___ the brand equity built over decades.',
    options: ['bolstering', 'eroding', 'vindicating', 'ratifying'], correctIndex: 1,
    explanation: 'Erode means to gradually wear away or weaken something valuable such as trust or brand equity.',
  },
  {
    id: 'sup-v-c2-15', skill: 'vocabulary', level: 'C2', topic: 'Formal Adjectives',
    prompt: 'The documentary offers a ___ portrait of rural artisans, capturing both the quiet dignity and the economic precarity of their craft.',
    options: ['reductive', 'cursory', 'nuanced', 'trite'], correctIndex: 2,
    explanation: 'Nuanced means characterized by subtle distinctions and balanced depth rather than oversimplification.',
  },
  {
    id: 'sup-v-c2-16', skill: 'vocabulary', level: 'C2', topic: 'Precision Verbs',
    prompt: 'Critics argued that the vague wording of the bylaw gave local inspectors excessive ___ in issuing fines.',
    options: ['scrutiny', 'austerity', 'remorse', 'latitude'], correctIndex: 3,
    explanation: 'Latitude means scope for freedom of action or judgment.',
  },
  {
    id: 'sup-v-c2-17', skill: 'vocabulary', level: 'C2', topic: 'Collocations',
    prompt: 'The newly discovered letters shed fresh light on a chapter of scientific history long ___ in controversy.',
    options: ['shrouded', 'perched', 'tethered', 'anchored'], correctIndex: 0,
    explanation: '"Shrouded in controversy" (or mystery/secrecy) is a fixed C2 collocation.',
  },
  {
    id: 'sup-v-c2-18', skill: 'vocabulary', level: 'C2', topic: 'Formal Adjectives',
    prompt: 'Even the most ___ observer would have struggled to detect the micro-fracture without high-magnification imaging.',
    options: ['negligent', 'astute', 'apathetic', 'credulous'], correctIndex: 1,
    explanation: 'Astute means sharp-witted and perceptive; the sentence emphasizes that even a highly perceptive observer could miss the tiny flaw.',
  },
  {
    id: 'sup-v-c2-19', skill: 'vocabulary', level: 'C2', topic: 'Abstract Nouns',
    prompt: 'Digital tools are valuable aids in education, but they are no ___ for well-trained teachers and small class sizes.',
    options: ['precursor', 'caveat', 'panacea', 'corollary'], correctIndex: 2,
    explanation: 'A panacea is a cure-all or universal solution; "no panacea for" is a classic C2 construction.',
  },
  {
    id: 'sup-v-c2-20', skill: 'vocabulary', level: 'C2', topic: 'Nuanced Verbs',
    prompt: 'Rather than issuing an outright refusal, the minister ___ the question by citing ongoing interdepartmental consultations.',
    options: ['precipitated', 'substantiated', 'enunciated', 'sidestepped'], correctIndex: 3,
    explanation: 'Sidestep a question means to avoid answering it directly.',
  },

  // --- C2 GRAMMAR (15 items) ---
  {
    id: 'sup-g-c2-01', skill: 'grammar', level: 'C2', topic: 'Negative Inversion',
    prompt: 'Not until the final audit report had been published ___ the true extent of the shortfall.',
    options: ['did the board grasp', 'the board grasped', 'grasped the board', 'had the board grasping'], correctIndex: 0,
    explanation: 'When "Not until + clause" fronts a sentence, the main clause requires subject-auxiliary inversion: "did the board grasp".',
  },
  {
    id: 'sup-g-c2-02', skill: 'grammar', level: 'C2', topic: 'Subjunctive & Formal Conditionals',
    prompt: '___ the ferry service to be suspended overnight, passengers will be transferred to the coastal rail line.',
    options: ['Should be', 'Were', 'Had', 'Unless'], correctIndex: 1,
    explanation: 'Inverted formal second/future conditional uses "Were + subject + to-infinitive" ("Were the ferry service to be suspended...").',
  },
  {
    id: 'sup-g-c2-03', skill: 'grammar', level: 'C2', topic: 'Concessive Clauses',
    prompt: 'Compelling ___ the statistical model may appear, it fails to account for sudden regulatory shocks.',
    options: ['although', 'however', 'as', 'despite'], correctIndex: 2,
    explanation: 'Adjective + "as/though" + subject + verb expresses formal concession ("Compelling as the model may appear...").',
  },
  {
    id: 'sup-g-c2-04', skill: 'grammar', level: 'C2', topic: 'Cleft & Fronted Structures',
    prompt: 'Little ___ that a routine soil sample would overturn three decades of geological consensus.',
    options: ['the researchers suspected', 'suspected the researchers', 'had suspected the researchers', 'did the researchers suspect'], correctIndex: 3,
    explanation: 'Restrictive adverbial "Little" at the start of a clause triggers inversion with an auxiliary: "Little did the researchers suspect".',
  },
  {
    id: 'sup-g-c2-05', skill: 'grammar', level: 'C2', topic: 'Participle Clauses',
    prompt: '___ in haste without peer review, the policy brief contained several contradictory projections.',
    options: ['Drafted', 'Drafting', 'Having drafted', 'To draft'], correctIndex: 0,
    explanation: 'The policy brief is the passive recipient of drafting, requiring the past participle "Drafted".',
  },
  {
    id: 'sup-g-c2-06', skill: 'grammar', level: 'C2', topic: 'Formal Subjunctive',
    prompt: 'The oversight charter stipulates that every procurement bid ___ independently verified prior to award.',
    options: ['is being', 'be', 'was', 'has been'], correctIndex: 1,
    explanation: 'Mandative verbs like stipulate, require, and insist take the bare infinitive subjunctive ("be verified") in formal English.',
  },
  {
    id: 'sup-g-c2-07', skill: 'grammar', level: 'C2', topic: 'Ellipsis & Substitution',
    prompt: 'The northern reservoir reached capacity two weeks earlier than ___ in any previous decade.',
    options: ['was it', 'it did reached', 'it had', 'has it'], correctIndex: 2,
    explanation: 'Ellipsis avoids repeating "reached capacity" by using the past perfect auxiliary "it had" to match the earlier reference period.',
  },
  {
    id: 'sup-g-c2-08', skill: 'grammar', level: 'C2', topic: 'Prepositional Relative Clauses',
    prompt: 'The archive preserves over forty treaties, the earliest ___ dates back to 1648.',
    options: ['of them', 'which of', 'whose', 'of which'], correctIndex: 3,
    explanation: 'A non-defining quantifier relative clause requires "of which" (not "of them", which would create a comma splice).',
  },
  {
    id: 'sup-g-c2-09', skill: 'grammar', level: 'C2', topic: 'Unreal Past & Hypotheticals',
    prompt: 'But for the timely intervention of the coastal engineers, the seawall ___ during the November storm.',
    options: ['would have collapsed', 'will collapse', 'collapsed', 'had collapsed'], correctIndex: 0,
    explanation: '"But for + noun phrase" acts as an implied third-conditional clause ("If it had not been for..."), pairing with "would have + past participle".',
  },
  {
    id: 'sup-g-c2-10', skill: 'grammar', level: 'C2', topic: 'Complex Passive & Reporting',
    prompt: 'The manuscript is widely believed ___ by an anonymous scholar working in Padua around 1510.',
    options: ['to be composing', 'to have been composed', 'having been composed', 'that it was composed'], correctIndex: 1,
    explanation: 'Passive reporting verb + perfect passive infinitive ("to have been composed") refers to a completed past passive action.',
  },
  {
    id: 'sup-g-c2-11', skill: 'grammar', level: 'C2', topic: 'Comparative Correlatives',
    prompt: 'So intricate ___ the interlocking stonework that no mortar was required to stabilize the arch.',
    options: ['it was', 'were', 'was', 'being'], correctIndex: 2,
    explanation: '"So + adjective" fronted for emphasis triggers subject-verb inversion; "stonework" is uncountable singular, so "was" agrees.',
  },
  {
    id: 'sup-g-c2-12', skill: 'grammar', level: 'C2', topic: 'Discourse Connectors',
    prompt: 'The pilot programme reduced transit times by twelve percent; ___, operating costs declined modestly.',
    options: ['nonetheless', 'conversely', 'whereas', 'moreover'], correctIndex: 3,
    explanation: 'Both clauses present positive outcomes; "moreover" adds reinforcing information, whereas nonetheless/conversely/whereas express contrast.',
  },
  {
    id: 'sup-g-c2-13', skill: 'grammar', level: 'C2', topic: 'Inversion after "Only"',
    prompt: 'Only by cross-referencing satellite imagery with ground surveys ___ to map the seasonal wetland accurately.',
    options: ['were ecologists able', 'ecologists were able', 'able were ecologists', 'ecologists had been able'], correctIndex: 0,
    explanation: 'Fronted "Only by + -ing" requires subject-auxiliary inversion in the main clause: "were ecologists able".',
  },
  {
    id: 'sup-g-c2-14', skill: 'grammar', level: 'C2', topic: 'Mixed Conditionals',
    prompt: 'Had the municipality invested in underground cabling twenty years ago, residents ___ prolonged outages today.',
    options: ['would not have faced', 'would not be facing', 'will not face', 'did not face'], correctIndex: 1,
    explanation: 'Past unreal condition ("Had... invested") + present ongoing result ("today") uses the mixed conditional "would not be facing".',
  },
  {
    id: 'sup-g-c2-15', skill: 'grammar', level: 'C2', topic: 'Nominalisation & Clauses',
    prompt: '___ struck the panel most forcefully was the candidate’s refusal to overstate preliminary evidence.',
    options: ['That', 'Which', 'What', 'It'], correctIndex: 2,
    explanation: 'The nominal relative pronoun "What" ("The thing that") introduces the subject clause of a wh-cleft sentence.',
  },

  // --- B2 & A2 & B1 CONTEXTUAL VOCABULARY REINFORCEMENT (15 items) ---
  {
    id: 'sup-v-b2-01', skill: 'vocabulary', level: 'B2', topic: 'Workplace Collocations',
    prompt: 'Before launching the redesigned app, the team conducted usability trials to ___ any confusing navigation steps.',
    options: ['iron out', 'put off', 'bring up', 'fall through'], correctIndex: 0,
    explanation: 'Iron out means to resolve small remaining problems or difficulties.',
  },
  {
    id: 'sup-v-b2-02', skill: 'vocabulary', level: 'B2', topic: 'Academic & Analytical Vocabulary',
    prompt: 'Although the two surveys used different sample sizes, their findings are remarkably ___.',
    options: ['hesitant', 'consistent', 'reluctant', 'abrupt'], correctIndex: 1,
    explanation: 'Consistent means matching or showing steady agreement across different observations.',
  },
  {
    id: 'sup-v-b2-03', skill: 'vocabulary', level: 'B2', topic: 'Cause & Consequence Vocabulary',
    prompt: 'Prolonged drought in the southern valley had a ___ impact on this season’s olive harvest.',
    options: ['trivial', 'lenient', 'severe', 'casual'], correctIndex: 2,
    explanation: 'Severe describes something very serious or harsh in its impact.',
  },
  {
    id: 'sup-v-b2-04', skill: 'vocabulary', level: 'B2', topic: 'Verb-Noun Collocations',
    prompt: 'The museum has launched a public appeal to ___ funds for restoring the historic clock tower.',
    options: ['lift', 'grow', 'earn', 'raise'], correctIndex: 3,
    explanation: '"Raise funds" is the natural English collocation for collecting money for a cause or project.',
  },
  {
    id: 'sup-v-b2-05', skill: 'vocabulary', level: 'B2', topic: 'Precision Adjectives',
    prompt: 'A ___ schedule allows parents to adjust their starting hours without reducing their weekly workload.',
    options: ['flexible', 'fragile', 'stubborn', 'narrow'], correctIndex: 0,
    explanation: 'Flexible describes a schedule or arrangement that can easily be adapted.',
  },
  {
    id: 'sup-v-b1-01', skill: 'vocabulary', level: 'B1', topic: 'Travel & Daily Decisions',
    prompt: 'We decided to ___ our hotel reservation two months early because rooms sell out fast in August.',
    options: ['cancel', 'confirm', 'forget', 'borrow'], correctIndex: 1,
    explanation: 'Confirm a reservation means to make it definite and secure.',
  },
  {
    id: 'sup-v-b1-02', skill: 'vocabulary', level: 'B1', topic: 'Everyday Phrasal Verbs',
    prompt: 'Could you ___ the music slightly? I am trying to finish an important phone call.',
    options: ['turn on', 'turn up', 'turn down', 'turn into'], correctIndex: 2,
    explanation: 'Turn down means to lower the volume of music or a device.',
  },
  {
    id: 'sup-v-b1-03', skill: 'vocabulary', level: 'B1', topic: 'Communication Vocabulary',
    prompt: 'Please ___ your receipt in case you need to exchange the jacket next week.',
    options: ['drop', 'spend', 'waste', 'keep'], correctIndex: 3,
    explanation: 'Keep a receipt means to hold onto it for future use.',
  },
  {
    id: 'sup-v-b1-04', skill: 'vocabulary', level: 'B1', topic: 'Work & Study Vocabulary',
    prompt: 'She asked her colleague to ___ her presentation slides for spelling errors before the meeting.',
    options: ['check', 'invent', 'hide', 'ignore'], correctIndex: 0,
    explanation: 'Check for errors means to examine something carefully to make sure it is correct.',
  },
  {
    id: 'sup-v-b1-05', skill: 'vocabulary', level: 'B1', topic: 'Health & Habits',
    prompt: 'Taking short walking breaks during the day helps me ___ better in the afternoon.',
    options: ['complain', 'concentrate', 'hesitate', 'interrupt'], correctIndex: 1,
    explanation: 'Concentrate means to focus your attention clearly on a task.',
  },
  {
    id: 'sup-v-a2-01', skill: 'vocabulary', level: 'A2', topic: 'Shopping & Services',
    prompt: 'The train ticket was too expensive, so we chose a cheaper ___ by coach.',
    options: ['kitchen', 'weather', 'journey', 'sweater'], correctIndex: 2,
    explanation: 'A journey is an act of travelling from one place to another.',
  },
  {
    id: 'sup-v-a2-02', skill: 'vocabulary', level: 'A2', topic: 'Everyday Objects',
    prompt: 'My phone battery is almost empty. Do you have a ___ I can use for ten minutes?',
    options: ['pillow', 'blanket', 'mirror', 'charger'], correctIndex: 3,
    explanation: 'A charger supplies electrical power to recharge a phone battery.',
  },
  {
    id: 'sup-v-a2-03', skill: 'vocabulary', level: 'A2', topic: 'Feelings & Descriptions',
    prompt: 'Liam was very ___ after walking twelve kilometres up the mountain trail.',
    options: ['tired', 'noisy', 'empty', 'wooden'], correctIndex: 0,
    explanation: 'Tired describes needing rest after physical effort.',
  },
  {
    id: 'sup-v-a2-04', skill: 'vocabulary', level: 'A2', topic: 'Directions & Places',
    prompt: 'Walk straight ahead for two blocks and turn left at the ___.',
    options: ['breakfast', 'crossroads', 'suitcase', 'calendar'], correctIndex: 1,
    explanation: 'A crossroads is a place where two roads meet and cross each other.',
  },
  {
    id: 'sup-v-a2-05', skill: 'vocabulary', level: 'A2', topic: 'Time & Plans',
    prompt: 'Our flight leaves early tomorrow, so I set my ___ for five thirty.',
    options: ['ticket', 'envelope', 'alarm', 'spoon'], correctIndex: 2,
    explanation: 'An alarm wakes you up at a chosen time.',
  },
];
