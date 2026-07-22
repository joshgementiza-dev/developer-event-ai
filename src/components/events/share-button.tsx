"use client";

import { Share2 } from "lucide-react";
import { toast } from "sonner";

export function ShareButton({ title }: { title: string }) {
  return (
    <button
      type="button"
      aria-label="Share event"
      onClick={() => {
        if (typeof navigator !== "undefined" && navigator.clipboard) {
          navigator.clipboard.writeText(window.location.href);
        }
        toast.success("Link copied", { description: title });
      }}
      className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-background/80 backdrop-blur transition-colors hover:border-primary"
    >
      <Share2 className="h-[18px] w-[18px]" />
    </button>
  );
}
