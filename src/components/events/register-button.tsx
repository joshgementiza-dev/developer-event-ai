"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Ticket, Check, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { registerForEvent } from "@/lib/actions/ticket-actions";

export function RegisterButton({
  eventSlug,
  isLoggedIn,
  alreadyRegistered,
  soldOut,
  price,
  currency,
}: {
  eventSlug: string;
  isLoggedIn: boolean;
  alreadyRegistered: boolean;
  soldOut: boolean;
  price: number;
  currency: string;
}) {
  const [registered, setRegistered] = useState(alreadyRegistered);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  if (registered) {
    return (
      <Button size="lg" variant="secondary" disabled className="w-full gap-2 border border-primary/40 text-primary">
        <Check className="h-4 w-4" /> You&apos;re registered
      </Button>
    );
  }

  if (soldOut) {
    return (
      <Button size="lg" variant="secondary" disabled className="w-full">
        Sold out
      </Button>
    );
  }

  return (
    <Button
      size="lg"
      disabled={isPending}
      className="w-full gap-2"
      onClick={() => {
        if (!isLoggedIn) {
          router.push(`/login?callbackUrl=/events/${eventSlug}`);
          return;
        }
        startTransition(async () => {
          const res = await registerForEvent(eventSlug);
          if ("error" in res) {
            if (res.error === "sold-out") toast.error("This event just sold out.");
            else if (res.error === "already-registered") setRegistered(true);
            else toast.error("Something went wrong. Try again.");
            return;
          }
          setRegistered(true);
          toast.success("You're registered!", {
            description: `Ticket code: ${res.ticket.code}`,
          });
        });
      }}
    >
      {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Ticket className="h-4 w-4" />}
      {price === 0 ? "Register for free" : `Register — ${new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: 0 }).format(price)}`}
    </Button>
  );
}
