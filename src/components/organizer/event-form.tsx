"use client";

import { useActionState, useState } from "react";
import { Loader2 } from "lucide-react";
import type { Event, Category } from "@/types";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { EventFormState } from "@/lib/actions/event-actions";

const typeOptions = ["conference", "workshop", "hackathon", "webinar", "meetup"];
const formatOptions = ["in-person", "virtual", "hybrid"];

function toDateInputValue(iso?: string) {
  if (!iso) return "";
  return new Date(iso).toISOString().slice(0, 10);
}

export function EventForm({
  action,
  event,
  submitLabel,
  categories = [],
}: {
  action: (state: EventFormState, formData: FormData) => Promise<EventFormState>;
  event?: Event;
  submitLabel: string;
  categories?: Category[];
}) {
  const [state, formAction, isPending] = useActionState(action, {});
  const [format, setFormat] = useState(event?.format ?? "in-person");

  return (
    <form action={formAction} className="max-w-2xl space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="title">Event title</Label>
          <Input id="title" name="title" required defaultValue={event?.title} placeholder="Infra Summit 2026" />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="tagline">Tagline</Label>
          <Input id="tagline" name="tagline" defaultValue={event?.tagline} placeholder="One line that sells the event" />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="description">Description</Label>
          <Textarea id="description" name="description" rows={5} defaultValue={event?.description} placeholder="What attendees can expect" />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="coverImage">Cover image URL</Label>
          <Input id="coverImage" name="coverImage" defaultValue={event?.coverImage} placeholder="https://..." />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="space-y-1.5">
          <Label htmlFor="type">Event type</Label>
          <Select name="type" defaultValue={event?.type ?? "meetup"}>
            <SelectTrigger id="type" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {typeOptions.map((t) => (
                <SelectItem key={t} value={t} className="capitalize">
                  {t}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="format">Format</Label>
          <Select
            name="format"
            defaultValue={format}
            onValueChange={(v) => v && setFormat(v as "in-person" | "virtual" | "hybrid")}
          >
            <SelectTrigger id="format" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {formatOptions.map((f) => (
                <SelectItem key={f} value={f} className="capitalize">
                  {f}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="status">Status</Label>
          <Select name="status" defaultValue={event?.status ?? "draft"}>
            <SelectTrigger id="status" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="draft">Draft</SelectItem>
              <SelectItem value="published">Published</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label>Categories</Label>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {categories.map((c) => (
            <div key={c.id} className="flex items-center gap-2">
              <Checkbox id={`cat-${c.id}`} name="categoryIds" value={c.id} defaultChecked={event?.categoryIds.includes(c.id)} />
              <Label htmlFor={`cat-${c.id}`} className="cursor-pointer text-sm font-normal">
                {c.name}
              </Label>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="space-y-1.5">
          <Label htmlFor="startDate">Start date</Label>
          <Input id="startDate" name="startDate" type="date" required defaultValue={toDateInputValue(event?.startDate)} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="endDate">End date</Label>
          <Input id="endDate" name="endDate" type="date" defaultValue={toDateInputValue(event?.endDate)} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="timezone">Timezone</Label>
          <Input id="timezone" name="timezone" defaultValue={event?.timezone ?? "America/New_York"} />
        </div>
      </div>

      {format !== "virtual" && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="venueName">Venue name</Label>
            <Input id="venueName" name="venueName" defaultValue={event?.venueName} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="venueAddress">Venue address</Label>
            <Input id="venueAddress" name="venueAddress" defaultValue={event?.venueAddress} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="city">City</Label>
            <Input id="city" name="city" defaultValue={event?.city} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="country">Country</Label>
            <Input id="country" name="country" defaultValue={event?.country} />
          </div>
        </div>
      )}

      {format !== "in-person" && (
        <div className="space-y-1.5">
          <Label htmlFor="virtualUrl">Virtual URL</Label>
          <Input id="virtualUrl" name="virtualUrl" defaultValue={event?.virtualUrl} placeholder="https://stream.devevents.dev/..." />
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="space-y-1.5">
          <Label htmlFor="price">Price (USD, 0 = free)</Label>
          <Input id="price" name="price" type="number" min={0} step={1} defaultValue={event?.price ?? 0} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="capacity">Capacity</Label>
          <Input id="capacity" name="capacity" type="number" min={1} step={1} defaultValue={event?.capacity ?? 100} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="tags">Tags (comma-separated)</Label>
          <Input id="tags" name="tags" defaultValue={event?.tags.join(", ")} placeholder="react, frontend" />
        </div>
      </div>

      {state.error && (
        <p className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {state.error}
        </p>
      )}

      <Button type="submit" disabled={isPending}>
        {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
        {submitLabel}
      </Button>
    </form>
  );
}
