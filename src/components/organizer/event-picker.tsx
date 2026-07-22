"use client";

import { useRouter, usePathname } from "next/navigation";
import type { Event } from "@/types";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function EventPicker({ events, activeEventId }: { events: Event[]; activeEventId?: string }) {
  const router = useRouter();
  const pathname = usePathname();

  if (events.length === 0) return null;

  return (
    <Select value={activeEventId} onValueChange={(v) => v && router.push(`${pathname}?eventId=${v}`)}>
      <SelectTrigger className="w-full">
        <SelectValue placeholder="Select an event" />
      </SelectTrigger>
      <SelectContent>
        {events.map((e) => (
          <SelectItem key={e.id} value={e.id}>
            {e.title}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
