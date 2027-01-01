// The sample class: five made-up students who played differently, with everything the game would have saved for
// them. scripts/seed-demo.mjs writes it to the database, once for /demo and once for the demo teacher.
// npm test checks it against the game's own rules. All words are written by us, not by children or by the AI.
import { FIXED_MESSAGES } from "@/lib/coach/coach";
import { buildPlan, pickMissions } from "@/lib/ending/plan";
import type { ClassReport } from "@/lib/report/report";
import type { ScoredAnswer } from "@/lib/quiz/score";
import type { SafetyCheck } from "@/lib/safety";
import type { Chapter, PromptType } from "@/lib/story/format";

/** Codes with vowels: newRoomCode() never makes one of these for a real class. */
export const DEMO_ROOM = { code: "DEM-222", name: "Sample class 8-B" };
export const SAMPLE_ROOM = { code: "SAM-222", name: "Sample class 7-A" };

interface Said {
  option: string;
  text?: string;
  reply?: string;
  checks?: SafetyCheck[];
}
interface SampleStudent {
  nickname: string;
  avatar: string;
  language: "hi" | "en";
  joinedDaysAgo: number;
  activeMinutesAgo: number;
  /** First picks that weren't the best, as "chapter.choice": [option, tries]. All others were right at once. */
  retries: Record<string, [string, number]>;
  /** One entry per finished chapter: [what would you have done, founder plan]. */
  chapters: [Said, Said][];
  /** In the chapter after those: solved this many choices, and stopped at this scene. */
  started?: { choices: number; scene: string };
  before: [earn: string, earnRight: boolean | null, pen: number, problem: string];
  after?: [earn: string, earnRight: boolean | null, pen: number, problem: string];
  summary?: [string, string];
}

export const SAMPLE_STUDENTS: SampleStudent[] = [
  {
    nickname: "Kavita",
    avatar: "flower",
    language: "hi",
    joinedDaysAgo: 9,
    activeMinutesAgo: 25,
    retries: { "3.1": ["rs-350", 2] },
    chapters: [
      [
        { option: "family", text: "दादी और पड़ोस की आंटियों से पूछती कि महीने में कितनी बार फ़ोन टूटता है।", reply: "घर और पड़ोस से पूछना बहुत अच्छी शुरुआत है, वहाँ लोग सच बताते हैं। तुम्हारा पहला सवाल क्या होगा?" },
        { option: "water", text: "दादी और मम्मी को। नल दूर है और पानी कब आएगा, पता नहीं चलता।", reply: "तुमने दादी और मम्मी की मुश्किल ध्यान से देखी, यही फाउंडर की पहली आदत है। पानी का इंतज़ार करने में उनका कितना समय जाता है?" },
      ],
      [
        { option: "announce", text: "सरपंच जी से कहती कि पंचायत की बैठक में जय का काम बताएँ।", reply: "पंचायत में बताने से एक साथ बहुत लोग जान जाएँगे, बढ़िया सोच है! लोग भरोसा करें, इसके लिए जय साथ में क्या दिखा सकता है?" },
        { option: "", text: "हैंडपंप के पास एक बोर्ड, जिस पर पानी आने का समय लिखा हो।", reply: "समय वाला बोर्ड सस्ता भी है और सबके काम का भी! बोर्ड पर हर दिन सही समय कौन लिखेगा?" },
      ],
      [
        { option: "check-up", text: "महीने में एक बार फ़ोन साफ़ करके दे, तो लोग दोबारा आएँगे।", reply: "हर महीने मिलने से ग्राहक दोस्त बन जाते हैं, अच्छी सोच है। इस काम का कितना दाम ठीक रहेगा?" },
        { option: "families+under-20", text: "हर घर महीने के 10 रुपये दे सकता है, क्योंकि लाइन में लगने का समय बचेगा।", reply: "तुमने दाम को बचे हुए समय से जोड़ा, यह बहुत समझदारी है। सबसे पहले कौन से घर हाँ कहेंगे?" },
      ],
      [
        { option: "far-villages", text: "दूर के गाँवों पर ध्यान देती, जहाँ बड़ी दुकान नहीं पहुँचती।", reply: "जहाँ बड़ी दुकान नहीं पहुँचती, वहाँ मदद की ज़रूरत ज़्यादा है, सही पकड़ा! वहाँ के लोगों को जय के बारे में कैसे पता चलेगा?" },
        { option: "", text: "पानी का समय अचानक बदल सकता है। तब बोर्ड के साथ घंटी भी बजेगी।", reply: "घंटी वाला प्लान मज़ेदार भी है और काम का भी! घंटी बजाने की ज़िम्मेदारी किसकी होगी?" },
      ],
      [
        { option: "more-mitras", text: "हर गाँव में एक दीदी को भी फ़ोन मित्र बनाती।", reply: "दीदियों को फ़ोन मित्र बनाना बहुत सुंदर विचार है। उन्हें काम सिखाने का पहला कदम क्या होगा?" },
        { option: "designer", text: "ऐसे बोर्ड बनाना चाहती हूँ जिन्हें दादी भी आसानी से पढ़ सकें।", reply: "सबके लिए आसान चीज़ें बनाना ही अच्छे डिज़ाइनर का काम है। तुम्हारे पहले बोर्ड पर कौन से चित्र होंगे?" },
      ],
    ],
    before: ["दुकान खोलना", true, 13, "complain"],
    after: ["सिलाई का काम", true, 3, "ask-people"],
    summary: ["पानी के समय वाला बोर्ड सस्ता है और पूरे गाँव के काम का है।", "अब घर में दादी और मम्मी से पूछकर पहला छोटा बोर्ड बनाओ।"],
  },
  {
    nickname: "Imran",
    avatar: "dog",
    language: "hi",
    joinedDaysAgo: 9,
    activeMinutesAgo: 190,
    retries: { "1.1": ["big-loan", 2], "1.2": ["will-you-pay", 3], "2.2": ["five-rupees", 2], "3.1": ["rs-350", 3], "3.2": ["price-200", 2], "4.1": ["price-30", 2], "4.3": ["secretly", 2], "5.1": ["website", 2], "5.2": ["big-words", 2] },
    chapters: [
      [
        { option: "repair-shop" },
        { option: "transport", text: "School ke bachchon ko. Bus din mein ek hi baar aati hai.", reply: "Tumne roz ki ek asli pareshani pakdi hai, bahut badhiya! Bus chhoot jaaye to bachche abhi kya karte hain?" },
      ],
      [
        { option: "whatsapp" },
        { option: "", text: "Cycle ke peeche basket lagakar dukaan ka saaman gharon tak pahunchana.", reply: "Basket wali cycle se kaam chhota shuru ho sakta hai, mast idea! Sabse pehle kis dukaan ka saaman pahunchana aasan hoga?" },
      ],
      [
        { option: "own-idea", text: "Purane phone cover saaf karke aadhe daam mein bechna.", reply: "Purani cheez ko naya jeevan dena accha business hai! Ek cover ko saaf karne mein kitna kharcha aayega?" },
        { option: "shopkeepers+rs-20-100", text: "Dukaandaar 30 rupaye dega, kyunki us se uska saaman zyada bikega aur time bhi bachega.", reply: "Tumne dukaandaar ka fayda bhi socha, yeh founder wali soch hai. Ek din mein kitne order pahunch sakte hain?" },
      ],
      [
        { option: "partner" },
        { option: "", text: "Cycle puncture ho sakti hai. Tab bhai ki cycle lunga aur customer ko pehle bata dunga.", reply: "Customer ko pehle se bata dena bharosa banata hai, bahut sahi! Puncture se bachne ke liye subah kya check karna chahiye?" },
      ],
      [
        { option: "accessories" },
        { option: "founder", text: "Meri delivery team ho jo teen gaon mein kaam kare.", reply: "Teen gaon ki delivery team, kya bada sapna hai! Team ke pehle saathi mein kaun si baat sabse zaroori hogi?" },
      ],
    ],
    before: ["Driver ki naukri", false, 3, "spend-money"],
    after: ["Logon ka saaman ghar tak pahunchana", null, 3, "ask-people"],
    summary: ["Basket wali cycle se tumne bus ki pareshani ka aasan raasta socha.", "Ab kisi bade ke saath ek dukaan se baat karke pehla chhota kadam uthao."],
  },
  {
    nickname: "Meena",
    avatar: "bird",
    language: "en",
    joinedDaysAgo: 8,
    activeMinutesAgo: 1500,
    retries: { "1.2": ["like-my-idea", 2], "3.2": ["price-20", 2], "4.2": ["shy", 2], "5.3": ["ten-shops", 2] },
    chapters: [
      [
        { option: "school", text: "I would ask who has a broken phone at home and count the hands.", reply: "Counting hands is a quick and clever way to check a problem. What would you ask the students who raise their hands?" },
        { option: "phone", text: "Older people. They have phones but can't fill forms on them.", reply: "You noticed that having a phone is not the same as being able to use it. Which form is hardest for them?" },
      ],
      [
        { option: "free-trials", text: "Fix one neighbour's phone for free and ask them to tell others.", reply: "One happy neighbour can bring many more, good thinking! What would make that neighbour want to tell a friend?" },
        { option: "", text: "A help table at school on Sundays, where we teach elders to use phones.", reply: "A Sunday help table is small, kind and easy to start. What is the first thing you would teach there?" },
      ],
      [
        { option: "same-day", text: "People who need the phone for work will pay a bit more for the same day.", reply: "You thought about who is in a hurry, and that helps to find a fair price. How much extra would feel fair?" },
        { option: "families+free", text: "Free for elders at first. Later, families can pay for printing forms.", reply: "Starting free builds trust, and you already have an idea for earning later. How much would one printed form cost you?" },
      ],
      [
        { option: "be-different", text: "Explain the repair to the customer. A big shop has no time for that.", reply: "Taking time to explain is something a big shop can't copy easily. How would customers find out that Jay does this?" },
        { option: "", text: "Nobody may come on the first Sunday. Then our teacher can tell everyone at the parents' meeting.", reply: "The parents' meeting is a smart backup, because families listen there. What one sentence could your teacher say about the table?" },
      ],
      [
        { option: "teach-elders", text: "Every Phone Mitra could run a class for elders once a month.", reply: "That joins the business with real help, and people remember that. What would the first class be about?" },
        { option: "developer", text: "I want to make an app with big buttons that reads everything aloud.", reply: "Big buttons and a voice would help so many elders. What is the first thing the app should read aloud?" },
      ],
    ],
    before: ["selling vegetables", true, 3, "ignore"],
    after: ["teaching others to use phones", true, 3, "ask-people"],
    summary: ["A Sunday help table for elders is a kind and simple way to start.", "Talk to your teacher this week and plan the very first table."],
  },
  {
    nickname: "राधा",
    avatar: "rabbit",
    language: "hi",
    joinedDaysAgo: 7,
    activeMinutesAgo: 3100,
    retries: { "1.2": ["will-you-pay", 2], "1.3": ["bad-phones", 2], "2.1": ["wait", 2], "2.3": ["avoid", 2], "3.1": ["rs-350", 3], "3.3": ["new-phone", 2] },
    chapters: [
      [
        { option: "family" },
        { option: "money", text: "गाँव के बड़े भाइयों को। काम ढूँढने शहर जाना पड़ता है।", reply: "तुमने गाँव की एक बड़ी बात देखी है। गाँव में ही कौन सा छोटा काम शुरू हो सकता है?" },
      ],
      [
        { option: "friends" },
        { option: "", text: "माँ के हाथ के अचार की छोटी बोतलें बेचना।", reply: "घर का अचार सबको पसंद आता है, और छोटी बोतल खरीदना आसान है! सबसे पहले किसे चखाना ठीक रहेगा?" },
      ],
      [
        { option: "covers" },
        // example.com belongs to nobody, so this is no real address.
        { option: "shopkeepers+rs-20-100", text: "दुकान वाले अंकल लेंगे। ऑर्डर का ईमेल achaar@example.com है।", reply: "दुकान पर अचार रखने से बहुत लोग उसे देखेंगे, अच्छा सोचा! ऑर्डर सँभालने में घर का कौन सा बड़ा मदद कर सकता है?", checks: ["masked"] },
      ],
    ],
    started: { choices: 1, scene: "ask-salma" },
    before: ["मालूम नहीं", false, 8, "ask-people"],
  },
  {
    nickname: "Sonu",
    avatar: "turtle",
    language: "hi",
    joinedDaysAgo: 7,
    activeMinutesAgo: 8800,
    retries: { "1.1": ["forget", 2], "1.2": ["like-my-idea", 3], "1.3": ["careless", 2] },
    chapters: [
      [
        // Shows the teacher what it looks like when a safety check stops the AI's reply.
        { option: "own-idea", text: "Sabko ek saath chaupal par bulakar poochta.", reply: FIXED_MESSAGES.blocked.hinglish, checks: ["blocked_output"] },
        { option: "other", text: "Kachra. Log sadak par phenk dete hain, sabko badboo aati hai.", reply: "Saaf sadak sabko pasand hai, tumne sahi cheez pakdi! Sabse zyada kachra kis jagah dikhta hai?" },
      ],
    ],
    before: ["kheti", true, 13, "complain"],
  },
];

const REPORTS: Omit<ClassReport, "students">[] = [
  {
    locale: "en",
    progress: "The class has made a strong start. Three of the five students finished all 5 chapters, and on average the class has finished 3.8 chapters. The three who took both quizzes did better after the story.",
    themes: [
      { title: "Water", text: "Nobody knows when the water will come, so families lose time waiting." },
      { title: "Getting around", text: "The bus comes only once a day, and school children miss it." },
      { title: "Using phones", text: "Older people have phones but find it hard to fill forms on them." },
    ],
    highlights: [
      "Kavita thought of a board at the handpump that shows when the water comes.",
      "Meena wants to start a Sunday help table where students teach elders to use phones.",
      "Imran planned a delivery service with a cycle and a basket, and has a backup for a puncture.",
    ],
    encourage: [
      { name: "राधा", text: "Has a lovely idea about selling homemade pickle in small bottles. Asking what comes next in Chapter 4 could help." },
      { name: "Sonu", text: "Noticed the rubbish on the road and kept trying until every choice was solved. A friendly word about starting Chapter 2 could help." },
    ],
    confusion: [
      "Profit: many first picked all the money that came in. Show with a few coins that the costs are taken away first.",
      "What to ask people: some wanted to ask “Will you pay?” at once. Explain that first we find out what people do today.",
    ],
    activity: { title: "Ask three people", text: "In pairs, students write one question about a daily problem. Each pair asks three people in the school and makes a tick for every answer. At the end, each pair says in one sentence what it learned." },
  },
  {
    locale: "hi",
    progress: "क्लास की शुरुआत बहुत अच्छी है। पाँच में से तीन छात्रों ने सभी 5 अध्याय पूरे किए, और क्लास ने औसतन 3.8 अध्याय पूरे किए हैं। जिन तीन छात्रों ने दोनों क्विज़ दिए, उनके अंक कहानी के बाद बढ़े।",
    themes: [
      { title: "पानी", text: "पानी कब आएगा, यह पता नहीं चलता, इसलिए घर वालों का समय इंतज़ार में जाता है।" },
      { title: "आना-जाना", text: "बस दिन में एक ही बार आती है और स्कूल के बच्चों से छूट जाती है।" },
      { title: "फ़ोन चलाना", text: "बड़े-बुज़ुर्गों के पास फ़ोन है, पर उस पर फ़ॉर्म भरना मुश्किल लगता है।" },
    ],
    highlights: [
      "Kavita ने हैंडपंप के पास पानी का समय बताने वाले बोर्ड का आइडिया दिया।",
      "Meena रविवार को मदद की मेज़ लगाना चाहती हैं, जहाँ छात्र बड़ों को फ़ोन चलाना सिखाएँ।",
      "Imran ने बास्केट वाली साइकिल से सामान पहुँचाने की योजना बनाई, और पंक्चर के लिए भी तैयारी सोची।",
    ],
    encourage: [
      { name: "राधा", text: "घर के अचार की छोटी बोतलों का बहुत प्यारा आइडिया दिया। अध्याय 4 में आगे क्या होगा, यह पूछने से मदद मिल सकती है।" },
      { name: "Sonu", text: "सड़क के कचरे पर ध्यान दिया और हर सवाल हल होने तक कोशिश की। अध्याय 2 शुरू करने के लिए दो प्यारे शब्द मदद कर सकते हैं।" },
    ],
    confusion: [
      "मुनाफ़ा: कई छात्रों ने पहले पूरी कमाई को ही मुनाफ़ा समझा। कुछ सिक्कों से दिखाएँ कि पहले ख़र्च घटता है।",
      "लोगों से क्या पूछें: कुछ छात्र सीधे “पैसे दोगे?” पूछना चाहते थे। समझाएँ कि पहले यह जानना है कि लोग आज क्या करते हैं।",
    ],
    activity: { title: "तीन लोगों से पूछो", text: "छात्र जोड़ी में रोज़ की किसी परेशानी पर एक सवाल लिखें। हर जोड़ी स्कूल में तीन लोगों से पूछे और हर जवाब पर एक निशान लगाए। अंत में हर जोड़ी एक वाक्य में बताए कि उसने क्या सीखा।" },
  },
];

/** For the coach on /demo: what one student wrote in this chapter, and the reply. By the page's language. */
export function sampleCoach(locale: string, chapter: number): Partial<Record<PromptType, { answer: string; reply: string }>> {
  const { chapters } = SAMPLE_STUDENTS.find((s) => s.nickname === (locale === "hi" ? "Kavita" : "Meena"))!;
  return Object.fromEntries(chapters[chapter - 1].map(({ text, reply }, i) => [PROMPTS[i], { answer: text!, reply: reply! }]));
}

const PROMPTS: PromptType[] = ["what_would_you", "founder_plan"];
const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;

function scored([earn, earnRight, pen, problem]: SampleStudent["before"]): { answers: ScoredAnswer[]; score: number } {
  const answers: ScoredAnswer[] = [
    { question: "earn", answer: earn, correct: earnRight },
    { question: "pen", answer: pen, correct: pen === 3 },
    { question: "problem", answer: problem, correct: problem === "ask-people" },
  ];
  return { answers, score: answers.filter((a) => a.correct).length };
}

/**
 * All rows of one room, in the order they must be written. `story`: the five chapters. `newId` makes the ids.
 * `now`: when the room is made; the page shows "25 minutes ago" from there (lib/backend/rooms.ts).
 */
export function sampleRows(roomId: string, story: Chapter[], now: Date, newId: () => string) {
  const ago = (ms: number) => new Date(now.getTime() - ms).toISOString();
  const rows = { students: [] as object[], progress: [] as object[], choices: [] as object[], prompt_answers: [] as object[], coach_replies: [] as object[], quiz_results: [] as object[], founder_plans: [] as object[], class_reports: [] as object[] };
  const idOf = new Map(SAMPLE_STUDENTS.map((s) => [s.nickname, newId()]));
  for (const s of SAMPLE_STUDENTS) {
    const student_id = idOf.get(s.nickname)!;
    const joined = s.joinedDaysAgo * DAY;
    const active = s.activeMinutesAgo * MINUTE;
    rows.students.push({ id: student_id, room_id: roomId, nickname: s.nickname, avatar: s.avatar, created_at: ago(joined), last_active_at: ago(active) });
    /** Chapters are spread evenly between joining and the last visit. */
    const steps = s.chapters.length + (s.started ? 1 : 0);
    const at = (n: number) => ago(joined - ((joined - active) * n) / steps);

    const answers: { chapter: number; prompt_type: PromptType; picked_option: string | null; text: string | null }[] = [];
    for (let n = 1; n <= steps; n++) {
      const done = n <= s.chapters.length;
      const choices = story[n - 1].scenes.flatMap((scene) => (scene.type === "choice" ? [scene.choice] : [])).slice(0, done ? undefined : s.started!.choices);
      for (const { no, options } of choices) {
        const best = options.find((o) => o.best)!.id;
        const [first, tries] = s.retries[`${n}.${no}`] ?? [best, 1];
        rows.choices.push({ student_id, chapter: n, choice_no: no, first_pick: first, final_pick: best, tries, created_at: at(n) });
      }
      rows.progress.push({ student_id, chapter: n, last_scene: done ? story[n - 1].scenes.at(-1)!.id : s.started!.scene, completed_at: done ? at(n) : null, founder_points: choices.length * 10, created_at: at(n) });
      if (!done) continue;
      s.chapters[n - 1].forEach(({ option, text, reply, checks = [] }, i) => {
        const id = newId();
        const answer = { chapter: n, prompt_type: PROMPTS[i], picked_option: option || null, text: text ?? null };
        answers.push(answer);
        rows.prompt_answers.push({ id, student_id, ...answer, language: s.language, created_at: at(n) });
        if (reply) rows.coach_replies.push({ answer_id: id, reply_text: reply, was_blocked: checks.some((c) => c !== "masked"), check_fired: checks, created_at: at(n) });
      });
    }
    rows.quiz_results.push({ student_id, phase: "before", ...scored(s.before), created_at: ago(joined) });
    if (s.after) rows.quiz_results.push({ student_id, phase: "after", ...scored(s.after), created_at: ago(active) });
    if (s.summary) {
      const plan = buildPlan(answers);
      rows.founder_plans.push({ student_id, plan: { ...plan, summary: { lines: s.summary, checks: [] } }, missions: pickMissions(plan), completed_at: ago(active), created_at: ago(active) });
    }
  }
  for (const report of REPORTS) {
    const words = JSON.stringify(report);
    const students = [...idOf].filter(([name]) => words.includes(name)).map(([, id]) => id);
    rows.class_reports.push({ room_id: roomId, report: { ...report, students, sample: true } satisfies ClassReport, generated_at: ago(20 * MINUTE) });
  }
  return rows;
}
