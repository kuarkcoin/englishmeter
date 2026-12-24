import type { CEFRLevel } from '@/lib/placement';
import type { AssessmentAudioClip } from '@/lib/assessment/types';

export type CuratedListeningItem = {
  id: string;
  level: CEFRLevel;
  topic: string;
  audio: AssessmentAudioClip;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
};

function clip(
  id: string,
  level: CEFRLevel,
  topic: string,
  title: string,
  context: string,
  speaker: string,
  accent: 'en-US' | 'en-GB',
  rate: number,
  script: string,
  prompt: string,
  options: [string, string, string, string],
  correctIndex: 0 | 1 | 2 | 3,
  explanation: string,
): CuratedListeningItem {
  return {
    id,
    level,
    topic,
    audio: { id: `${id}-audio`, title, context, speaker, accent, rate, script },
    prompt,
    options,
    correctIndex,
    explanation,
  };
}

/**
 * 48 original CEFR-graded listening comprehension items (8 per level A1–C2).
 * Delivered via browser speech synthesis with replay controls and post-test transcripts.
 */
export const LISTENING_BANK: readonly CuratedListeningItem[] = [
  // ===================== A1 (8 items) =====================
  clip(
    'lis-a1-01', 'A1', 'Times & Schedules', 'Train Platform Announcement', 'Public announcement', 'Station announcer', 'en-GB', 0.88,
    'Good morning. The nine fifteen train to Bristol will leave from Platform Four. Please stand behind the yellow line.',
    'Which platform does the Bristol train leave from?',
    ['Platform Two', 'Platform Four', 'Platform Five', 'Platform Nine'], 1,
    'The announcer clearly says the train "will leave from Platform Four."',
  ),
  clip(
    'lis-a1-02', 'A1', 'Shopping & Prices', 'At the Bakery', 'Short dialogue', 'Shop assistant', 'en-US', 0.88,
    'Hello! One loaf of brown bread is three dollars, and two apple cakes are four dollars. Your total is seven dollars, please.',
    'How much does the customer pay in total?',
    ['Three dollars', 'Four dollars', 'Seven dollars', 'Eight dollars'], 2,
    'The assistant states, "Your total is seven dollars, please."',
  ),
  clip(
    'lis-a1-03', 'A1', 'Personal Information', 'Language Class Introduction', 'Short monologue', 'Student', 'en-GB', 0.88,
    'Hi everyone! My name is Daniel. I am twenty-four years old and I live in Manchester. I work in a bookshop near the park.',
    'Where does Daniel work?',
    ['In a school', 'In a café', 'In a hospital', 'In a bookshop'], 3,
    'Daniel says, "I work in a bookshop near the park."',
  ),
  clip(
    'lis-a1-04', 'A1', 'Days & Appointments', 'Voicemail from Hannah', 'Phone message', 'Friend', 'en-US', 0.88,
    'Hi Alex, it is Hannah. Can we meet on Thursday afternoon instead of Wednesday? I have a dentist appointment on Wednesday.',
    'When does Hannah want to meet Alex?',
    ['On Thursday afternoon', 'On Wednesday morning', 'On Friday afternoon', 'On Tuesday evening'], 0,
    'Hannah asks to meet "on Thursday afternoon instead of Wednesday."',
  ),
  clip(
    'lis-a1-05', 'A1', 'Food & Ordering', 'Café Order', 'Short dialogue', 'Customer', 'en-GB', 0.88,
    'Good afternoon. Could I have a cheese sandwich and a cup of green tea, please? No sugar in the tea, thank you.',
    'What drink does the customer order?',
    ['Black coffee', 'Green tea without sugar', 'Orange juice', 'Hot chocolate'], 1,
    'The speaker asks for "a cup of green tea" with "no sugar."',
  ),
  clip(
    'lis-a1-06', 'A1', 'Directions & Places', 'Finding the Post Office', 'Street direction', 'Local resident', 'en-US', 0.88,
    'Excuse me, the post office is very close. Go straight down this street and turn right next to the green supermarket.',
    'Where should the listener turn right?',
    ['Before the library', 'Opposite the station', 'Next to the green supermarket', 'Behind the cinema'], 2,
    'The directions say to "turn right next to the green supermarket."',
  ),
  clip(
    'lis-a1-07', 'A1', 'Weather & Plans', 'Morning Radio Forecast', 'Short weather report', 'Presenter', 'en-GB', 0.88,
    'It is sunny this morning, with a cool wind. This afternoon, clouds will arrive, and it will rain after six o’clock.',
    'When will it start to rain?',
    ['In the early morning', 'At twelve o’clock', 'At three in the afternoon', 'After six o’clock'], 3,
    'The presenter says "it will rain after six o’clock."',
  ),
  clip(
    'lis-a1-08', 'A1', 'Daily Routines', 'Library Opening Hours', 'Recorded message', 'Librarian', 'en-US', 0.88,
    'Welcome to Westview Library. We are open from nine a.m. to six p.m., Monday to Saturday. On Sundays, the library is closed.',
    'On which day is Westview Library closed?',
    ['Sunday', 'Saturday', 'Monday', 'Friday'], 0,
    'The recorded message specifies, "On Sundays, the library is closed."',
  ),

  // ===================== A2 (8 items) =====================
  clip(
    'lis-a2-01', 'A2', 'Travel Changes', 'Airport Gate Update', 'Airport announcement', 'Gate agent', 'en-US', 0.92,
    'Attention passengers on Flight two zero eight to Dublin. Boarding has moved from Gate twelve to Gate nineteen. Departure is still at eleven thirty, so there is no delay.',
    'What has changed for Flight 208?',
    ['The departure time is delayed.', 'The boarding gate has changed to Gate 19.', 'The flight to Dublin is cancelled.', 'Passengers must check in again.'], 1,
    'Boarding moved from Gate 12 to Gate 19, while the departure time remains 11:30.',
  ),
  clip(
    'lis-a2-02', 'A2', 'Past Events', 'Weekend Trip Story', 'Casual message', 'Colleague', 'en-GB', 0.92,
    'We planned to cycle around the lake on Saturday, but my friend’s bike had a flat tyre. So we took the ferry across the water and visited an old castle instead.',
    'Why did they take the ferry instead of cycling?',
    ['The weather was too stormy.', 'The road around the lake was closed.', 'One of the bicycles had a flat tyre.', 'They arrived too late to rent bikes.'], 2,
    'They changed plans because the friend’s bike had a flat tyre.',
  ),
  clip(
    'lis-a2-03', 'A2', 'Instructions & Rules', 'Museum Audio Guide', 'Visitor briefing', 'Guide', 'en-US', 0.92,
    'You are welcome to take photos in the main hall, as long as you turn off your flash. Please leave large backpacks in the free lockers downstairs before entering.',
    'What rule applies to taking photographs in the main hall?',
    ['Photos are completely forbidden.', 'Only professional cameras are allowed.', 'Visitors must pay a small camera fee.', 'Photos are permitted if the flash is turned off.'], 3,
    'The guide says photos are welcome "as long as you turn off your flash."',
  ),
  clip(
    'lis-a2-04', 'A2', 'Health & Advice', 'Clinic Appointment Reminder', 'Voicemail', 'Receptionist', 'en-GB', 0.92,
    'Hello Mr. Kaya. This is Oakridge Dental Clinic calling about your check-up tomorrow at ten fifteen. Please arrive ten minutes early to update your address form.',
    'Why should Mr. Kaya arrive ten minutes early?',
    ['To update his address form', 'To pay for the visit in cash', 'Because his appointment moved to ten o’clock', 'To pick up a prescription'], 0,
    'The receptionist asks him to arrive early "to update your address form."',
  ),
  clip(
    'lis-a2-05', 'A2', 'Shopping & Returns', 'Customer Service Desk', 'Store announcement', 'Supervisor', 'en-US', 0.92,
    'If an item does not fit, you can bring it back within thirty days with your receipt. We offer a full refund on regular items, and store credit on sale items.',
    'What do customers receive if they return a sale item?',
    ['A full cash refund', 'Store credit', 'A free gift bag', 'No return is accepted'], 1,
    'The policy gives a full refund on regular items and "store credit on sale items."',
  ),
  clip(
    'lis-a2-06', 'A2', 'Work & Schedules', 'Office Meeting Notice', 'Internal voicemail', 'Manager', 'en-GB', 0.92,
    'Hi team, our weekly planning meeting cannot happen in Room B today because the projector is broken. We will meet in the ground-floor café at two thirty instead.',
    'Why was the meeting moved out of Room B?',
    ['Another team booked the room.', 'It is too cold in Room B.', 'The projector is not working.', 'More people joined the meeting.'], 2,
    'The manager explains that Room B cannot be used "because the projector is broken."',
  ),
  clip(
    'lis-a2-07', 'A2', 'Events & Tickets', 'Community Concert Info', 'Radio spot', 'Announcer', 'en-US', 0.92,
    'The summer jazz concert starts at seven p.m. in Riverside Park. Entry is free for students with an ID card, and ten pounds for adults. Bring a blanket, because there are no seats.',
    'What should visitors bring to the concert?',
    ['Their own drinks', 'An umbrella', 'A printed map', 'A blanket to sit on'], 3,
    'Visitors are told to "bring a blanket, because there are no seats."',
  ),
  clip(
    'lis-a2-08', 'A2', 'Daily Logistics', 'Parcel Delivery Update', 'Automated call', 'Courier service', 'en-GB', 0.92,
    'We tried to deliver your book order at eleven o’clock, but nobody answered the door. Your parcel is now waiting with your neighbour at number fourteen.',
    'Where is the parcel now?',
    ['With the neighbour at number 14', 'Back at the central warehouse', 'Inside the garden shed', 'At the local post office'], 0,
    'The message states the parcel is "waiting with your neighbour at number fourteen."',
  ),

  // ===================== B1 (8 items) =====================
  clip(
    'lis-b1-01', 'B1', 'Workplace Decisions', 'Remote Work Trial', 'Team update', 'Operations lead', 'en-US', 0.96,
    'After our three-month trial of working from home on Fridays, ninety percent of staff reported higher focus. However, new hires found it harder to ask quick questions, so we will pair each newcomer with a mentor who checks in every Friday morning.',
    'What problem did the company notice during the remote-Friday trial?',
    ['Overall productivity dropped on Fridays.', 'New employees struggled to get quick support.', 'Senior staff wanted to work in the office.', 'Internet connections were unreliable.'], 1,
    'The speaker says "new hires found it harder to ask quick questions" and introduces mentors to solve that.',
  ),
  clip(
    'lis-b1-02', 'B1', 'Travel & Problem Solving', 'Hotel Booking Mix-up', 'Customer phone call', 'Front desk manager', 'en-GB', 0.96,
    'I am sorry about the confusion with your booking, Ms. Torres. Our quiet courtyard rooms are fully occupied tonight due to a conference, so we have upgraded you to a top-floor suite at no extra charge, and breakfast is included.',
    'How is the hotel resolving the booking issue?',
    ['By moving Ms. Torres to a partner hotel', 'By giving her a fifty-percent discount', 'By upgrading her to a suite for free with breakfast', 'By cancelling her first night'], 2,
    'The manager offers a complimentary upgrade to a top-floor suite plus included breakfast.',
  ),
  clip(
    'lis-b1-03', 'B1', 'Education & Study Habits', 'University Workshop Intro', 'Lecture excerpt', 'Study advisor', 'en-US', 0.96,
    'Many students reread their notes five times before an exam and feel confident because the text looks familiar. Research shows that closing your notebook and testing yourself from memory is slower at first, yet it produces much stronger long-term recall.',
    'Why can rereading notes give students a false sense of confidence?',
    ['Because lecture notes are usually incomplete.', 'Because exams only test textbook chapters.', 'Because students read too slowly under pressure.', 'Because recognizing familiar text feels like knowing it, even without strong recall.'], 3,
    'The advisor explains that rereading creates confidence simply "because the text looks familiar," whereas self-testing builds real recall.',
  ),
  clip(
    'lis-b1-04', 'B1', 'Environment & Cities', 'Bike-Share Expansion', 'Local news brief', 'Reporter', 'en-GB', 0.96,
    'The city council is adding forty new bike-share stations near suburban rail stops this spring. Officials hope commuters who live two or three kilometres from a train line will leave their cars at home once the last part of the trip is easier.',
    'Who are the new bike-share stations mainly meant to attract?',
    ['Suburban commuters travelling short distances to train stops', 'Tourists visiting downtown museums', 'Professional cyclists training on weekends', 'Delivery drivers working in the city centre'], 0,
    'Officials target commuters living 2–3 km from rail stops so they can cover the last leg without driving.',
  ),
  clip(
    'lis-b1-05', 'B1', 'Consumer Advice', 'Smart Home Appliances', 'Consumer podcast', 'Host', 'en-US', 0.96,
    'Before buying a connected kitchen appliance, check how long the manufacturer guarantees software updates. A well-built coffee machine can easily last ten years, so you do not want its core features to stop working after three years when an app is retired.',
    'What risk does the host warn listeners about?',
    ['Connected appliances use far more electricity.', 'Core features may stop working early if app support ends.', 'Smart machines are harder to clean than standard ones.', 'Replacement filters are rarely sold online.'], 1,
    'The host warns that an appliance’s features could fail after three years if the company retires the app.',
  ),
  clip(
    'lis-b1-06', 'B1', 'Project Management', 'Client Feedback Summary', 'Team debrief', 'Project coordinator', 'en-GB', 0.96,
    'The client loved the visual style of our homepage prototype, especially the colour contrast. Their only concern was that the pricing table felt crowded on smaller phones, so let us split the plans into tabs before Friday’s demo.',
    'What change will the team make before Friday’s demo?',
    ['Redesign the colour palette for higher contrast', 'Shorten the homepage introduction text', 'Reorganize the mobile pricing table into tabs', 'Postpone the demo until next Monday'], 2,
    'Because the pricing table looked crowded on small phones, they plan to split the plans into tabs.',
  ),
  clip(
    'lis-b1-07', 'B1', 'Culture & Media', 'Independent Bookshop Interview', 'Radio interview', 'Bookshop owner', 'en-US', 0.96,
    'We cannot compete with online giants on overnight delivery or deep discounts. Instead, we survive by hosting local author nights and writing honest handwritten recommendation cards—customers tell us they come in precisely because they want to discover something unexpected.',
    'What gives the bookshop its main advantage over large online retailers?',
    ['Faster home delivery on bestsellers', 'Lower prices on academic textbooks', 'Longer opening hours on weekends', 'Curated personal recommendations and community events'], 3,
    'The owner highlights author nights and handwritten recommendation cards that help readers discover unexpected books.',
  ),
  clip(
    'lis-b1-08', 'B1', 'Health & Lifestyle', 'Sleep Research Summary', 'Science clip', 'Researcher', 'en-GB', 0.96,
    'People often assume that catching up with three extra hours of sleep on Sunday completely erases a week of late nights. While a lie-in reduces tiredness temporarily, shifting your wake-up time dramatically can confuse your body clock and make Monday morning feel even harder.',
    'What drawback of sleeping much later on Sunday does the researcher mention?',
    ['It can disrupt the body clock and make Monday morning harder.', 'It causes headaches throughout the entire weekend.', 'It prevents people from falling asleep on Friday night.', 'It eliminates the benefits of daytime exercise.'], 0,
    'Large shifts in wake-up time confuse the body clock and worsen Monday morning fatigue.',
  ),

  // ===================== B2 (8 items) =====================
  clip(
    'lis-b2-01', 'B2', 'Economics & Workplace', 'Four-Day Week Evaluation', 'Business briefing', 'HR Economist', 'en-GB', 1.0,
    'When several mid-sized firms piloted a four-day week at full pay, output held steady—not because staff worked frantically, but because managers finally eliminated redundant status meetings and unclear handoffs. Companies that simply compressed five days of habits into four quickly saw burnout rise.',
    'According to the speaker, what separated successful four-day-week pilots from unsuccessful ones?',
    ['Offering overtime pay for weekend shifts', 'Removing unnecessary meetings and streamlining workflows', 'Hiring temporary staff to cover Fridays', 'Monitoring employee screen activity closely'], 1,
    'Successful firms eliminated redundant meetings and unclear handoffs rather than squeezing old habits into fewer days.',
  ),
  clip(
    'lis-b2-02', 'B2', 'Urban Architecture', 'Timber High-Rises', 'Architecture podcast', 'Structural engineer', 'en-US', 1.0,
    'Cross-laminated timber is gaining traction in mid-rise construction because prefabricated panels cut on-site assembly time dramatically and lock away carbon rather than emitting it. Skeptics often raise fire safety concerns, yet thick engineered timber chars predictably on the outside, insulating the structural core longer than unprotected steel.',
    'How does the engineer respond to fire-safety doubts about engineered timber?',
    ['By noting that timber buildings require twice as many sprinklers', 'By conceding that steel is always safer in high-rise cores', 'By explaining that thick timber forms an insulating charred layer that protects its core', 'By recommending timber only for single-storey homes'], 2,
    'The engineer explains that thick engineered timber chars predictably on the surface, shielding its structural core.',
  ),
  clip(
    'lis-b2-03', 'B2', 'Psychology & Decision Making', 'Choice Overload', 'University seminar', 'Lecturer', 'en-GB', 1.0,
    'Classic retail experiments found that shoppers faced with twenty-four jam varieties stopped to sample more often than those shown six, yet far fewer actually bought a jar. However, follow-up studies indicate that choice overload shrinks dramatically when options are grouped into clear categories or when buyers already know their criteria.',
    'Under what condition does choice overload become much less severe?',
    ['When prices are lowered across every brand', 'When customers are given free samples first', 'When stores display fewer than three options', 'When choices are clearly categorized or buyers already know what they want'], 3,
    'Follow-up research shows clear categorization or clear buyer criteria greatly reduces choice overload.',
  ),
  clip(
    'lis-b2-04', 'B2', 'Technology & Ethics', 'Algorithmic Hiring Tools', 'Panel excerpt', 'Policy analyst', 'en-US', 1.0,
    'Automated CV screening promises speed and consistency, yet an algorithm trained on ten years of past hiring decisions will faithfully reproduce whatever blind spots existed in those historical choices. Without regular bias audits and human override procedures, efficiency merely scales up old inequities.',
    'What is the analyst’s main criticism of relying solely on historical hiring data?',
    ['It can replicate and amplify existing past biases at scale.', 'It takes too long to process large applicant pools.', 'It ignores candidates’ university degrees.', 'It prevents recruiters from scheduling interviews online.'], 0,
    'Training on past hiring decisions reproduces historical blind spots unless audited and paired with human oversight.',
  ),
  clip(
    'lis-b2-05', 'B2', 'Science & Agriculture', 'Vertical Farming Reality Check', 'Science commentary', 'Agronomist', 'en-GB', 1.0,
    'Indoor vertical farms can grow leafy greens year-round using a fraction of the water required outdoors, right next to urban supermarkets. That said, staple calorie crops like wheat and rice still require enormous light energy, making them economically unviable indoors unless electricity becomes virtually free.',
    'What limitation of vertical farming does the agronomist emphasize?',
    ['Leafy greens lose nutritional value under indoor lighting.', 'High energy costs make staple grain crops impractical to grow indoors.', 'Indoor farms consume more water than open-field irrigation.', 'Urban supermarkets refuse to stock locally grown herbs.'], 1,
    'Staple crops such as wheat and rice demand too much lighting energy to be economically viable indoors.',
  ),
  clip(
    'lis-b2-06', 'B2', 'Media Literacy', 'Headline Framing', 'Journalism workshop', 'Editor', 'en-US', 1.0,
    'Even when two news outlets report the exact same clinical study, subtle framing choices alter public perception. Describing a treatment as cutting risk by fifty percent sounds dramatic, whereas stating that incidence fell from two in a thousand to one in a thousand gives readers proportion alongside accuracy.',
    'Why does the editor recommend reporting absolute figures alongside relative percentages?',
    ['Because percentages are rarely verified by medical journals.', 'Because editors want shorter headlines for mobile screens.', 'Because absolute numbers help readers judge the real scale of an effect.', 'Because patients distrust statistical tables.'], 2,
    'Absolute figures ("from 2 in 1,000 to 1 in 1,000") give readers proportion that a standalone "50% reduction" obscures.',
  ),
  clip(
    'lis-b2-07', 'B2', 'Workplace Communication', 'Constructive Peer Review', 'Leadership talk', 'Coach', 'en-GB', 1.0,
    'When engineers review a teammate’s proposal, phrasing feedback as "this section is unclear" invites defensiveness. Shifting to specific questions—such as "how does this step behave when traffic spikes?"—turns a personal critique into a shared technical puzzle.',
    'What benefit does asking specific technical questions offer during peer review?',
    ['It shortens the time needed to write a proposal.', 'It allows managers to grade team members privately.', 'It avoids pointing out flaws in the design.', 'It lowers defensiveness and frames improvements as joint problem-solving.'], 3,
    'Specific questions shift the dynamic from personal criticism to a collaborative puzzle.',
  ),
  clip(
    'lis-b2-08', 'B2', 'History & Infrastructure', 'Railway Standardization', 'Documentary excerpt', 'Historian', 'en-US', 1.0,
    'Before national rail timetables in the nineteenth century, towns kept their own solar noon—meaning London and Bristol differed by roughly ten minutes. Standardizing railway time was initially resisted by local councils as an intrusion on civic identity, yet commercial reliability quickly made unified clocks indispensable.',
    'Why did some local councils originally resist standardized railway time?',
    ['They viewed losing local solar time as an encroachment on local identity.', 'They could not afford mechanical station clocks.', 'They believed unified timetables would slow down freight trains.', 'They preferred to align their clocks with continental Europe.'], 0,
    'Local councils saw standardized time as "an intrusion on civic identity" before commercial reliability won out.',
  ),

  // ===================== C1 (8 items) =====================
  clip(
    'lis-c1-01', 'C1', 'Inference & Implied Attitude', 'Museum Restitution Debate', 'Cultural forum', 'Curator', 'en-GB', 1.02,
    'We often frame debates over historical artefacts as an all-or-nothing tug of war between universal encyclopaedic museums and national repatriation. In practice, long-term co-stewardship agreements—where ownership is legally recognized while exhibitions rotate across institutions—have quietly unlocked partnerships that rigid legal posturing stalled for decades.',
    'What is the curator’s attitude toward framing artefact disputes as an "all-or-nothing" choice?',
    ['She thinks it accurately reflects international museum law.', 'She views it as overly rigid and highlights co-stewardship as a more productive path.', 'She argues that rotating exhibitions weaken conservation standards.', 'She believes legal posturing is the fastest route to public access.'], 1,
    'The curator contrasts unproductive rigid posturing with pragmatic co-stewardship agreements that unlock real partnerships.',
  ),
  clip(
    'lis-c1-02', 'C1', 'Academic Nuance', 'Replication in Social Science', 'Research keynote', 'Methodologist', 'en-US', 1.02,
    'A failed replication does not automatically signify fraud or sloppy measurement. In behavioural research, subtle contextual moderators—ranging from institutional trust to linguistic phrasing—can invert an effect that held robustly in the original setting. Treating replication failures as diagnostic clues rather than courtroom verdicts accelerates cumulative science.',
    'How does the speaker suggest researchers interpret failed replications?',
    ['As conclusive proof that the original dataset was fabricated', 'As evidence that behavioural science cannot establish general principles', 'As diagnostic leads pointing to contextual factors that shape when an effect holds', 'As reasons to discontinue funding cross-cultural studies'], 2,
    'The speaker argues that failed replications should be treated as "diagnostic clues" about contextual moderators rather than verdicts of misconduct.',
  ),
  clip(
    'lis-c1-03', 'C1', 'Economic Strategy', 'Supply Chain Resilience', 'Executive interview', 'Logistics professor', 'en-GB', 1.02,
    'For thirty years, just-in-time manufacturing was celebrated as the pinnacle of operational discipline because carrying minimal inventory freed up working capital. Yet recent port bottlenecks exposed the hidden tail risk: what looks like slack in calm quarters functions as vital shock absorption during systemic disruption.',
    'What re-evaluation of "slack" (spare inventory) does the professor propose?',
    ['It remains an avoidable drag on shareholder returns in every sector.', 'It only benefits small firms without automated warehouses.', 'It should be replaced entirely by air-freight contracts.', 'What appears inefficient in stable periods provides crucial resilience during crises.'], 3,
    'The speaker notes that apparent slack in calm quarters acts as "vital shock absorption during systemic disruption."',
  ),
  clip(
    'lis-c1-04', 'C1', 'Climate & Engineering', 'Grid Storage Trade-offs', 'Energy symposium', 'Grid engineer', 'en-US', 1.02,
    'Lithium-ion batteries excel at smoothing minute-by-minute fluctuations and four-hour evening peaks, which is why deployment has soared. Where planners remain candidly cautious is multi-day winter lulls when wind and solar dip simultaneously; bridging those stretches will likely require a portfolio of pumped hydro, thermal storage, and flexible demand rather than batteries alone.',
    'Why do grid planners remain cautious about relying solely on lithium-ion batteries?',
    ['They are ill-suited on their own to cover extended multi-day drops in renewable output.', 'They cannot respond quickly enough to minute-by-minute load swings.', 'Their manufacturing costs have risen sharply over the last decade.', 'They interfere with pumped-hydro reservoirs during summer peaks.'], 0,
    'Lithium-ion batteries handle short peaks well, but multi-day winter renewable lulls require complementary long-duration solutions.',
  ),
  clip(
    'lis-c1-05', 'C1', 'Linguistics & Cognition', 'Bilingual Attention', 'Cognitive science lecture', 'Psycholinguist', 'en-GB', 1.02,
    'Early claims of a sweeping bilingual advantage in every executive-function test have given way to a far more nuanced consensus. Rather than conferring a uniform boost across all cognitive domains, managing two active languages appears to fine-tune specific attentional switching habits—and even those effects depend heavily on how frequently speakers alternate languages in daily life.',
    'What characterizes the current scientific consensus described by the psycholinguist?',
    ['Bilingualism guarantees superior scores across all memory and logic tests.', 'Any attentional benefits are narrower and depend strongly on real-world language-switching habits.', 'Learning a second language in adulthood has no measurable neural impact.', 'Monolingual speakers outperform bilinguals on task-switching exercises.'], 1,
    'The speaker describes a shift from sweeping claims to a nuanced view focused on specific switching habits shaped by daily use.',
  ),
  clip(
    'lis-c1-06', 'C1', 'Public Health Policy', 'Preventive Screening Paradox', 'Medical ethics talk', 'Epidemiologist', 'en-US', 1.02,
    'Intuitively, screening an entire population with ever more sensitive scanners seems unambiguously beneficial. Yet beyond a certain threshold, heightened sensitivity uncovers slow-growing anomalies that would never have caused symptoms—subjecting healthy individuals to anxiety and invasive follow-ups without lowering overall mortality.',
    'What unintended consequence of ultra-sensitive population screening does the epidemiologist explain?',
    ['Scanners miss fast-growing conditions while focusing on common infections.', 'Hospitals cannot train technicians quickly enough to operate the equipment.', 'Detecting harmless, non-progressing anomalies can trigger unnecessary intervention and distress.', 'Insurance companies refuse to reimburse routine preventive visits.'], 2,
    'Over-detection of benign or slow-growing anomalies causes anxiety and invasive follow-ups without reducing mortality.',
  ),
  clip(
    'lis-c1-07', 'C1', 'Design & Accessibility', 'Curb-Cut Effect', 'Design conference', 'Accessibility strategist', 'en-GB', 1.02,
    'Sloped pavement curbs were originally championed by wheelchair advocates in the nineteen-seventies, yet once installed they immediately aided parents pushing strollers, travellers rolling luggage, and cyclists alike. That pattern repeats across digital design: captions built for deaf viewers now serve commuters on noisy trains and non-native speakers refining comprehension.',
    'What broader principle does the "curb-cut effect" illustrate?',
    ['Public infrastructure upgrades are cheaper when funded privately.', 'Digital interfaces should replace physical accessibility standards.', 'Specialized accommodations only serve small demographic groups.', 'Features engineered for accessibility frequently deliver wide benefits for everyone.'], 3,
    'Both sloped curbs and video captions show how accessibility features end up benefiting a much broader public.',
  ),
  clip(
    'lis-c1-08', 'C1', 'Law & Governance', 'Regulatory Sandboxes', 'Fintech roundtable', 'Legal scholar', 'en-US', 1.02,
    'Regulatory sandboxes allow emerging financial firms to test novel products with real consumers under temporary, closely monitored guardrails. Proponents praise the iterative feedback loop for regulators themselves, though critics rightly caution that preferential exemptions must not quietly erode consumer protections or disadvantage established incumbents.',
    'What concern do critics raise regarding regulatory sandboxes?',
    ['Temporary exemptions could weaken consumer safeguards or create unfair competitive advantages.', 'Regulators learn too little from observing live consumer trials.', 'Start-ups are discouraged from launching products internationally.', 'Incumbent banks dominate every sandbox committee.'], 0,
    'Critics warn that exemptions must not undermine consumer protection or unfairly disadvantage existing firms.',
  ),

  // ===================== C2 (8 items) =====================
  clip(
    'lis-c2-01', 'C2', 'Implicit Critique & Tone', 'Philosophy of Expertise', 'Academic debate', 'Philosopher of science', 'en-GB', 1.04,
    'Public scepticism toward expert institutions is routinely diagnosed as a mere deficit of factual literacy, as though broadcasting clearer charts would effortlessly restore deference. Yet trust rarely collapses over ignorance alone; it frays when communities sense that technocratic trade-offs—which inevitably embody value judgments—are being disguised as value-free arithmetic.',
    'Why does the speaker consider the "factual literacy deficit" diagnosis inadequate?',
    ['Because scientific charts are rarely accessible to non-specialists.', 'Because distrust often stems from presenting value-laden policy trade-offs as purely neutral calculations.', 'Because expert institutions refuse to publish underlying statistical datasets.', 'Because public trust cannot be rebuilt once a forecast proves inaccurate.'], 1,
    'The speaker argues that distrust arises when value judgments embedded in technocratic trade-offs are masked as "value-free arithmetic."',
  ),
  clip(
    'lis-c2-02', 'C2', 'Rhetorical Nuance', 'Historiography & Counterfactuals', 'History symposium', 'Professor of history', 'en-US', 1.04,
    'Traditional historians often sneer at counterfactual "what-if" scenarios as parlour games unmoored from archival proof. Nevertheless, every causal claim we make—whenever we assert that an alliance precipitated a war—smuggles in an implicit counterfactual: that absent the alliance, events would have unfolded otherwise. Articulating that assumption explicitly subjects it to scrutiny rather than leaving it camouflaged.',
    'What is the speaker’s justification for disciplined counterfactual reasoning in history?',
    ['It entertains general readers more effectively than archival monographs.', 'It proves that alliances are rarely the decisive cause of armed conflicts.', 'It exposes and tests the hidden "what-if" assumptions already embedded in standard causal claims.', 'It compensates for missing documentary records in ancient history.'], 2,
    'Every causal claim implicitly assumes a counterfactual; making it explicit brings that assumption into open critical scrutiny.',
  ),
  clip(
    'lis-c2-03', 'C2', 'Complex Inference', 'AI Fluency vs. Reliability', 'Tech summit keynote', 'Systems researcher', 'en-GB', 1.04,
    'The central cognitive hazard of polished generative systems is not that they err, for human experts err constantly, but that their prose exhibits zero acoustic or stylistic tremor at the boundary of competence. When an authoritative cadence accompanies both verified synthesis and plausible fabrication, human reviewers experience vigilance fatigue far sooner than conventional error rates would predict.',
    'What specific property of generative outputs accelerates "vigilance fatigue" among human reviewers?',
    ['Their unusually high overall rate of grammatical mistakes.', 'Their tendency to refuse ambiguous user requests.', 'The slow speed at which complex documents are produced.', 'Their uniformly confident style, which gives no signal when reliability drops.'], 3,
    'Because the system shows "zero stylistic tremor" at the edge of competence, confident prose masks fabrication and exhausts reviewer scrutiny.',
  ),
  clip(
    'lis-c2-04', 'C2', 'Subtle Distinction', 'Conservation & Rewilding', 'Ecology colloquium', 'Conservation biologist', 'en-US', 1.04,
    'Classic conservation often operated like museum restoration, striving to freeze an ecosystem at an arbitrary historical baseline—say, nineteen hundred. Rewilding turns that premise on its head: rather than micromanaging species counts to match a postcard of the past, it restores ecological processes such as natural flooding and grazing and accepts that the resulting landscape will be genuinely novel.',
    'How does rewilding fundamentally diverge from classic conservation?',
    ['It prioritizes restoring dynamic natural processes over preserving a fixed historical snapshot.', 'It excludes grazing animals from protected river floodplains.', 'It aims to recreate landscapes exactly as they looked in nineteen hundred.', 'It relies more heavily on intensive human micromanagement of species quotas.'], 0,
    'Rewilding restores ecological processes and embraces novel outcomes instead of freezing an arbitrary past baseline.',
  ),
  clip(
    'lis-c2-05', 'C2', 'Irony & Economic Mechanism', 'Jevons Paradox in Computing', 'Policy seminar', 'Economist', 'en-GB', 1.04,
    'Engineers understandably assume that making microchips twice as energy-efficient will halve data-centre power consumption. History suggests a sobering twist known as Jevons Paradox: when efficiency slashes the effective cost of a resource, new applications proliferate so rapidly that aggregate consumption climbs even as per-unit intensity falls.',
    'What counterintuitive outcome does Jevons Paradox predict for major efficiency gains?',
    ['Hardware makers slow down innovation once power costs decline.', 'Lower unit costs can stimulate enough new demand to raise total resource consumption.', 'Data centres abandon energy-efficient chips in favour of cheaper legacy hardware.', 'Aggregate energy demand drops immediately in proportion to engineering gains.'], 1,
    'Cheaper per-unit resource use unlocks new applications, often causing total consumption to grow despite higher efficiency.',
  ),
  clip(
    'lis-c2-06', 'C2', 'Aesthetic & Social Critique', 'Algorithmic Homogenization', 'Cultural criticism lecture', 'Essayist', 'en-US', 1.04,
    'Recommendation engines are billed as engines of hyper-personalization, yet travel across three continents and you will notice cafes, playlists, and minimalist interiors converging on an uncanny global average. By optimizing relentlessly for frictionless first-impression approval, collaborative filters reward the broadly agreeable while quietly starving eccentric local idioms of visibility.',
    'What paradox does the essayist identify in modern recommendation algorithms?',
    ['They alienate users by suggesting overly obscure local art.', 'They struggle to collect enough user data outside major cities.', 'Despite promising personalization, optimizing for instant mass appeal produces global sameness.', 'They deliberately block independent coffee shops from appearing on maps.'], 2,
    'Collaborative filters promise personalization yet reward "broadly agreeable" aesthetics, homogenizing culture across cities.',
  ),
  clip(
    'lis-c2-07', 'C2', 'Institutional Analysis', 'Transparency vs. Candour', 'Governance lecture', 'Political theorist', 'en-GB', 1.04,
    'Sunshine laws that open committee deliberations to live broadcast undeniably curb backroom self-dealing, yet political scientists have documented an unexpected trade-off. When every tentative phrase can be clipped into a hostile thirty-second montage, legislators abandon exploratory compromise in public sessions and retreat to even less accountable informal caucuses.',
    'What unintended side effect of livestreaming all policy deliberations does the speaker highlight?',
    ['Citizens stop following legislative debates once transcripts go online.', 'Committee sessions become too short to review technical legislation.', 'Backroom self-dealing disappears completely from modern parliaments.', 'Fear of out-of-context clips can suppress candid negotiation and push real talks into informal venues.'], 3,
    'When tentative remarks risk hostile soundbites, genuine deliberation retreats from public rooms into less accountable informal spaces.',
  ),
  clip(
    'lis-c2-08', 'C2', 'Nuanced Synthesis', 'Boredom and Creative Incubation', 'Neuroscience talk', 'Cognitive scientist', 'en-US', 1.04,
    'Modern smartphones have practically eradicated idle micro-intervals—waiting for a kettle, riding a lift, queuing for a train. Neuroimaging of the default-mode network indicates that those seemingly wasted pauses are precisely when the brain stitches distant memories into unexpected analogies; filling every spare second with curated feeds may optimize immediate stimulation at the quiet cost of original synthesis.',
    'What hidden cognitive cost of eliminating every idle pause does the speaker warn of?',
    ['Reducing the unstructured mental downtime the brain uses to form original connections.', 'Damaging short-term visual memory during train commutes.', 'Lowering people’s ability to follow structured written instructions.', 'Preventing the default-mode network from functioning during sleep.'], 0,
    'The speaker links idle pauses to default-mode network synthesis—forming original analogies—which constant feed consumption crowds out.',
  ),
];
