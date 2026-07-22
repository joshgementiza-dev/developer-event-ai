"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Heart } from "lucide-react";
import { toast } from "sonner";
import { toggleFavorite } from "@/lib/actions/favorite-actions";
import { cn } from "@/lib/utils";

export function FavoriteButton({
  eventId,
  initialFavorited,
  isLoggedIn,
  className,
  size = "default",
}: {
  eventId: string;
  initialFavorited: boolean;
  isLoggedIn: boolean;
  className?: string;
  size?: "default" | "sm";
}) {
  const [favorited, setFavorited] = useState(initialFavorited);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  return (
    <button
      type="button"
      aria-pressed={favorited}
      aria-label={favorited ? "Remove from favorites" : "Save to favorites"}
      disabled={isPending}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!isLoggedIn) {
          toast("Log in to save favorites", {
            action: { label: "Log in", onClick: () => router.push("/login") },
          });
          return;
        }
        setFavorited((f) => !f);
        startTransition(async () => {
          const res = await toggleFavorite(eventId);
          if ("error" in res) {
            setFavorited((f) => !f);
            router.push("/login");
          }
        });
      }}
      className={cn(
        "flex items-center justify-center rounded-full border border-border bg-background/80 backdrop-blur transition-colors hover:border-primary disabled:opacity-60",
        size === "sm" ? "h-8 w-8" : "h-10 w-10",
        className
      )}
    >
      <Heart
        className={cn(size === "sm" ? "h-4 w-4" : "h-[18px] w-[18px]", "transition-colors")}
        fill={favorited ? "var(--primary)" : "none"}
        stroke={favorited ? "var(--primary)" : "currentColor"}
      />
    </button>
  );
}
