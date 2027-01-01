// /dev/design: every design-system component in one place (see design/DESIGN.md).
// Hidden from search engines and switched off in the production environment.
import {
  ArrowRight,
  BookOpen,
  Copy,
  FileText,
  LayoutGrid,
  Lightbulb,
  Map as MapIcon,
  Mail,
  Pause,
  RefreshCw,
  RotateCcw,
  Settings,
  Sparkles,
  TrendingUp,
  Trash2,
  Users,
  UserRound,
  Volume2,
  Award,
  WifiOff,
  GraduationCap,
  Laptop,
  KeyRound,
} from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import type { ReactNode } from "react";
import {
  AppHeader,
  Avatar,
  LanguageToggle,
  Logo,
  RoomCode,
  TeacherHeaderActions,
} from "@/components/ui/app-header";
import { Badge, ChapterChip } from "@/components/ui/badge";
import { Bi } from "@/components/ui/bi";
import { Button, IconButton } from "@/components/ui/button";
import { Card, Eyebrow, StatCard } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Checkbox, TextField } from "@/components/ui/field";
import { BottomNav, Segmented, Tabs } from "@/components/ui/navigation";
import { PasswordField } from "@/components/ui/password-field";
import { ProgressBar } from "@/components/ui/progress";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import { clientMessages } from "@/lib/client-messages";
import { StudentTable, type StudentRow } from "@/components/ui/student-table";

export const metadata: Metadata = {
  title: "Design system · Gaon Se Founder",
  robots: { index: false, follow: false },
};

const icon = "size-5";

function Section({ id, title, hi, children }: { id: string; title: string; hi: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="flex flex-col gap-4">
      <h2 id={`${id}-h`} className="text-2xl font-semibold">
        <Bi en={title} hi={hi} stacked />
      </h2>
      {children}
    </section>
  );
}

const surfaces = [
  ["bg", "bg-bg", "#0B1120", "Page"],
  ["surface", "bg-surface", "#121A2C", "Cards"],
  ["surface-2", "bg-surface-2", "#1A2438", "Raised"],
  ["surface-3", "bg-surface-3", "#222E46", "Pressed"],
  ["input", "bg-input", "#0E1626", "Inputs"],
  ["border", "bg-border", "#2A3550", "Hairlines"],
  ["border-strong", "bg-border-strong", "#64739A", "Controls 3.7:1"],
] as const;

const textColours = [
  ["text", "text-text", "15.8:1"],
  ["text-muted", "text-text-muted", "7.2:1"],
  ["text-subtle", "text-text-subtle", "4.9:1"],
  ["teal", "text-teal", "8.3:1"],
  ["indigo", "text-indigo", "5.2:1"],
  ["violet", "text-violet", "5.9:1"],
  ["coral-soft", "text-coral-soft", "6.0:1"],
  ["pink", "text-pink", "5.9:1"],
  ["amber", "text-amber", "9.3:1"],
] as const;

const NOW = "2027-01-04T10:00:00Z";
/** Made-up rows, only for this page: `done` chapters, then one at `percent`. */
const chapters = (done: number, percent: number): StudentRow["chapters"] =>
  [0, 1, 2, 3, 4].map((i) =>
    i < done ? { status: "done", percent: 100 } : i > done ? { status: "locked", percent: 0 } : percent ? { status: "started", percent } : { status: "open", percent: 0 },
  );
const students: StudentRow[] = [
  { id: "arjun", nickname: "Arjun", avatar: "dog", chapters: chapters(3, 45), points: 100, lastActiveAt: "2027-01-04T09:55:00Z" },
  { id: "neha", nickname: "Neha", avatar: "bird", chapters: chapters(5, 0), points: 150, lastActiveAt: "2027-01-04T09:59:30Z" },
  { id: "rajesh", nickname: "Rajesh", avatar: "turtle", chapters: chapters(2, 0), points: 60, lastActiveAt: "2027-01-04T08:30:00Z" },
  { id: "pinky", nickname: "Pinky", avatar: null, chapters: chapters(0, 0), points: 0, lastActiveAt: "2027-01-01T10:00:00Z" },
];

export default async function DesignSystemPage() {
  await connection(); // read the environment at request time, not build time
  if (process.env.AMPLIFY_ENVIRONMENT_NAME === "production") notFound();

  return (
    <div className="min-h-dvh pb-24">
      {/* Header: teacher variant (live, sticky) */}
      <AppHeader
        center={
          <>
            <span className="flex flex-col rounded-control border border-border bg-surface-2 px-3 py-1 leading-tight">
              <span className="text-sm font-semibold">Class 8-B · Govt School Tonk</span>
              <span className="text-xs text-success">● Open / <span lang="hi">खुला है</span></span>
            </span>
            <RoomCode code="GSF-482" />
          </>
        }
      >
        <TeacherHeaderActions name="Sunita Sharma" />
      </AppHeader>

      <main className="mx-auto flex max-w-6xl flex-col gap-12 px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3">
          <Eyebrow>Design system · v1</Eyebrow>
          <h1 className="text-3xl font-bold lg:text-4xl">
            Gaon Se Founder <span className="text-text-muted">components</span>
          </h1>
          <p className="max-w-2xl text-text-muted">
            Every token and component from <code className="text-teal">design/DESIGN.md</code>. Mobile first, 48 px tap
            targets, one dark theme. Resize the window to 360 px to check the phone layouts.
          </p>
        </div>

        {/* 1. Colour */}
        <Section id="colour" title="Colour" hi="रंग">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
            {surfaces.map(([name, cls, hex, use]) => (
              <div key={name} className="overflow-hidden rounded-card border border-border">
                <div className={`h-16 ${cls}`} />
                <div className="bg-surface p-3 text-sm">
                  <p className="font-semibold">{name}</p>
                  <p className="text-text-subtle tabular-nums">{hex}</p>
                  <p className="text-text-muted">{use}</p>
                </div>
              </div>
            ))}
          </div>
          <Card>
            <p className="mb-3 text-sm text-text-muted">Text colours on surface-2, with measured contrast (≥ 4.5:1 needed)</p>
            <div className="grid grid-cols-1 gap-2 rounded-control bg-surface-2 p-4 sm:grid-cols-3">
              {textColours.map(([name, cls, ratio]) => (
                <p key={name} className={`${cls} font-semibold`}>
                  {name} <span className="font-normal text-text-subtle">· {ratio}</span>
                </p>
              ))}
            </div>
          </Card>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="flex h-16 items-center justify-center rounded-card bg-gradient-cta font-semibold text-ink">
              gradient-cta · ink text 6.7:1
            </div>
            <div className="flex h-16 items-center justify-center rounded-card bg-gradient-brand font-semibold text-ink">
              gradient-brand
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge tone="success">Completed</Badge>
            <Badge tone="warning">Paused / <span lang="hi">रुका</span></Badge>
            <Badge tone="danger">Error</Badge>
            <Badge tone="info">Active now</Badge>
            <Badge tone="ai">AI report</Badge>
            <Badge tone="neutral">Locked</Badge>
          </div>
        </Section>

        {/* 2. Typography */}
        <Section id="type" title="Typography" hi="अक्षर">
          <Card className="flex flex-col gap-5">
            <p className="text-4xl font-bold lg:text-5xl">
              From your gaon to your first business
            </p>
            <p lang="hi" className="text-3xl font-bold">गांव से अपने पहले बिज़नेस तक</p>
            <p className="text-2xl font-semibold">
              <Bi en="Chapter 3: Cost & Profit" hi="दाम और मुनाफ़ा" />
            </p>
            <p className="text-lg font-semibold">H3 · Card title / <span lang="hi">कार्ड का शीर्षक</span></p>
            <p className="max-w-prose">
              Body 16 px, line height 1.5. Ramesh Uncle fixes phones in his village. Today, three customers came with
              broken screens. How much should he charge so that he earns a profit?
            </p>
            <p lang="hi" className="max-w-prose">
              हिंदी का मुख्य पाठ 16 px, लाइन की ऊँचाई 1.7। रमेश अंकल अपने गाँव में फ़ोन ठीक करते हैं। आज तीन ग्राहक टूटी
              स्क्रीन लेकर आए। मुनाफ़ा कमाने के लिए उन्हें कितना पैसा लेना चाहिए?
            </p>
            <p className="text-sm text-text-muted">Small / helper 14 px: Write in Hindi, English or Hinglish.</p>
            <Eyebrow>Eyebrow label · 12 px uppercase</Eyebrow>
            <p className="text-3xl font-bold tabular-nums">₹1,250 · 340 pts · 76%</p>
          </Card>
        </Section>

        {/* 3. Buttons */}
        <Section id="buttons" title="Buttons" hi="बटन">
          <Card className="flex flex-col gap-6">
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="primary" icon={<ArrowRight className={icon} aria-hidden="true" />}>
                <Bi en="Sign In" hi="लॉगिन करें" />
              </Button>
              <Button variant="secondary">View Answers</Button>
              <Button variant="teal" icon={<Users className={icon} aria-hidden="true" />}>Create class</Button>
              <Button variant="warning" icon={<Pause className={icon} aria-hidden="true" />}>
                <Bi en="Pause Room" hi="रूम रोकें" />
              </Button>
              <Button variant="danger" icon={<Trash2 className={icon} aria-hidden="true" />}>Remove student</Button>
              <Button variant="ghost">Forgot password?</Button>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="primary" loading loadingLabel={<Bi en="Saving…" hi="सहेज रहे हैं…" />}>Save</Button>
              <Button variant="primary" disabled>Disabled</Button>
              <Button variant="secondary" disabled>Disabled</Button>
              <IconButton label="Refresh data"><RefreshCw className={icon} aria-hidden="true" /></IconButton>
              <IconButton label="Sound on"><Volume2 className={icon} aria-hidden="true" /></IconButton>
              <IconButton label="Copy room code"><Copy className={icon} aria-hidden="true" /></IconButton>
            </div>
            <div className="max-w-md">
              <Button variant="primary" size="lg" className="w-full">
                <Bi en="Play now" hi="खेलें" /> ▶
              </Button>
              <p className="mt-2 text-sm text-text-subtle">Large 56 px, full width: the main action on a phone.</p>
            </div>
          </Card>
        </Section>

        {/* 4. Inputs */}
        <Section id="inputs" title="Inputs" hi="फ़ॉर्म">
          <Card className="grid gap-6 md:grid-cols-2">
            <TextField
              label={<Bi en="Email Address" hi="ईमेल" />}
              type="email"
              autoComplete="email"
              placeholder="teacher@school.org"
              icon={<Mail className={icon} aria-hidden="true" />}
              required
            />
            <PasswordField
              label={<Bi en="Password" hi="पासवर्ड" />}
              placeholder="••••••••"
              trailingLabel={
                <a href="#inputs" className="inline-flex min-h-tap items-center text-sm text-violet hover:underline">
                  Forgot password?
                </a>
              }
            />
            <TextField
              label={<Bi en="Room code" hi="रूम कोड" />}
              placeholder="GSF-482"
              autoCapitalize="characters"
              className="text-lg font-bold tracking-[0.3em] uppercase"
              helper="Ask your teacher for the 6-character code on the board."
              icon={<KeyRound className={icon} aria-hidden="true" />}
            />
            <TextField
              label={<Bi en="4-digit PIN" hi="4 अंकों का पिन" />}
              inputMode="numeric"
              defaultValue="12"
              maxLength={4}
              error={<Bi en="PIN must be 4 digits" hi="पिन 4 अंकों का होना चाहिए" />}
            />
            <TextField label={<Bi en="Your name" hi="आपका नाम" />} placeholder="Arjun" disabled helper="Disabled field" />
            <div className="flex flex-col justify-end">
              <Checkbox label={<Bi en="Remember me" hi="मुझे याद रखें" />} defaultChecked />
            </div>
          </Card>
        </Section>

        {/* 5. Cards */}
        <Section id="cards" title="Cards" hi="कार्ड">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label={<Bi en="Students Joined" hi="छात्र" />}
              value="28"
              unit="/ 32"
              change="+3 joined today"
              icon={<Users className="size-6" aria-hidden="true" />}
            />
            <StatCard label="Avg. Chapter Progress" value="3.8" unit="/ 5" change="22 completed Ch 3">
              <ProgressBar value={76} label="Class average" />
            </StatCard>
            <StatCard
              label="Business Ideas Submitted"
              value="42"
              unit="ideas"
              change="12 new today"
              icon={<Lightbulb className="size-6" aria-hidden="true" />}
            />
            <StatCard
              label={<Bi en="Quiz Improvement" hi="क्विज़" />}
              value="+42%"
              change="Before 1.1/3 → After 2.4/3"
              icon={<TrendingUp className="size-6" aria-hidden="true" />}
            />
          </div>
          <div className="grid gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <h3 className="text-lg font-semibold">
                <Bi en="My Founder Plan" hi="मेरा फाउंडर प्लान" />
              </h3>
              <dl className="mt-4 grid gap-4 sm:grid-cols-3">
                <div><dt className="text-sm text-text-subtle">Problem</dt><dd>Phone repair</dd></div>
                <div><dt className="text-sm text-text-subtle">Customer</dt><dd>30+ students</dd></div>
                <div><dt className="text-sm text-text-subtle">Next step</dt><dd>Buy tools</dd></div>
              </dl>
              <Button variant="teal" className="mt-4" icon={<BookOpen className={icon} aria-hidden="true" />}>
                <Bi en="View Notebook" hi="नोटबुक देखें" />
              </Button>
            </Card>
            <Card glow="violet" className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-lg font-semibold">AI Class Report</h3>
                <Badge tone="ai">New</Badge>
              </div>
              <p className="text-sm text-text-muted">Top problem themes (Ch 1–2)</p>
              <ol className="flex flex-col gap-1 text-sm">
                <li className="flex justify-between"><span>1. Water supply</span><span className="text-text-subtle">9 students</span></li>
                <li className="flex justify-between"><span>2. Farm tools</span><span className="text-text-subtle">7 students</span></li>
                <li className="flex justify-between"><span>3. Rural transport</span><span className="text-text-subtle">6 students</span></li>
              </ol>
            </Card>
          </div>
          <Card glow="teal" className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <Badge tone="info">Current chapter</Badge>
              <p className="mt-2 text-lg font-semibold">
                <Bi en="Ch 4: The Backup Plan" hi="प्लान-B" />
              </p>
            </div>
            <Button variant="primary"><Bi en="Play now" hi="खेलें" /> ▶</Button>
          </Card>
        </Section>

        {/* 6. Badges, chips, progress */}
        <Section id="status" title="Badges, chapters and progress" hi="स्थिति">
          <Card className="flex flex-col gap-5">
            <div className="flex flex-wrap gap-2">
              <ChapterChip chapter={1} state="done" />
              <ChapterChip chapter={2} state="done" />
              <ChapterChip chapter={3} state="progress" progress={40} />
              <ChapterChip chapter={4} state="current" />
              <ChapterChip chapter={5} state="open" />
              <ChapterChip chapter={5} state="locked" />
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge tone="success">Completed · +50 pts</Badge>
              <Badge tone="neutral">Unlocks after Chapter 4</Badge>
              <Badge tone="warning">★ 340 pts</Badge>
            </div>
            <ProgressBar value={60} label={<Bi en="Chapter 4 progress" hi="अध्याय 4" />} />
          </Card>
        </Section>

        {/* 7. Navigation */}
        <Section id="navigation" title="Navigation" hi="नेविगेशन">
          <Tabs
            label="Teacher sections"
            items={[
              { label: "Class Dashboard", href: "#navigation", active: true, icon: <LayoutGrid className={icon} aria-hidden="true" /> },
              { label: "AI Class Report", href: "#ai", icon: <Sparkles className={icon} aria-hidden="true" /> },
              { label: "Ideas Wall", href: "#ideas", icon: <Lightbulb className={icon} aria-hidden="true" /> },
              { label: "Quiz Analysis", href: "#quiz", icon: <FileText className={icon} aria-hidden="true" /> },
              { label: "Room Settings", href: "#settings", icon: <Settings className={icon} aria-hidden="true" /> },
            ]}
          />
          <div className="max-w-md">
            <Segmented
              label="Sign-in type"
              options={[
                { label: <Bi en="Teacher Login" hi="शिक्षक लॉगिन" stacked />, href: "#navigation", active: true, icon: <Laptop className={icon} aria-hidden="true" /> },
                { label: <Bi en="Student Join" hi="छात्र शामिल हों" stacked />, href: "#student", icon: <GraduationCap className={icon} aria-hidden="true" /> },
              ]}
            />
          </div>
          <div className="max-w-md overflow-hidden rounded-card border border-border">
            <p className="bg-surface-2 px-4 py-2 text-sm text-text-muted">Student bottom navigation (fixed on phones)</p>
            <BottomNav
              label="Student navigation (demo)"
              fixed={false}
              items={[
                { label: <Bi en="Map" hi="नक्शा" stacked />, href: "#navigation", active: true, icon: <MapIcon className={icon} aria-hidden="true" /> },
                { label: <Bi en="Notebook" hi="नोटबुक" stacked />, href: "#notebook", icon: <BookOpen className={icon} aria-hidden="true" /> },
                { label: <Bi en="Certificate" hi="सर्टिफिकेट" stacked />, href: "#certificate", icon: <Award className={icon} aria-hidden="true" /> },
                { label: <Bi en="Switch user" hi="यूज़र बदलें" stacked />, href: "#switch", icon: <UserRound className={icon} aria-hidden="true" /> },
              ]}
            />
          </div>
          <Card className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-text-muted">Student header (compact)</p>
            <div className="flex items-center gap-2">
              <Logo compact />
              <Avatar name="Arjun" />
              <span className="flex flex-col leading-tight">
                <span className="font-semibold">Arjun</span>
                <span className="text-sm text-amber">★ 340 pts</span>
              </span>
              <LanguageToggle />
              <IconButton label="Sound on"><Volume2 className={icon} aria-hidden="true" /></IconButton>
            </div>
          </Card>
        </Section>

        {/* 8. Table */}
        <Section id="table" title="Student progress table" hi="छात्रों की प्रगति">
          <p className="text-sm text-text-muted">A table from tablet width up; a card list on phones (no sideways scrolling).</p>
          <div className="overflow-hidden rounded-card border border-border bg-surface shadow-card"><NextIntlClientProvider messages={clientMessages(await getMessages(), { room: true })}><StudentTable students={students} now={NOW} /></NextIntlClientProvider></div>
        </Section>

        {/* 9. Empty states */}
        <Section id="empty" title="Empty states" hi="खाली स्थिति">
          <div className="grid gap-4 lg:grid-cols-3">
            <EmptyState
              icon={<Users className="size-7" aria-hidden="true" />}
              title={<Bi en="No students yet" hi="अभी कोई छात्र नहीं" stacked />}
              description="Write room code GSF-482 on the board. Students join from their phones."
              action={<Button variant="teal" icon={<Copy className={icon} aria-hidden="true" />}>Copy room code</Button>}
            />
            <EmptyState
              icon={<BookOpen className="size-7" aria-hidden="true" />}
              title={<Bi en="Your notebook is empty" hi="आपकी नोटबुक खाली है" stacked />}
              description="Play Chapter 1 and your answers will appear here."
              action={<Button variant="primary"><Bi en="Start Chapter 1" hi="शुरू करें" /></Button>}
            />
            <EmptyState
              icon={<WifiOff className="size-7" aria-hidden="true" />}
              title={<Bi en="No internet" hi="इंटरनेट नहीं है" stacked />}
              description="Your answers are saved on this phone. They will upload when you are back online."
              action={<Button icon={<RotateCcw className={icon} aria-hidden="true" />}>Try again</Button>}
            />
          </div>
        </Section>

        {/* 10. Shape and elevation */}
        <Section id="shape" title="Spacing, radius and elevation" hi="आकार">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="flex h-24 items-center justify-center rounded-control border border-border bg-surface text-sm">rounded-control · 12 px</div>
            <div className="flex h-24 items-center justify-center rounded-card border border-border bg-surface text-sm shadow-card">rounded-card · 16 px · shadow-card</div>
            <div className="flex h-24 items-center justify-center rounded-sheet border border-border bg-surface text-sm">rounded-sheet · 24 px</div>
            <div className="flex h-24 items-center justify-center rounded-card bg-surface text-sm shadow-glow-teal">shadow-glow-teal</div>
            <div className="flex h-24 items-center justify-center rounded-card bg-surface text-sm shadow-glow-violet">shadow-glow-violet</div>
            <div className="flex h-24 items-center justify-center rounded-card bg-gradient-cta text-sm font-semibold text-ink shadow-glow-cta">shadow-glow-cta</div>
          </div>
          <div className="flex flex-wrap items-end gap-3">
            {[2, 3, 4, 6, 8, 12].map((n) => (
              <div key={n} className="flex flex-col items-center gap-1 text-xs text-text-subtle">
                <div className="bg-teal" style={{ width: n * 4, height: n * 4 }} />
                {n * 4}px
              </div>
            ))}
            <div className="flex flex-col items-center gap-1 text-xs text-text-subtle">
              <div className="size-tap rounded-control border-2 border-dashed border-coral" />
              tap 48px
            </div>
          </div>
        </Section>
      </main>
    </div>
  );
}
