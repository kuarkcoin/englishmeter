import type { AssessmentPassage } from '@/lib/assessment/types';

export type CuratedReadingItem = {
  id: string;
  level: 'C2';
  topic: string;
  passageId: string;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
};

export const C2_READING_PASSAGES: readonly AssessmentPassage[] = [
  {
    id: 'c2-read-p1',
    title: 'The Paradox of Metric-Driven Governance',
    text: 'When institutions translate complex civic ambitions into quantifiable targets, the metric frequently ceases to serve as a neutral thermometer and begins to act as a thermostat. Economists refer to this distortion as Goodhart’s Law: once a measure becomes a target, it forfeits its reliability as a measure. In municipal transit, for instance, rewarding operators strictly for punctual departures can inadvertently incentivize drivers to bypass crowded stops rather than absorb boarding delays. The resulting dashboard looks exemplary even as commuter trust erodes. None of this implies that measurement should be abandoned; rather, resilient governance pairs quantitative indicators with qualitative audits and rotating benchmarks so that gaming the score never becomes cheaper than improving the underlying service.',
  },
  {
    id: 'c2-read-p2',
    title: 'Reinterpreting Urban Soundscapes',
    text: 'For much of the twentieth century, acoustic planning treated city noise exclusively as an engineering nuisance to be suppressed through barriers and decibel caps. Contemporary urban acousticians, however, argue that silence is neither attainable nor universally desirable in dense settlements. A courtyard stripped of all human murmur can feel eerily sterile, whereas the rhythmic rustle of street trees or the muted cadence of a fountain can mask mechanical hum while fostering a sense of safety. By distinguishing between intrusive low-frequency droning and restorative ambient texture, planners shift from simple noise abatement toward deliberate soundscape curation—designing acoustic environments that orient pedestrians rather than merely shielding them.',
  },
  {
    id: 'c2-read-p3',
    title: 'Archival Fragility in the Digital Era',
    text: 'Popular commentary often equates digitization with permanence, yet archivists warn that our century risks leaving a thinner documentary record than the age of rag paper. Paper manuscripts survive benign neglect for centuries if kept dry, whereas magnetic media degrade silently and proprietary file formats fall out of readability within decades. Migration—the continual transfer of records onto current hardware and open standards—demands sustained funding and institutional vigilance. Ironically, the very ease with which digital files proliferate compounds the hazard: when terabytes of trivial drafts sit undifferentiated alongside pivotal correspondence, curation becomes an acute bottleneck rather than a luxury.',
  },
  {
    id: 'c2-read-p4',
    title: 'Precision and Ambiguity in Translation',
    text: 'A recurring fallacy among monolingual readers is that an exemplary translation eliminates every trace of foreignness, reading as effortlessly as though originally composed in the target tongue. Literary translators counter that excessive domestication can flatten the very stylistic friction that gave the source text its intellectual voltage. Where an author deliberately employs archaic syntax or syntactic hesitation to unsettle an audience, smoothing those edges into idiomatic prose may preserve surface clarity at the expense of rhetorical truth. The translator’s craft therefore rests less on mechanical equivalence than on calibrating which ambiguities must remain productively unresolved.',
  },
];

export const C2_READING_QUESTIONS: readonly CuratedReadingItem[] = [
  // Passage 1
  {
    id: 'c2-r-01',
    level: 'C2',
    topic: 'Rhetorical Metaphor & Main Idea',
    passageId: 'c2-read-p1',
    prompt: 'What does the author imply by contrasting a "neutral thermometer" with a "thermostat"?',
    options: [
      'A metric stops merely observing performance and begins actively reshaping behaviour around itself.',
      'Quantitative targets are inherently inaccurate because civic outcomes fluctuate with the seasons.',
      'Municipal dashboards require manual recalibration whenever commuter demand rises.',
      'Institutional goals are easier to monitor when reduced to a single numerical score.',
    ],
    correctIndex: 0,
    explanation: 'A thermometer passively measures temperature, whereas a thermostat actively alters the system to hit a target—mirroring how metrics distort institutional behaviour.',
  },
  {
    id: 'c2-r-02',
    level: 'C2',
    topic: 'Supporting Evidence & Cause',
    passageId: 'c2-read-p1',
    prompt: 'Why does the passage cite the municipal transit example?',
    options: [
      'To demonstrate that public transport cannot be evaluated using departure logs.',
      'To illustrate how optimizing a narrow indicator can degrade the actual public service.',
      'To argue that bus drivers deliberately ignore passenger schedules without supervision.',
      'To show that commuter trust depends solely on boarding speed.',
    ],
    correctIndex: 1,
    explanation: 'Skipping crowded stops improves on-time departure figures on paper while harming riders—a concrete case of optimizing a metric at the expense of service quality.',
  },
  {
    id: 'c2-r-03',
    level: 'C2',
    topic: 'Authorial Stance & Nuance',
    passageId: 'c2-read-p1',
    prompt: 'Which policy approach would the author most likely endorse?',
    options: [
      'Eliminating numerical targets in favour of informal staff appraisals.',
      'Publishing a single permanent benchmark so teams have clear long-term incentives.',
      'Combining numerical indicators with qualitative reviews and periodically updated benchmarks.',
      'Replacing municipal oversight with automated passenger satisfaction polls.',
    ],
    correctIndex: 2,
    explanation: 'The final sentence explicitly advocates pairing quantitative indicators with qualitative audits and rotating benchmarks.',
  },
  {
    id: 'c2-r-04',
    level: 'C2',
    topic: 'Vocabulary in Context',
    passageId: 'c2-read-p1',
    prompt: 'In this context, the phrase "gaming the score" is closest in meaning to:',
    options: [
      'competing openly with peer municipalities',
      'automating performance reports to reduce costs',
      'ignoring official evaluation guidelines altogether',
      'exploiting measurement rules to inflate results without real improvement',
    ],
    correctIndex: 3,
    explanation: '"Gaming the score" refers to manipulating behaviour to achieve high metric readings without improving the underlying outcome.',
  },
  {
    id: 'c2-r-05',
    level: 'C2',
    topic: 'Inference',
    passageId: 'c2-read-p1',
    prompt: 'What can be inferred about dashboards that appear "exemplary"?',
    options: [
      'They may conceal declining real-world quality if staff optimize solely for reported metrics.',
      'They usually reflect inaccurate data entry by municipal clerks.',
      'They prove that qualitative audits are no longer necessary.',
      'They correlate strongly with rising commuter satisfaction.',
    ],
    correctIndex: 0,
    explanation: 'The passage notes that "the resulting dashboard looks exemplary even as commuter trust erodes," showing that spotless figures can mask deteriorating service.',
  },

  // Passage 2
  {
    id: 'c2-r-06',
    level: 'C2',
    topic: 'Contrast & Shift in Perspective',
    passageId: 'c2-read-p2',
    prompt: 'How do contemporary urban acousticians differ from twentieth-century acoustic planners?',
    options: [
      'They focus exclusively on enforcing stricter municipal decibel limits.',
      'They aim to shape beneficial ambient soundscapes rather than merely suppressing noise.',
      'They oppose the use of trees and fountains in densely built courtyards.',
      'They argue that mechanical hum is harmless in residential districts.',
    ],
    correctIndex: 1,
    explanation: 'While earlier planners focused solely on noise abatement via barriers and caps, modern acousticians curate supportive soundscapes that mask intrusive droning.',
  },
  {
    id: 'c2-r-07',
    level: 'C2',
    topic: 'Detail & Function',
    passageId: 'c2-read-p2',
    prompt: 'According to the passage, what dual benefit can natural sounds such as rustling leaves or fountains provide?',
    options: [
      'They lower construction costs and eliminate the need for acoustic barriers.',
      'They reduce urban heat while absorbing traffic exhaust.',
      'They soften mechanical background noise and make public spaces feel safer.',
      'They completely silence low-frequency machinery in nearby streets.',
    ],
    correctIndex: 2,
    explanation: 'The passage states that such textures "mask mechanical hum while fostering a sense of safety."',
  },
  {
    id: 'c2-r-08',
    level: 'C2',
    topic: 'Vocabulary in Context',
    passageId: 'c2-read-p2',
    prompt: 'Why does the author describe a completely silent courtyard as "eerily sterile"?',
    options: [
      'To praise the hygienic standards of modern architectural design.',
      'To suggest that courtyards should be open to heavy road traffic.',
      'To emphasize that soundproofing materials are visually unattractive.',
      'To show that the total absence of human sound can feel unsettling rather than welcoming.',
    ],
    correctIndex: 3,
    explanation: '"Eerily sterile" conveys an uncanny, lifeless quality, supporting the point that total silence is not universally desirable.',
  },
  {
    id: 'c2-r-09',
    level: 'C2',
    topic: 'Conceptual Distinction',
    passageId: 'c2-read-p2',
    prompt: 'Which distinction underpins the shift toward "soundscape curation"?',
    options: [
      'The difference between intrusive low-frequency noise and restorative ambient texture.',
      'The difference between daytime commuter noise and nighttime residential silence.',
      'The difference between indoor concert acoustics and outdoor street volume.',
      'The difference between regulated decibel caps and voluntary community guidelines.',
    ],
    correctIndex: 0,
    explanation: 'The final sentence explains that distinguishing intrusive low-frequency droning from restorative ambient texture enables intentional soundscape curation.',
  },
  {
    id: 'c2-r-10',
    level: 'C2',
    topic: 'Inference',
    passageId: 'c2-read-p2',
    prompt: 'What does the author suggest well-designed urban acoustics can do for pedestrians?',
    options: [
      'Replace visual signage throughout historic districts.',
      'Help them sense and navigate their surroundings more comfortably.',
      'Prevent them from hearing conversations in adjacent streets.',
      'Increase their walking speed through crowded intersections.',
    ],
    correctIndex: 1,
    explanation: 'The text concludes that curated acoustic environments "orient pedestrians rather than merely shielding them."',
  },

  // Passage 3
  {
    id: 'c2-r-11',
    level: 'C2',
    topic: 'Main Idea & Paradox',
    passageId: 'c2-read-p3',
    prompt: 'What central irony does the passage highlight regarding digital records?',
    options: [
      'Digital storage is more expensive per page than rag-paper printing.',
      'Readers prefer printed archives even when digital copies are identical.',
      'Technology widely assumed to guarantee permanence may actually preserve less history than paper.',
      'Archivists have stopped collecting correspondence written on modern computers.',
    ],
    correctIndex: 2,
    explanation: 'Despite popular assumptions that digitization equals permanence, hardware decay, format obsolescence, and uncurated volume threaten long-term survival.',
  },
  {
    id: 'c2-r-12',
    level: 'C2',
    topic: 'Vocabulary in Context',
    passageId: 'c2-read-p3',
    prompt: 'What does the phrase "survive benign neglect" mean in reference to rag-paper manuscripts?',
    options: [
      'Remain intact only when restored by specialist laboratories each decade.',
      'Withstand extreme humidity and fire without structural damage.',
      'Gain historical value only after being forgotten by scholars.',
      'Endure for centuries with minimal active maintenance as long as basic dry conditions hold.',
    ],
    correctIndex: 3,
    explanation: 'Unlike digital media requiring continual migration, dry paper endures even when left untouched ("benign neglect").',
  },
  {
    id: 'c2-r-13',
    level: 'C2',
    topic: 'Detail & Mechanism',
    passageId: 'c2-read-p3',
    prompt: 'Why is "migration" necessary for digital preservation?',
    options: [
      'Because physical media deteriorate and software formats become unreadable over time.',
      'Because international copyright law requires files to move between libraries.',
      'Because digital files automatically delete themselves after thirty years.',
      'Because open standards cannot store large volumes of correspondence.',
    ],
    correctIndex: 0,
    explanation: 'The text notes that magnetic media degrade silently and proprietary formats lose readability, requiring continual transfer to current hardware and open standards.',
  },
  {
    id: 'c2-r-14',
    level: 'C2',
    topic: 'Cause & Effect',
    passageId: 'c2-read-p3',
    prompt: 'How does the sheer abundance of digital files complicate archival work?',
    options: [
      'It forces institutions to abandon open file standards.',
      'It buries historically vital documents inside vast quantities of trivial material, making selection critical.',
      'It increases the physical degradation rate of magnetic drives.',
      'It discourages historians from citing electronic correspondence.',
    ],
    correctIndex: 1,
    explanation: 'When terabytes of minor drafts sit undifferentiated alongside key correspondence, deciding what to keep ("curation") becomes a major bottleneck.',
  },
  {
    id: 'c2-r-15',
    level: 'C2',
    topic: 'Authorial Tone',
    passageId: 'c2-read-p3',
    prompt: 'Which word best characterizes the author’s tone toward digital preservation?',
    options: [
      'Dismissive',
      'Triumphant',
      'Cautionary',
      'Nostalgic',
    ],
    correctIndex: 2,
    explanation: 'The author issues a reasoned warning about hidden vulnerabilities and resource requirements without rejecting digital technology outright.',
  },

  // Passage 4
  {
    id: 'c2-r-16',
    level: 'C2',
    topic: 'Argument Analysis',
    passageId: 'c2-read-p4',
    prompt: 'What assumption held by many monolingual readers does the passage challenge?',
    options: [
      'That literary translation requires deep knowledge of archaic grammar.',
      'That poetry is harder to translate accurately than technical prose.',
      'That translators should consult the original author before publishing.',
      'That the best translation always reads as smoothly as native prose with no trace of the original’s strangeness.',
    ],
    correctIndex: 3,
    explanation: 'The opening sentence explicitly labels the belief that exemplary translation erases all foreignness as a "recurring fallacy."',
  },
  {
    id: 'c2-r-17',
    level: 'C2',
    topic: 'Rhetorical Effect',
    passageId: 'c2-read-p4',
    prompt: 'What is the risk of "excessive domestication" in literary translation?',
    options: [
      'It can dull intentional stylistic tension and weaken the rhetorical force of the original work.',
      'It introduces grammatical errors into the target language.',
      'It makes translated editions significantly longer than the source text.',
      'It prevents readers from identifying the historical setting of a novel.',
    ],
    correctIndex: 0,
    explanation: 'The passage warns that excessive domestication can flatten the deliberate stylistic friction that gives the source text its "intellectual voltage."',
  },
  {
    id: 'c2-r-18',
    level: 'C2',
    topic: 'Detail & Example',
    passageId: 'c2-read-p4',
    prompt: 'Why might an original author use "syntactic hesitation" or archaic phrasing?',
    options: [
      'Because the source language lacks modern idiomatic equivalents.',
      'To deliberately unsettle readers and create a specific literary effect.',
      'To test whether translators can simplify complicated clauses.',
      'To conceal factual uncertainties in historical narratives.',
    ],
    correctIndex: 1,
    explanation: 'The text explains that an author may intentionally employ archaic syntax or hesitation "to unsettle an audience."',
  },
  {
    id: 'c2-r-19',
    level: 'C2',
    topic: 'Vocabulary in Context',
    passageId: 'c2-read-p4',
    prompt: 'What does "productively unresolved" imply about certain textual ambiguities?',
    options: [
      'They are accidental flaws that editors should clarify in footnotes.',
      'They arise whenever dictionaries offer competing definitions.',
      'They intentionally invite active interpretation and should be preserved rather than forced into one meaning.',
      'They indicate that a text cannot be translated into another language.',
    ],
    correctIndex: 2,
    explanation: 'Keeping an ambiguity "productively unresolved" means preserving its openness so readers engage with the intended layered meaning.',
  },
  {
    id: 'c2-r-20',
    level: 'C2',
    topic: 'Synthesis',
    passageId: 'c2-read-p4',
    prompt: 'Which statement best summarizes the translator’s craft as presented in the passage?',
    options: [
      'Substituting every foreign idiom with the nearest colloquial expression.',
      'Prioritizing literal word-for-word alignment regardless of rhythm.',
      'Modernizing outdated syntax so contemporary audiences read without pause.',
      'Exercising judgment over where smoothness serves meaning and where deliberate tension must be retained.',
    ],
    correctIndex: 3,
    explanation: 'The passage frames translation as nuanced calibration rather than mechanical equivalence or wholesale smoothing.',
  },
];
