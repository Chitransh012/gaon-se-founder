<p align="center">
  <img src="public/brand/logo-clean.png" alt="Gaon Se Founder logo" width="220">
</p>

# Gaon Se Founder · गांव से फाउंडर

**Talent is everywhere. Exposure isn't.**

Gaon Se Founder ("from village to founder") is a story game in Hindi and English that teaches founder thinking to students aged 11 to 16 in India's villages and bastis (informal city settlements). Children there solve hard problems every day, but nobody tells them that this is how founders think.

Built for the AWS Amplify Your Ideas hackathon.

## Try it

**Live site: https://gaon-se-founder.amplify.app**

You don't need an account or an email address. Open **[/demo](https://gaon-se-founder.amplify.app/demo)** and choose:

- **Play as a student:** play any of the five chapters. Nothing is saved, and the coach shows a saved sample reply.
- **Look at a teacher's dashboard:** a sample class of five made-up students, further down the same page.
- **Sign in as demo teacher:** one tap. Create your own room, join it as a student in a private window, and try the real AI coach.

Everyone shares the demo teacher account, so please don't type real names or personal details. It can make three new AI class reports a day.

![Home page with the line "Talent is everywhere. Exposure isn't." and three buttons: I'm a Student, I'm a Teacher, Try demo](screenshots/01-home.png)

## How it works

### For students

**1. Play the story.** Five short chapters follow Jay, who starts a phone repair business in his village. They cover spotting a problem, the first customer, money, setbacks and growing. Every story line has a voice, and each word lights up as it is spoken, which helps students who find reading hard.

![Story scene in Jay's kitchen. Jay says: "Papa, look! I earned Rs 350 this week!"](screenshots/07-story-scene.png)

**2. Think about your own village.** In each chapter, students write their own ideas. An AI coach replies with one encouraging sentence and one question ([see an example](#how-the-ai-safety-works)).

**3. Move along the map.** Each finished chapter earns Founder Points and opens the next one.

![Journey map: a glowing path links the chapters, with Chapters 2, 3 and 4 completed](screenshots/06-journey-map.png)

**4. Finish with a plan.** The ending gives each student their own founder plan, made from their picks and words, with three small missions and a certificate.

![Young Founder certificate with a nickname, class, date and Founder Points](screenshots/09-certificate.png)

### For teachers

Teachers create a room and share its code. Students join with a nickname, an avatar and a picture PIN. The dashboard shows each student's progress and answers, an Ideas Wall, and quiz results from before and after the story.

![Teacher dashboard with students joined, average progress, ideas submitted and quiz improvement](screenshots/03-teacher-dashboard.png)

An AI class report sums up how the class is doing.

![Progress of five sample students next to a class report](screenshots/04-teacher-progress-ai-report.png)

Both pictures show the sample class: the students are made up, and we wrote its report ourselves.

## Architecture

```mermaid
flowchart LR
  S["Student's phone"]
  T["Teacher's browser"]
  G["GitHub Actions<br/>every 2 days"]

  subgraph AWS["AWS Amplify Gen 3"]
    N["Next.js app<br/>pages and API routes"]
    A["Sign-in<br/>Better Auth"]
    D[("Postgres<br/>row-level security")]
  end

  F["lib/safety.ts<br/>checks before and after"]
  I["lib/ai.ts<br/>counts every call"]
  M["Gemini 3.5 Flash-Lite"]
  P["Amazon Polly<br/>run once by a script"]

  S --> N
  T --> N
  G -->|"/api/health"| N
  N --> A
  N --> D
  N --> F --> I --> M
  P -.->|"MP3 files in the repo"| N
```

| Part | What we use |
|---|---|
| Hosting, database, sign-in | AWS Amplify Gen 3: hosting, Postgres, Better Auth |
| App | Next.js 16, React 19, TypeScript |
| Design and movement | Tailwind CSS 4, Framer Motion (package `motion`), SVG story art drawn in code |
| Languages | next-intl, Hindi and English |
| AI | Gemini 3.5 Flash-Lite, called only through `lib/ai.ts` and wrapped by `lib/safety.ts` |
| Voices | Amazon Polly, voice Kajal: 518 files made before deployment, so playing them makes no Polly call |
| Keep-alive | A GitHub Actions workflow that calls `/api/health` |
| Tests | Vitest, plus scripts that test the preview backend |

## How the database is protected

**Row-level security.** Every table has rules inside Postgres about who can read or write each row. Students reach only their own work, teachers only their own rooms, and signed-out visitors only the demo room. A mistake in a page therefore doesn't open up other people's data. In a paused room, the database itself refuses new student work.

**Scores and AI results come from the server.** Students and teachers can read quiz results, coach replies, founder plans and class reports, but have no permission to write them. Nobody can send in a made-up quiz score.

**Little use of the admin role.** `service_role` skips row-level security, so only two files may use it, and a unit test enforces this:

- `lib/student-actions.ts`: student join and sign-in, PIN reset, and deleting student accounts. The teacher's actions first check that the teacher owns the room.
- `lib/coach/records.ts`: counting AI calls, and saving coach replies, scored quizzes, teachers' quiz marks, founder plans and class reports.

**Student sign-in without an email.** The sign-in system needs an email and a password, but we don't want to ask children for either. So:

1. A student joins with a room code, a nickname, an avatar and four pictures as a PIN.
2. The server creates a hidden account with a random address that can't receive mail. Only a salted scrypt hash of the PIN is stored.
3. At sign-in, the database counts the try before the PIN is checked. Every fifth wrong try locks the student out: 15 minutes, then 1 hour, then 24 hours.
4. After a correct PIN, the server sets a new random password, signs in with it once and forgets it. The phone gets only a session.

These hidden accounts can never become teacher accounts.

`npm run check:rls` tests the access rules on the preview backend, acting as two teachers, a student and a signed-out visitor.

## How the AI safety works

Here is a real reply from the AI coach:

![A student picks "Water" and writes who faces the problem. The AI coach replies with one encouraging sentence and one question](screenshots/08-coach-reply.png)

Every coach request goes through these steps:

1. **Masking.** Phone numbers, email addresses and Aadhaar-style numbers are replaced with placeholders.
2. **Word list.** An answer with an abusive word in English, Hindi or Hinglish is never sent to the AI.
3. **Daily limits.** The database counts each call before it is made: 450 a day for the whole app and 15 a day for each student. Each room can have 10 class reports a day.
4. **Gemini's own filters.** All four harm categories block at "medium and above". The strictest level also blocked good ideas, such as selling pickles.
5. **Reply check.** The reply goes through the same masking and word list. If anything is found, the student sees a kind fixed message instead.

If the AI is down or a limit is reached, the answer is still saved and the game goes on. Logs hold token counts and results, never the student's words.

In class reports, nicknames are replaced with tags such as `[[S01]]` before anything is sent, and put back afterwards.

No filter is perfect: the word list can't know every bad word, and a name that a student types in an answer to the coach isn't masked.

The home page tells students and teachers about these protections in simple words:

![The "Safe for students" note: no email or phone number, and safety checks on every AI reply](screenshots/05-safe-for-students.png)

### An honest note about Gemini and children

- **Age:** the [Gemini API terms](https://ai.google.dev/gemini-api/terms) don't allow its use in apps directed at, or likely to be used by, people under 18. This game is made for ages 11 to 16, so **it must not be used with real students while it runs on Gemini.**
- **Data:** on the free tier, Google may use prompts and replies to improve its products, and people may review them.
- **What we do now:** this is a hackathon demo, tested only by adults. What we send is the students' answers and choices, with the game's questions and, for class reports, progress and quiz results. We never send nicknames or ids. That lowers the privacy risk, but it doesn't meet the age rule.
- **Before any classroom use:** change the AI provider to one whose terms allow this age group. Only `lib/ai.ts` talks to Gemini, so that is the one file to replace.

## What it costs

| Part | Cost |
|---|---|
| Amplify Gen 3, Basic plan | $0 a month |
| Gemini, free tier | $0 |
| GitHub Actions, public repository | $0 |
| Amazon Polly, all 518 voices | about $0.80, once |
| **Running the demo** | **$0 a month** |

The Polly figure is the list price: about 51,000 characters, including the word timings, at $16 per million.

We designed around these free limits:

| Limit | What we did |
|---|---|
| About 500 Gemini calls a day for each Google project | The app stops itself at 450. Preview and production have separate keys. |
| 100 backend hours a month (BCU-hours), shared by preview and production | The backend sleeps when idle, and voices and art are plain files that don't touch the database. |
| The backend is paused after 7 days without use | A GitHub workflow calls `/api/health` every 2 days. It fails visibly if the site is down or the database time is old. |

For real classes, expect to pay for an AI provider and probably for Amplify's Pro plan, which was $20 a month in January 2027. See [Amplify pricing](https://docs.aws.amazon.com/amplify/latest/userguide/pricing.html).

## Run it yourself

You don't need Docker. The app on your computer talks to a **preview backend** in your own AWS account.

**You need:** Node.js 24, the latest AWS CLI v2, an AWS account, and a Gemini API key if you want the AI.

1. **Get the code.**

   ```bash
   git clone https://github.com/Chitransh012/gaon-se-founder.git
   cd gaon-se-founder
   npm ci
   ```

2. **Sign in to AWS.** The scripts use a profile called `gsf` and the Mumbai region, `ap-south-1`. To use others, change them in `scripts/` and `lib/backend/service-role.ts`.

   ```bash
   aws login --profile gsf
   export AWS_PROFILE=gsf          # PowerShell: $env:AWS_PROFILE = "gsf"
   ```

3. **Create the app in your account.** The settings come from `amplify.jsonc`.

   ```bash
   aws amplifygen3 create
   ```

4. **Store the two settings.** The first command asks for your Gemini key without showing it. For the second, choose any password of at least 8 characters. It is shown publicly on `/demo`, so don't use it anywhere else.

   ```bash
   aws amplifygen3 var set GEMINI_API_KEY --secret -e preview
   aws amplifygen3 var set DEMO_TEACHER_PASSWORD "<demo password>" -e preview
   ```

5. **Deploy to preview.** This also creates the database tables from `migrations/`, and prints your preview URL.

   ```bash
   aws amplifygen3 deploy -e preview
   ```

6. **Connect your computer.** Show the backend's URL and publishable key:

   ```bash
   aws amplifygen3 backend info -e preview
   ```

   Put them in a new file called `.env.local`. Git ignores it.

   ```bash
   AMPLIFY_BACKEND_URL=<backend URL>
   AMPLIFY_BACKEND_PUBLISHABLE_KEY=<publishable key>
   DEMO_TEACHER_PASSWORD=<the same demo password>
   ```

7. **Add the sample class, then start the app.**

   ```bash
   npm run seed:demo
   npm run dev
   ```

   Open http://localhost:3000.

On localhost the coach always says it is resting, because the Gemini key exists only on AWS. Use your preview URL to test the AI.

If you run your own live copy, change the address in `.github/workflows/health.yml`.

### Useful commands

| Command | What it does |
|---|---|
| `npm test` | Unit tests. No AWS needed. |
| `npm run build` | Production build |
| `npm run check:rls` | Tests the access rules on preview, then deletes its test users |
| `npm run check:coach` | Tests the coach on the preview site. Uses about 25 of the day's AI calls. |
| `npm run generate:audio -- --all-lines` | Makes voices for changed lines only. Add `--dry-run` to see the cost first. |

### Where things are

| Folder | What is in it |
|---|---|
| `app/` | Pages and API routes |
| `components/` | Screens, story player and art |
| `content/` | Chapters and quiz |
| `lib/` | Game rules, AI, safety and database access |
| `messages/` | All text in Hindi and English |
| `migrations/` | Database tables and access rules |

## Built with the AWS Agent Toolkit and the aws-amplify skill

We built this app with Claude Code and the [Agent Toolkit for AWS](https://docs.aws.amazon.com/agent-toolkit/latest/userguide/what-is-agent-toolkit.html). Its `aws-amplify` skill guided the Amplify Gen 3 work: deployments, migrations, sign-in and row-level security. Its AWS MCP Server gave the agent current AWS documentation.

**The skill in Claude Code**

![Claude Code confirming that the aws-amplify skill is installed, with its main file, 98 reference guides and version](proof/01-aws-amplify-skill.png)

We also measured the app before and after a round of speed work.

**Lighthouse, mobile:** final speed scores of 88 to 91, and 100 for accessibility on all three pages.

![Table of Lighthouse scores for the home page, the demo page and a chapter](proof/02-lighthouse-scores.png)

**A simulated cheap phone** (slow 4G, processor slowed 4 times): a typical tap now gets a reaction in 0.07 seconds, down from 0.29.

![Table of waiting times on a slow phone, before and after](proof/03-slow-phone-times.png)

## License

[MIT](LICENSE)
