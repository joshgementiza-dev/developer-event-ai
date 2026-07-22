"use client";

import { useTransition } from "react";
import { Bell, Calendar, Ticket, ShieldCheck, Settings, Check } from "lucide-react";
import type { NotificationItem } from "@/types";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { markAllNotificationsRead, markNotificationRead } from "@/lib/actions/notification-actions";

const typeIcon: Record<NotificationItem["type"], typeof Bell> = {
  event: Calendar,
  ticket: Ticket,
  organizer: ShieldCheck,
  system: Settings,
};

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return `${Math.floor(days / 30)}mo ago`;
}

export function NotificationList({ notifications }: { notifications: NotificationItem[] }) {
  const [isPending, startTransition] = useTransition();
  const hasUnread = notifications.some((n) => !n.read);

  return (
    <div>
      {hasUnread && (
        <div className="mb-4 flex justify-end">
          <Button
            variant="ghost"
            size="sm"
            disabled={isPending}
            onClick={() => startTransition(async () => { await markAllNotificationsRead(); })}
          >
            <Check className="h-3.5 w-3.5" /> Mark all as read
          </Button>
        </div>
      )}
      <div className="space-y-2">
        {notifications.map((n) => {
          const Icon = typeIcon[n.type];
          return (
            <button
              key={n.id}
              type="button"
              onClick={() => !n.read && startTransition(async () => { await markNotificationRead(n.id); })}
              className={cn(
                "flex w-full items-start gap-3 rounded-lg border p-4 text-left transition-colors",
                n.read ? "border-border bg-card" : "border-primary/30 bg-primary/5"
              )}
            >
              <span
                className={cn(
                  "flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
                  n.read ? "bg-secondary text-muted-foreground" : "bg-primary text-primary-foreground"
                )}
              >
                <Icon className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className={cn("text-sm", !n.read && "font-medium")}>{n.title}</p>
                  <span className="shrink-0 font-mono-code text-[11px] text-muted-foreground">{timeAgo(n.createdAt)}</span>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{n.message}</p>
              </div>
              {!n.read && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}
