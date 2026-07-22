"use client";

import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { applyAsOrganizer, type OrganizerApplicationState } from "@/lib/actions/organizer-actions";

const initialState: OrganizerApplicationState = {};

export function OrganizerApplicationForm() {
  const [state, formAction, isPending] = useActionState(applyAsOrganizer, initialState);

  if (state.success) {
    return (
      <p className="rounded-lg border border-primary/30 bg-primary/5 p-4 text-sm text-primary">
        Application submitted. An admin will review it shortly.
      </p>
    );
  }

  return (
    <form action={formAction} className="max-w-lg space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="reason">Why do you want to organize events?</Label>
        <Textarea id="reason" name="reason" rows={4} placeholder="A sentence or two is fine." />
      </div>
      {state.error && (
        <p className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {state.error}
        </p>
      )}
      <Button type="submit" disabled={isPending}>
        {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
        Submit application
      </Button>
    </form>
  );
}
