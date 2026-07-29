import { Types } from "mongoose";
import { connectToDatabase } from "./connect";
import type {
  User, Event, Category, Speaker, Organizer,
  Ticket, BlogPost, NotificationItem,
} from "@/types";

import UserModel from "./models/User";
import EventModel from "./models/Event";
import CategoryModel from "./models/Category";
import SpeakerModel from "./models/Speaker";
import OrganizerModel from "./models/Organizer";
import TicketModel from "./models/Ticket";
import FavoriteModel from "./models/Favorite";
import BlogPostModel from "./models/BlogPost";
import NotificationModel from "./models/Notification";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

export function slugify(str: string) {
  return str.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

function toOid(id: string): Types.ObjectId | null {
  try { return new Types.ObjectId(id); } catch { return null; }
}

function isoDate(v: unknown): string {
  if (v instanceof Date) return v.toISOString();
  if (typeof v === "string") return v;
  return new Date().toISOString();
}

// ---------------------------------------------------------------------------
// Converters — Mongoose lean doc → app type
// ---------------------------------------------------------------------------

function docToUser(doc: any): User {
  return {
    id: doc._id.toString(),
    name: doc.name,
    email: doc.email,
    image: doc.image ?? undefined,
    role: doc.role,
    organizerStatus: doc.organizerStatus,
    bio: doc.bio ?? undefined,
    location: doc.location ?? undefined,
    github: doc.github ?? undefined,
    twitter: doc.twitter ?? undefined,
    website: doc.website ?? undefined,
    createdAt: isoDate(doc.createdAt),
  };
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
    startDate: isoDate(doc.startDate),
    endDate: isoDate(doc.endDate),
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
    createdAt: isoDate(doc.createdAt),
  };
}

function docToCategory(doc: any, eventCount = 0): Category {
  return {
    id: doc._id.toString(),
    slug: doc.slug,
    name: doc.name,
    description: doc.description,
    icon: doc.icon,
    eventCount,
  };
}

function docToSpeaker(doc: any, eventIds: string[] = []): Speaker {
  return {
    id: doc._id.toString(),
    slug: doc.slug,
    name: doc.name,
    title: doc.title,
    company: doc.company,
    bio: doc.bio,
    image: doc.image,
    github: doc.github ?? undefined,
    twitter: doc.twitter ?? undefined,
    website: doc.website ?? undefined,
    eventIds,
  };
}

function docToOrganizer(doc: any, eventIds: string[] = []): Organizer {
  return {
    id: doc._id.toString(),
    slug: doc.slug,
    name: doc.name,
    description: doc.description,
    logo: doc.logo,
    website: doc.website ?? undefined,
    location: doc.location ?? undefined,
    memberSince: isoDate(doc.createdAt),
    eventIds,
    verified: doc.verified ?? false,
    ownerId: doc.ownerId?.toString() ?? undefined,
  };
}

function docToTicket(doc: any): Ticket {
  return {
    id: doc._id.toString(),
    code: doc.code,
    eventId: doc.eventId?.toString() ?? "",
    userId: doc.userId?.toString() ?? "",
    status: doc.status,
    tier: doc.tier,
    purchasedAt: isoDate(doc.createdAt),
  };
}

function docToBlogPost(doc: any): BlogPost {
  return {
    id: doc._id.toString(),
    slug: doc.slug,
    title: doc.title,
    excerpt: doc.excerpt,
    content: doc.content,
    coverImage: doc.coverImage,
    authorName: doc.authorName ?? "DevEvents Team",
    authorImage: doc.authorImage ?? "https://api.dicebear.com/9.x/shapes/svg?seed=author",
    publishedAt: isoDate(doc.publishedAt),
    tags: doc.tags ?? [],
    readTimeMinutes: doc.readTimeMinutes ?? 5,
  };
}

function docToNotification(doc: any): NotificationItem {
  return {
    id: doc._id.toString(),
    userId: doc.userId?.toString() ?? "",
    title: doc.title,
    message: doc.message,
    read: doc.read ?? false,
    createdAt: isoDate(doc.createdAt),
    type: doc.type ?? "system",
  };
}

// ---------------------------------------------------------------------------
// Users
// ---------------------------------------------------------------------------

export async function getAllUsers(): Promise<User[]> {
  await connectToDatabase();
  const docs = await UserModel.find().sort({ createdAt: 1 }).lean();
  return docs.map(docToUser);
}

export async function getUserById(id: string): Promise<User | null> {
  await connectToDatabase();
  const oid = toOid(id);
  if (!oid) return null;
  const doc = await UserModel.findById(oid).lean();
  return doc ? docToUser(doc) : null;
}

export async function getUserByEmail(email: string): Promise<User | null> {
  await connectToDatabase();
  const doc = await UserModel.findOne({ email: email.toLowerCase() }).lean();
  return doc ? docToUser(doc) : null;
}

export async function getUserPasswordHash(email: string): Promise<string | null> {
  await connectToDatabase();
  const doc = await UserModel.findOne({ email: email.toLowerCase() }).select("passwordHash").lean();
  return (doc as any)?.passwordHash ?? null;
}

export async function createUser(data: {
  name: string; email: string; passwordHash?: string | null; image?: string;
}): Promise<User> {
  await connectToDatabase();
  const doc = await UserModel.create({
    name: data.name,
    email: data.email.toLowerCase(),
    passwordHash: data.passwordHash,
    image: data.image,
    role: "developer",
    organizerStatus: "none",
  });
  return docToUser(doc.toObject());
}

export async function updateUser(id: string, data: Partial<Omit<User, "id" | "email" | "createdAt">>): Promise<User | null> {
  await connectToDatabase();
  const oid = toOid(id);
  if (!oid) return null;
  const doc = await UserModel.findByIdAndUpdate(oid, { $set: data }, { new: true }).lean();
  return doc ? docToUser(doc) : null;
}

// ---------------------------------------------------------------------------
// Categories
// ---------------------------------------------------------------------------

export async function getAllCategories(): Promise<Category[]> {
  await connectToDatabase();
  const cats = await CategoryModel.find().sort({ name: 1 }).lean();
  const withCounts = await Promise.all(
    cats.map(async (cat) => {
      const eventCount = await EventModel.countDocuments({
        categoryIds: cat._id,
        status: "published",
      });
      return docToCategory(cat, eventCount);
    })
  );
  return withCounts;
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  await connectToDatabase();
  const cat = await CategoryModel.findOne({ slug }).lean();
  if (!cat) return null;
  const eventCount = await EventModel.countDocuments({ categoryIds: cat._id, status: "published" });
  return docToCategory(cat, eventCount);
}

// ---------------------------------------------------------------------------
// Speakers
// ---------------------------------------------------------------------------

export async function getAllSpeakers(): Promise<Speaker[]> {
  await connectToDatabase();
  const docs = await SpeakerModel.find().sort({ name: 1 }).lean();
  return Promise.all(
    docs.map(async (sp) => {
      const eventIds = await EventModel.distinct("_id", { speakerIds: sp._id });
      return docToSpeaker(sp, eventIds.map((id) => id.toString()));
    })
  );
}

export async function getSpeakerBySlug(slug: string): Promise<Speaker | null> {
  await connectToDatabase();
  const doc = await SpeakerModel.findOne({ slug }).lean();
  if (!doc) return null;
  const eventIds = await EventModel.distinct("_id", { speakerIds: doc._id });
  return docToSpeaker(doc, eventIds.map((id) => id.toString()));
}

// ---------------------------------------------------------------------------
// Organizers
// ---------------------------------------------------------------------------

export async function getAllOrganizers(): Promise<Organizer[]> {
  await connectToDatabase();
  const docs = await OrganizerModel.find().sort({ createdAt: 1 }).lean();
  return Promise.all(
    docs.map(async (org) => {
      const eventIds = await EventModel.distinct("_id", { organizerId: org._id });
      return docToOrganizer(org, eventIds.map((id) => id.toString()));
    })
  );
}

export async function getOrganizerBySlug(slug: string): Promise<Organizer | null> {
  await connectToDatabase();
  const doc = await OrganizerModel.findOne({ slug }).lean();
  if (!doc) return null;
  const eventIds = await EventModel.distinct("_id", { organizerId: doc._id });
  return docToOrganizer(doc, eventIds.map((id) => id.toString()));
}

export async function getOrganizerById(id: string): Promise<Organizer | null> {
  await connectToDatabase();
  const oid = toOid(id);
  if (!oid) return null;
  const doc = await OrganizerModel.findById(oid).lean();
  if (!doc) return null;
  const eventIds = await EventModel.distinct("_id", { organizerId: doc._id });
  return docToOrganizer(doc, eventIds.map((id2) => id2.toString()));
}

export async function getOrganizerByOwnerId(userId: string): Promise<Organizer | null> {
  await connectToDatabase();
  const oid = toOid(userId);
  if (!oid) return null;
  const doc = await OrganizerModel.findOne({ ownerId: oid }).lean();
  if (!doc) return null;
  const eventIds = await EventModel.distinct("_id", { organizerId: doc._id });
  return docToOrganizer(doc, eventIds.map((id) => id.toString()));
}

export async function getOrCreateOrganizerProfile(userId: string, name: string): Promise<Organizer> {
  await connectToDatabase();
  const oid = toOid(userId);
  if (!oid) throw new Error("Invalid userId");

  let doc = await OrganizerModel.findOne({ ownerId: oid }).lean();
  if (doc) {
    const eventIds = await EventModel.distinct("_id", { organizerId: doc._id });
    return docToOrganizer(doc, eventIds.map((id) => id.toString()));
  }

  let slug = slugify(name);
  let exists = await OrganizerModel.exists({ slug });
  let suffix = 2;
  while (exists) { slug = `${slugify(name)}-${suffix++}`; exists = await OrganizerModel.exists({ slug }); }

  const created = await OrganizerModel.create({
    slug,
    name,
    description: `${name}'s events on DevEvents.`,
    logo: `https://api.dicebear.com/9.x/shapes/svg?seed=${encodeURIComponent(slug)}&backgroundColor=0a0b0d`,
    ownerId: oid,
    verified: false,
  });
  return docToOrganizer(created.toObject(), []);
}

// ---------------------------------------------------------------------------
// Events
// ---------------------------------------------------------------------------

export async function getEventBySlug(slug: string): Promise<Event | null> {
  await connectToDatabase();
  const doc = await EventModel.findOne({ slug }).lean();
  return doc ? docToEvent(doc) : null;
}

export async function getEventById(id: string): Promise<Event | null> {
  await connectToDatabase();
  const oid = toOid(id);
  if (!oid) return null;
  const doc = await EventModel.findById(oid).lean();
  return doc ? docToEvent(doc) : null;
}

export async function getEventsByOrganizerId(organizerId: string): Promise<Event[]> {
  await connectToDatabase();
  const oid = toOid(organizerId);
  if (!oid) return [];
  const docs = await EventModel.find({ organizerId: oid }).sort({ startDate: 1 }).lean();
  return docs.map(docToEvent);
}

export async function getAllEvents(): Promise<Event[]> {
  await connectToDatabase();
  const docs = await EventModel.find().sort({ startDate: 1 }).lean();
  return docs.map(docToEvent);
}

export async function createEvent(data: Omit<Event, "id" | "createdAt">): Promise<Event> {
  await connectToDatabase();
  const doc = await EventModel.create({
    ...data,
    organizerId: toOid(data.organizerId),
    categoryIds: data.categoryIds.map((id) => toOid(id)).filter(Boolean),
    speakerIds: data.speakerIds.map((id) => toOid(id)).filter(Boolean),
  });
  return docToEvent(doc.toObject());
}

export async function updateEvent(id: string, data: Partial<Event>): Promise<Event | null> {
  await connectToDatabase();
  const oid = toOid(id);
  if (!oid) return null;
  const update: any = { ...data };
  if (data.categoryIds) update.categoryIds = data.categoryIds.map((id) => toOid(id)).filter(Boolean);
  if (data.speakerIds) update.speakerIds = data.speakerIds.map((id) => toOid(id)).filter(Boolean);
  const doc = await EventModel.findByIdAndUpdate(oid, { $set: update }, { new: true }).lean();
  return doc ? docToEvent(doc) : null;
}

export async function deleteEvent(id: string): Promise<boolean> {
  await connectToDatabase();
  const oid = toOid(id);
  if (!oid) return false;
  const result = await EventModel.deleteOne({ _id: oid });
  return result.deletedCount > 0;
}

// ---------------------------------------------------------------------------
// Tickets
// ---------------------------------------------------------------------------

export async function getTicketsByUserId(userId: string): Promise<Ticket[]> {
  await connectToDatabase();
  const oid = toOid(userId);
  if (!oid) return [];
  const docs = await TicketModel.find({ userId: oid }).sort({ createdAt: -1 }).lean();
  return docs.map(docToTicket);
}

export async function getActiveTicket(userId: string, eventId: string): Promise<Ticket | null> {
  await connectToDatabase();
  const uOid = toOid(userId);
  const eOid = toOid(eventId);
  if (!uOid || !eOid) return null;
  const doc = await TicketModel.findOne({
    userId: uOid,
    eventId: eOid,
    status: { $ne: "cancelled" },
  }).lean();
  return doc ? docToTicket(doc) : null;
}

export async function getTicketsByEventId(eventId: string): Promise<Ticket[]> {
  await connectToDatabase();
  const oid = toOid(eventId);
  if (!oid) return [];
  const docs = await TicketModel.find({ eventId: oid }).lean();
  return docs.map(docToTicket);
}

export async function createTicket(data: {
  code: string; eventId: string; userId: string; tier: string;
}): Promise<Ticket> {
  await connectToDatabase();
  const doc = await TicketModel.create({
    code: data.code,
    eventId: toOid(data.eventId),
    userId: toOid(data.userId),
    status: "confirmed",
    tier: data.tier,
  });
  return docToTicket(doc.toObject());
}

export async function cancelTicket(ticketId: string, userId: string): Promise<boolean> {
  await connectToDatabase();
  const tOid = toOid(ticketId);
  const uOid = toOid(userId);
  if (!tOid || !uOid) return false;
  const result = await TicketModel.updateOne(
    { _id: tOid, userId: uOid },
    { $set: { status: "cancelled" } }
  );
  return result.modifiedCount > 0;
}

export async function getTicketById(id: string): Promise<Ticket | null> {
  await connectToDatabase();
  const oid = toOid(id);
  if (!oid) return null;
  const doc = await TicketModel.findById(oid).lean();
  return doc ? docToTicket(doc as any) : null;
}

export async function checkInTicketDb(ticketId: string): Promise<boolean> {
  await connectToDatabase();
  const oid = toOid(ticketId);
  if (!oid) return false;
  const result = await TicketModel.updateOne(
    { _id: oid, status: "confirmed" },
    { $set: { status: "checked-in" } }
  );
  return result.modifiedCount > 0;
}

export async function joinWaitlistDb(userId: string, eventId: string): Promise<boolean> {
  await connectToDatabase();
  const uOid = toOid(userId);
  const eOid = toOid(eventId);
  if (!uOid || !eOid) return false;
  const result = await EventModel.updateOne(
    { _id: eOid, waitlistUserIds: { $ne: uOid } },
    { $push: { waitlistUserIds: uOid } }
  );
  return result.modifiedCount > 0;
}

export async function leaveWaitlistDb(userId: string, eventId: string): Promise<boolean> {
  await connectToDatabase();
  const uOid = toOid(userId);
  const eOid = toOid(eventId);
  if (!uOid || !eOid) return false;
  const result = await EventModel.updateOne(
    { _id: eOid },
    { $pull: { waitlistUserIds: uOid } }
  );
  return result.modifiedCount > 0;
}

export async function isOnWaitlistDb(userId: string, eventId: string): Promise<boolean> {
  await connectToDatabase();
  const uOid = toOid(userId);
  const eOid = toOid(eventId);
  if (!uOid || !eOid) return false;
  return !!(await EventModel.exists({ _id: eOid, waitlistUserIds: uOid }));
}

// ---------------------------------------------------------------------------
// Favorites
// ---------------------------------------------------------------------------

export async function getFavoriteEventIds(userId: string): Promise<string[]> {
  await connectToDatabase();
  const oid = toOid(userId);
  if (!oid) return [];
  const docs = await FavoriteModel.find({ userId: oid }).lean();
  return docs.map((d: any) => d.eventId.toString());
}

export async function isFavorited(userId: string, eventId: string): Promise<boolean> {
  await connectToDatabase();
  const uOid = toOid(userId);
  const eOid = toOid(eventId);
  if (!uOid || !eOid) return false;
  return !!(await FavoriteModel.exists({ userId: uOid, eventId: eOid }));
}

export async function toggleFavoriteDb(userId: string, eventId: string): Promise<boolean> {
  await connectToDatabase();
  const uOid = toOid(userId);
  const eOid = toOid(eventId);
  if (!uOid || !eOid) throw new Error("Invalid ids");
  const existing = await FavoriteModel.findOne({ userId: uOid, eventId: eOid });
  if (existing) {
    await existing.deleteOne();
    return false;
  }
  await FavoriteModel.create({ userId: uOid, eventId: eOid });
  return true;
}

// ---------------------------------------------------------------------------
// Notifications
// ---------------------------------------------------------------------------

export async function getNotificationsByUserId(userId: string): Promise<NotificationItem[]> {
  await connectToDatabase();
  const oid = toOid(userId);
  if (!oid) return [];
  const docs = await NotificationModel.find({ userId: oid }).sort({ createdAt: -1 }).lean();
  return docs.map(docToNotification);
}

export async function getUnreadCount(userId: string): Promise<number> {
  await connectToDatabase();
  const oid = toOid(userId);
  if (!oid) return 0;
  return NotificationModel.countDocuments({ userId: oid, read: false });
}

export async function createNotification(data: {
  userId: string; title: string; message: string; type: NotificationItem["type"];
}): Promise<void> {
  await connectToDatabase();
  const oid = toOid(data.userId);
  if (!oid) return;
  await NotificationModel.create({ ...data, userId: oid });
}

export async function markNotificationReadDb(id: string, userId: string): Promise<void> {
  await connectToDatabase();
  const nOid = toOid(id);
  const uOid = toOid(userId);
  if (!nOid || !uOid) return;
  await NotificationModel.updateOne({ _id: nOid, userId: uOid }, { $set: { read: true } });
}

export async function markAllNotificationsReadDb(userId: string): Promise<void> {
  await connectToDatabase();
  const oid = toOid(userId);
  if (!oid) return;
  await NotificationModel.updateMany({ userId: oid, read: false }, { $set: { read: true } });
}

// ---------------------------------------------------------------------------
// Categories (mutations)
// ---------------------------------------------------------------------------

export async function createCategory(data: {
  slug: string; name: string; description: string; icon: string;
}): Promise<Category> {
  await connectToDatabase();
  const doc = await CategoryModel.create(data);
  return docToCategory(doc.toObject(), 0);
}

export async function deleteCategory(id: string): Promise<boolean> {
  await connectToDatabase();
  const oid = toOid(id);
  if (!oid) return false;
  const result = await CategoryModel.deleteOne({ _id: oid });
  return result.deletedCount > 0;
}

// ---------------------------------------------------------------------------
// Blog posts
// ---------------------------------------------------------------------------

export async function getAllBlogPosts(): Promise<BlogPost[]> {
  await connectToDatabase();
  const docs = await BlogPostModel.find().sort({ publishedAt: -1 }).lean();
  return docs.map(docToBlogPost);
}

export async function getBlogPostBySlug(slug: string): Promise<BlogPost | null> {
  await connectToDatabase();
  const doc = await BlogPostModel.findOne({ slug }).lean();
  return doc ? docToBlogPost(doc) : null;
}

export async function getBlogPostById(id: string): Promise<BlogPost | null> {
  await connectToDatabase();
  const oid = toOid(id);
  if (!oid) return null;
  const doc = await BlogPostModel.findById(oid).lean();
  return doc ? docToBlogPost(doc) : null;
}

export async function createBlogPost(data: {
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  coverImage: string;
  authorId?: string;
  authorName?: string;
  authorImage?: string;
  tags: string[];
  readTimeMinutes: number;
  publishedAt: string;
}): Promise<BlogPost> {
  await connectToDatabase();
  const doc = await BlogPostModel.create({
    slug: data.slug,
    title: data.title,
    excerpt: data.excerpt,
    content: data.content,
    coverImage: data.coverImage,
    authorId: data.authorId ? toOid(data.authorId) : undefined,
    authorName: data.authorName,
    authorImage: data.authorImage,
    tags: data.tags,
    readTimeMinutes: data.readTimeMinutes,
    publishedAt: new Date(data.publishedAt),
  });
  return docToBlogPost(doc.toObject());
}

export async function updateBlogPost(
  id: string,
  data: Partial<{
    title: string;
    excerpt: string;
    content: string;
    coverImage: string;
    tags: string[];
    readTimeMinutes: number;
    publishedAt: string;
  }>
): Promise<BlogPost | null> {
  await connectToDatabase();
  const oid = toOid(id);
  if (!oid) return null;
  const update: any = { ...data };
  if (data.publishedAt) update.publishedAt = new Date(data.publishedAt);
  const doc = await BlogPostModel.findByIdAndUpdate(oid, { $set: update }, { new: true }).lean();
  return doc ? docToBlogPost(doc) : null;
}

export async function deleteBlogPost(id: string): Promise<boolean> {
  await connectToDatabase();
  const oid = toOid(id);
  if (!oid) return false;
  const result = await BlogPostModel.deleteOne({ _id: oid });
  return result.deletedCount > 0;
}
