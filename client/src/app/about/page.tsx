"use client";

import * as React from "react";
import { Heart, Sparkles, Target, Users } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Logo } from "@/components/shared/logo";

export default function AboutPage() {
  return (
    <div className="container max-w-3xl py-16">
      <div className="flex items-center gap-3">
        <Logo />
      </div>
      <h1 className="mt-8 text-4xl font-bold tracking-tight">
        We believe practice should feel like craft.
      </h1>
      <p className="mt-4 text-lg text-muted-foreground">
        AlgoForge started as a personal project for engineers who wanted a
        quieter, more focused place to practice algorithms — without the
        dopamine loops, the busywork, the noise.
      </p>

      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        <Pillar icon={<Target className="h-4 w-4" />} title="Real feedback">
          Every submission runs against hidden test cases, with a hard time limit.
          What you see is what you'd get in production.
        </Pillar>
        <Pillar icon={<Sparkles className="h-4 w-4" />} title="Quiet UI">
          No streak anxiety, no XP inflation. The focus is on the code, the
          problem, and the result.
        </Pillar>
        <Pillar icon={<Users className="h-4 w-4" />} title="For engineers">
          Built by working engineers, for working engineers. If you've ever
          bombed a coding interview because you didn't grind enough — this is
          for you.
        </Pillar>
        <Pillar icon={<Heart className="h-4 w-4" />} title="Open and free">
          Free to use, forever. We may add premium features later, but the core
          platform stays open.
        </Pillar>
      </div>
    </div>
  );
}

function Pillar({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-center gap-2 font-semibold">
          <span className="grid h-7 w-7 place-items-center rounded-md bg-primary/10 text-primary">
            {icon}
          </span>
          {title}
        </div>
        <p className="mt-2 text-sm text-muted-foreground">{children}</p>
      </CardContent>
    </Card>
  );
}