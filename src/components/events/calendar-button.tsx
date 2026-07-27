"use client";

import { CalendarPlus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

interface CalendarButtonProps {
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  location?: string;
  url?: string;
  size?: "sm" | "default";
}

function toIcsDate(iso: string): [number, number, number, number, number] {
  const d = new Date(iso);
  return [d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate(), d.getUTCHours(), d.getUTCMinutes()];
}

export function CalendarButton({ title, description, startDate, endDate, location, url, size = "default" }: CalendarButtonProps) {
  async function handleDownload() {
    try {
      const { createEvent } = await import("ics");
      const { error, value } = createEvent({
        title,
        description,
        start: toIcsDate(startDate),
        end: toIcsDate(endDate),
        location,
        url,
        status: "CONFIRMED",
        busyStatus: "BUSY",
      });
      if (error || !value) throw new Error("Failed to generate calendar file");

      const blob = new Blob([value], { type: "text/calendar;charset=utf-8" });
      const href = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = href;
      a.download = `${title.replace(/\s+/g, "-").toLowerCase()}.ics`;
      a.click();
      URL.revokeObjectURL(href);
    } catch {
      toast.error("Couldn't generate calendar file.");
    }
  }

  return (
    <Button variant="outline" size={size} className="gap-2" onClick={handleDownload}>
      <CalendarPlus className="h-4 w-4" />
      Add to calendar
    </Button>
  );
}
