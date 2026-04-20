import Link from "next/link";
import {
  BookOpen,
  HeartHandshake,
  LayoutDashboard,
  Shield,
  Sparkles,
} from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";

const featurePanels = [
  {
    title: "Students",
    description:
      "Book sessions, review upcoming visits, and browse vetted self-help content when you need it.",
    icon: BookOpen,
  },
  {
    title: "Counselors",
    description:
      "See your caseload, session notes, and availability in a layout built for focus and clarity.",
    icon: HeartHandshake,
  },
  {
    title: "Administrators",
    description:
      "Monitor engagement and system health with straightforward dashboards and exports.",
    icon: Shield,
  },
] as const;

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-muted/40 to-background">
      <header className="border-b border-border bg-card/80 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Sparkles className="h-5 w-5" aria-hidden />
            </span>
            <div>
              <p className="text-lg font-semibold text-foreground">{SITE_NAME}</p>
              <p className="text-sm text-muted-foreground">Secure · role-based access</p>
            </div>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main id="main-content" className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
            {SITE_NAME}
          </h1>
          <p className="mt-4 text-lg text-muted-foreground">{SITE_DESCRIPTION}</p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featurePanels.map(({ title, description, icon: Icon }) => (
            <section
              key={title}
              className="rounded-2xl border border-border bg-card p-6 shadow-sm transition hover:shadow-md"
              aria-labelledby={`panel-${title}`}
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                <Icon className="h-6 w-6" aria-hidden />
              </div>
              <h2 id={`panel-${title}`} className="mt-4 text-lg font-semibold text-card-foreground">
                {title}
              </h2>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{description}</p>
            </section>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Link
            href="/auth/login"
            className="inline-flex min-h-11 min-w-[10rem] items-center justify-center rounded-xl bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm transition hover:opacity-90 focus-visible:outline focus-visible:ring-2 focus-visible:ring-ring"
          >
            <LayoutDashboard className="mr-2 h-4 w-4" aria-hidden />
            Sign in
          </Link>
          <Link
            href="/auth/register"
            className="inline-flex min-h-11 min-w-[10rem] items-center justify-center rounded-xl border border-border bg-card px-6 py-2.5 text-sm font-semibold text-foreground shadow-sm transition hover:bg-muted focus-visible:outline focus-visible:ring-2 focus-visible:ring-ring"
          >
            Create an account
          </Link>
        </div>

        <p className="mt-10 text-center text-sm text-muted-foreground">
          If you are in crisis, contact local emergency services or a crisis line immediately. This app is not a
          substitute for emergency care.
        </p>
      </main>
    </div>
  );
}
