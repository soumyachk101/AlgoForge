import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { AuthProvider } from "@/components/providers/auth-provider";
import { Toaster } from "@/components/ui/sonner";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" });

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://algoforge.dev",
  ),
  title: {
    default: "AlgoForge — Sharpen your craft, one problem at a time",
    template: "%s · AlgoForge",
  },
  description:
    "A production-grade coding practice platform. Solve algorithm problems, run your code against hidden test cases, track your progress.",
  applicationName: "AlgoForge",
  keywords: [
    "algorithms",
    "coding practice",
    "leetcode alternative",
    "competitive programming",
    "data structures",
  ],
  authors: [{ name: "AlgoForge" }],
  openGraph: {
    type: "website",
    title: "AlgoForge — Sharpen your craft, one problem at a time",
    description:
      "Solve algorithm problems, run your code against hidden test cases, track your progress.",
    siteName: "AlgoForge",
  },
  twitter: { card: "summary_large_image", title: "AlgoForge" },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${mono.variable}`}
    >
      <body className="min-h-screen bg-background font-sans text-foreground antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          <AuthProvider>
            <div className="relative flex min-h-screen flex-col">
              <SiteHeader />
              <main className="flex-1">{children}</main>
              <SiteFooter />
            </div>
            <Toaster richColors closeButton position="top-right" />
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}