import Link from "next/link";
import { Logo } from "@/components/shared/logo";

export function SiteFooter() {
  return (
    <footer className="border-t border-border/60 bg-background/50 py-10">
      <div className="container flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
        <div className="flex flex-col gap-2">
          <Logo />
          <p className="text-sm text-muted-foreground">
            Sharpen your craft, one problem at a time.
          </p>
        </div>
        <nav className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
          <Link href="/problems" className="hover:text-foreground">Problems</Link>
          <Link href="/leaderboard" className="hover:text-foreground">Leaderboard</Link>
          <Link href="/about" className="hover:text-foreground">About</Link>
          <a href="https://github.com" target="_blank" rel="noreferrer" className="hover:text-foreground">GitHub</a>
        </nav>
        <p className="text-xs text-muted-foreground">
          © {new Date().getFullYear()} AlgoForge. All rights reserved.
        </p>
      </div>
    </footer>
  );
}