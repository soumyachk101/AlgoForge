import Link from "next/link";
import { ArrowRight, Code2, Sparkles, Trophy, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function HomePage() {
  return (
    <>
      <Hero />
      <Features />
      <CtaBanner />
    </>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 -z-10 grid-pattern opacity-30 [mask-image:linear-gradient(to_bottom,black,transparent_70%)]" />
      <div className="absolute -top-40 left-1/2 -z-10 h-[480px] w-[820px] -translate-x-1/2 rounded-full bg-primary/20 blur-3xl" />
      <div className="container relative py-20 md:py-32">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-border/60 bg-background/60 px-3 py-1 text-xs text-muted-foreground backdrop-blur">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            A new home for deliberate practice
          </span>
          <h1 className="mt-6 text-4xl font-bold leading-tight tracking-tight md:text-6xl">
            Sharpen your craft,{" "}
            <span className="gradient-text">one problem at a time.</span>
          </h1>
          <p className="mt-6 text-balance text-lg text-muted-foreground md:text-xl">
            AlgoForge is a focused coding practice platform. Real editor, real
            test cases, instant feedback. Built for engineers who care about
            craft, not gamified dopamine loops.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <Button asChild size="xl" className="gap-2">
              <Link href="/register">
                Start practicing <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="xl" variant="outline">
              <Link href="/problems">Browse problems</Link>
            </Button>
          </div>
          <p className="mt-4 text-xs text-muted-foreground">
            Free. No credit card. Bring your own coffee.
          </p>
        </div>
      </div>
    </section>
  );
}

function Features() {
  const items = [
    {
      icon: Code2,
      title: "Real editor, real code",
      body: "Monaco-powered editor with JavaScript and Python. Multi-file projects, syntax highlighting, autocompletion — everything you'd expect.",
    },
    {
      icon: Zap,
      title: "Hidden test cases",
      body: "Submit against real edge cases. The test runner runs your code in an isolated worker with a hard time limit and surfaces what failed.",
    },
    {
      icon: Trophy,
      title: "Progress that matters",
      body: "Track solved problems, best runtimes, and a real leaderboard. No \"XP\" inflation — just signal.",
    },
  ];
  return (
    <section className="border-t border-border/60 bg-muted/20 py-20">
      <div className="container">
        <div className="grid gap-6 md:grid-cols-3">
          {items.map(({ icon: Icon, title, body }) => (
            <div
              key={title}
              className="group rounded-xl border border-border/60 bg-card p-6 shadow-sm transition-all hover:-translate-y-1 hover:shadow-md"
            >
              <div className="grid h-10 w-10 place-items-center rounded-lg bg-primary/10 text-primary">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-lg font-semibold">{title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function CtaBanner() {
  return (
    <section className="py-20">
      <div className="container">
        <div className="relative overflow-hidden rounded-2xl border border-border/60 bg-gradient-to-br from-card to-muted p-10 md:p-14">
          <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-primary/20 blur-3xl" />
          <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div>
              <h2 className="text-2xl font-bold md:text-3xl">
                Ready to ship code you can be proud of?
              </h2>
              <p className="mt-2 max-w-xl text-muted-foreground">
                Create an account, pick a problem, and start writing code that
                works — not just code that compiles.
              </p>
            </div>
            <Button asChild size="xl" className="gap-2">
              <Link href="/register">
                Create your account <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}