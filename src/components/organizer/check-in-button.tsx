"use client";

import { useTransition } from "react";
import { ScanLine, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { checkInTicket } from "@/lib/actions/ticket-actions";

export function CheckInButton({ ticketId }: { ticketId: string }) {
  const [isPending, startTransition] = useTransition();

  return (
    <Button
      size="sm"
      variant="outline"
      disabled={isPending}
      className="gap-1.5"
      onClick={() => {
        startTransition(async () => {
          const res = await checkInTicket(ticketId);
          if ("error" in res) toast.error("Check-in failed.");
          else toast.success("Attendee checked in.");
        });
      }}
    >
      {isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ScanLine className="h-3.5 w-3.5" />}
      Check in
    </Button>
  );
}
