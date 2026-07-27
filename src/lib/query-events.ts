import { Types } from "mongoose";
import { connectToDatabase } from "@/lib/db/connect";
import EventModel from "@/lib/db/models/Event";
import type { Event, EventFormat, EventType } from "@/types";
import type { EventSort } from "@/lib/event-query-params";
export type { EventSort } from "@/lib/event-query-params";
export { parseListParam } from "@/lib/event-query-params";

export interface EventQueryParams {
  q?: string;
  category?: string[];
  type?: string[];
  format?: string[];
  price?: "all" | "free" | "paid";
  featured?: boolean;
  organizerId?: string;
  sort?: EventSort;
  page?: number;
  perPage?: number;
}

function docToEvent(doc: any): Event {
  return {
    id: doc._id.toString(),
    slug: doc.slug,
    title: doc.title,
    tagline: doc.tagline,
    description: doc.description,
    coverImage: doc.coverImage,
    categoryIds: (doc.categoryIds ?? []).map((id: any) => id.toString()),
    type: doc.type,
    format: doc.format,
    status: doc.status,
    startDate: doc.startDate instanceof Date ? doc.startDate.toISOString() : doc.startDate,
    endDate: doc.endDate instanceof Date ? doc.endDate.toISOString() : doc.endDate,
    timezone: doc.timezone,
    venueName: doc.venueName ?? undefined,
    venueAddress: doc.venueAddress ?? undefined,
    city: doc.city ?? undefined,
    country: doc.country ?? undefined,
    virtualUrl: doc.virtualUrl ?? undefined,
    price: doc.price ?? 0,
    currency: doc.currency ?? "USD",
    capacity: doc.capacity,
    registeredCount: doc.registeredCount ?? 0,
    organizerId: doc.organizerId?.toString() ?? "",
    speakerIds: (doc.speakerIds ?? []).map((id: any) => id.toString()),
    schedule: (doc.schedule ?? []).map((item: any) => ({
      id: item._id?.toString() ?? "",
      time: item.time,
      title: item.title,
      description: item.description ?? undefined,
      speakerIds: (item.speakerIds ?? []).map((id: any) => id.toString()),
    })),
    tags: doc.tags ?? [],
    featured: doc.featured ?? false,
    waitlistUserIds: (doc.waitlistUserIds ?? []).map((id: any) => id.toString()),
    createdAt: doc.createdAt instanceof Date ? doc.createdAt.toISOString() : (doc.createdAt ?? new Date().toISOString()),
  };
}

function toOid(id: string): Types.ObjectId | null {
  try { return new Types.ObjectId(id); } catch { return null; }
}

export async function queryEvents(params: EventQueryParams) {
  await connectToDatabase();

  const {
    q,
    category = [],
    type = [],
    format = [],
    price = "all",
    featured,
    organizerId,
    sort = "date-asc",
    page = 1,
    perPage = 9,
  } = params;

  // Build filter
  const filter: any = { status: "published" };

  if (q) {
    const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    filter.$or = [
      { title: regex },
      { tagline: regex },
      { city: regex },
      { tags: regex },
    ];
  }

  if (category.length) {
    const catOids = category.map(toOid).filter(Boolean);
    if (catOids.length) filter.categoryIds = { $in: catOids };
  }

  if (type.length) filter.type = { $in: type as EventType[] };
  if (format.length) filter.format = { $in: format as EventFormat[] };

  if (price === "free") filter.price = 0;
  else if (price === "paid") filter.price = { $gt: 0 };

  if (featured) filter.featured = true;

  if (organizerId) {
    const oid = toOid(organizerId);
    if (oid) filter.organizerId = oid;
  }

  // Sort
  const sortMap: Record<EventSort, any> = {
    "date-asc": { startDate: 1 },
    "price-asc": { price: 1 },
    "price-desc": { price: -1 },
    "popularity": { registeredCount: -1 },
  };
  const sortObj = sortMap[sort] ?? { startDate: 1 };

  const total = await EventModel.countDocuments(filter);
  const totalPages = Math.max(1, Math.ceil(total / perPage));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const skip = (safePage - 1) * perPage;

  const docs = await EventModel.find(filter).sort(sortObj).skip(skip).limit(perPage).lean();
  const items = docs.map(docToEvent);

  return { items, total, totalPages, page: safePage };
}
