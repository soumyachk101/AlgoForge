"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  React.useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html>
      <body className="bg-background text-foreground">
        <div className="grid min-h-screen place-items-center px-4">
          <div className="max-w-md text-center">
            <p className="font-mono text-sm text-muted-foreground">
              Error {error.digest ?? ""}
            </p>
            <h1 className="mt-2 text-2xl font-semibold">Something went wrong</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {error.message || "An unexpected error occurred."}
            </p>
            <div className="mt-6 flex justify-center gap-2">
              <Button onClick={() => reset()}>Try again</Button>
              <Button variant="outline" onClick={() => (window.location.href = "/")}>
                Go home
              </Button>
            </div>
          </div>
        </div>
      </body>
    </html>
  );
}