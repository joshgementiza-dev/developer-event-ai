"use client";

import { useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Pencil, Trash2, Eye, EyeOff, Loader2 } from "lucide-react";
import { toast } from "sonner";
import type { Event } from "@/types";
import { Button } from "@/components/ui/button";
import { deleteEventAction, toggleEventStatusAction } from "@/lib/actions/event-actions";

export function EventRowActions({ event }: { event: Event }) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  return (
    <div className="flex items-center gap-1">
      {(event.status === "published" || event.status === "draft") && (
        <Button
          variant="ghost"
          size="icon"
          disabled={isPending}
          title={event.status === "published" ? "Unpublish" : "Publish"}
          onClick={() =>
            startTransition(async () => {
              const next = event.status === "published" ? "draft" : "published";
              const res = await toggleEventStatusAction(event.id, next);
              if ("error" in res) toast.error("Couldn't update status.");
              else toast.success(next === "published" ? "Event published." : "Moved to draft.");
              router.refresh();
            })
          }
        >
          {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : event.status === "published" ? (
            <EyeOff className="h-4 w-4" />
          ) : (
            <Eye className="h-4 w-4" />
          )}
        </Button>
      )}
      <Button variant="ghost" size="icon" nativeButton={false} render={<Link href={`/organizer/events/${event.id}/edit`} />} title="Edit">
        <Pencil className="h-4 w-4" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        disabled={isPending}
        title="Delete"
        onClick={() => {
          if (!window.confirm(`Delete "${event.title}"? This can't be undone.`)) return;
          startTransition(async () => {
            const res = await deleteEventAction(event.id);
            if ("error" in res) toast.error("Couldn't delete event.");
            else {
              toast.success("Event deleted.");
              router.refresh();
            }
          });
        }}
      >
        <Trash2 className="h-4 w-4 text-destructive" />
      </Button>
    </div>
  );
}
