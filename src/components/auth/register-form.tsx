"use client";

import { useActionState, useEffect } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { registerAction, type AuthFormState } from "@/lib/actions/auth-actions";

const initialState: AuthFormState = {};

export function RegisterForm({ callbackUrl, oauthError }: { callbackUrl: string; oauthError?: string }) {
  const [state, formAction, isPending] = useActionState(registerAction, initialState);

  useEffect(() => {
    if (oauthError === "already_exists") {
      toast.error("Account already exists", {
        description: "An account with this email is already registered. Please log in instead.",
        action: {
          label: "Log in",
          onClick: () => { window.location.href = "/login"; },
        },
      });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (state.errorCode === "already-registered") {
      toast.error("Account already exists", {
        description: "This email is already registered. Please log in instead.",
        action: {
          label: "Log in",
          onClick: () => { window.location.href = "/login"; },
        },
      });
    }
  }, [state]);

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="callbackUrl" value={callbackUrl} />

      <div className="space-y-1.5">
        <Label htmlFor="name">Full name</Label>
        <Input id="name" name="name" required placeholder="Ada Lovelace" autoComplete="name" />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" required placeholder="you@company.com" autoComplete="email" />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="password">Password</Label>
        <Input id="password" name="password" type="password" required minLength={8} placeholder="At least 8 characters" autoComplete="new-password" />
      </div>

      {state.error && state.errorCode !== "already-registered" && (
        <p className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {state.error}
        </p>
      )}

      <Button type="submit" className="w-full" disabled={isPending}>
        {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
        Create account
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link href="/login" className="text-foreground underline underline-offset-4 hover:text-primary">
          Log in
        </Link>
      </p>
    </form>
  );
}
