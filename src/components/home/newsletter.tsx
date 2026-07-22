"use client";

import { useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export function Newsletter() {
  const [submitted, setSubmitted] = useState(false);

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
      <div className="relative overflow-hidden rounded-2xl border border-border bg-card px-6 py-14 text-center sm:px-16">
        <div className="absolute inset-0 bg-grid opacity-40 [mask-image:radial-gradient(ellipse_70%_60%_at_50%_50%,black,transparent)]" />
        <div className="relative">
          <p className="font-mono-code text-xs uppercase tracking-wider text-primary">Stay in the loop</p>
          <h2 className="mx-auto mt-3 max-w-lg font-display text-2xl font-medium tracking-tight sm:text-3xl text-balance">
            Get the best developer events, delivered weekly.
          </h2>
          <p className="mx-auto mt-3 max-w-md text-sm text-muted-foreground">
            No spam, no fluff — just events worth your calendar. Unsubscribe anytime.
          </p>

          {submitted ? (
            <div className="mx-auto mt-7 flex max-w-sm items-center justify-center gap-2 rounded-lg border border-primary/40 bg-primary/10 px-4 py-3 text-sm font-medium text-primary">
              <Check className="h-4 w-4" /> You&apos;re on the list.
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSubmitted(true);
              }}
              className="mx-auto mt-7 flex max-w-sm flex-col gap-2 sm:flex-row"
            >
              <Input
                type="email"
                required
                placeholder="you@company.com"
                className="h-11 bg-background"
              />
              <Button type="submit" className="h-11 shrink-0">
                Subscribe <ArrowRight className="h-4 w-4" />
              </Button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
