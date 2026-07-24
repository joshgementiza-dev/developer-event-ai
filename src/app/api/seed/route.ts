import { NextResponse } from "next/server";
import { Types } from "mongoose";
import bcrypt from "bcryptjs";
import { connectToDatabase } from "@/lib/db/connect";
import {
  users, categories, speakers, organizers, events,
  tickets, notifications, favoriteEventIds, blogPosts,
} from "@/lib/mock-data";

import UserModel from "@/lib/db/models/User";
import CategoryModel from "@/lib/db/models/Category";
import SpeakerModel from "@/lib/db/models/Speaker";
import OrganizerModel from "@/lib/db/models/Organizer";
import EventModel from "@/lib/db/models/Event";
import TicketModel from "@/lib/db/models/Ticket";
import FavoriteModel from "@/lib/db/models/Favorite";
import NotificationModel from "@/lib/db/models/Notification";
import BlogPostModel from "@/lib/db/models/BlogPost";

export async function GET() {
  await connectToDatabase();

  const alreadySeeded = await UserModel.countDocuments();
  if (alreadySeeded > 0) {
    return NextResponse.json({ ok: false, message: "Already seeded. DELETE /api/seed to reseed." });
  }

  const demoHash = await bcrypt.hash("devevents123", 10);

  // ID maps: old string ID → new ObjectId
  const userMap = new Map<string, Types.ObjectId>();
  const categoryMap = new Map<string, Types.ObjectId>();
  const speakerMap = new Map<string, Types.ObjectId>();
  const organizerMap = new Map<string, Types.ObjectId>();
  const eventMap = new Map<string, Types.ObjectId>();

  // --- Users ---
  for (const u of users) {
    const doc = await UserModel.create({
      name: u.name,
      email: u.email,
      passwordHash: demoHash,
      image: u.image,
      role: u.role,
      organizerStatus: u.organizerStatus,
      bio: u.bio,
      location: u.location,
      github: u.github,
      twitter: u.twitter,
      website: u.website,
    });
    userMap.set(u.id, doc._id as Types.ObjectId);
  }

  // --- Categories ---
  for (const c of categories) {
    const doc = await CategoryModel.create({
      slug: c.slug, name: c.name, description: c.description, icon: c.icon,
    });
    categoryMap.set(c.id, doc._id as Types.ObjectId);
  }

  // --- Speakers ---
  for (const sp of speakers) {
    const doc = await SpeakerModel.create({
      slug: sp.slug, name: sp.name, title: sp.title, company: sp.company,
      bio: sp.bio, image: sp.image, github: sp.github, twitter: sp.twitter, website: sp.website,
    });
    speakerMap.set(sp.id, doc._id as Types.ObjectId);
  }

  // --- Organizers ---
  for (const org of organizers) {
    const doc = await OrganizerModel.create({
      slug: org.slug, name: org.name, description: org.description, logo: org.logo,
      website: org.website, location: org.location, verified: org.verified,
      ownerId: org.ownerId ? userMap.get(org.ownerId) : undefined,
    });
    organizerMap.set(org.id, doc._id as Types.ObjectId);
  }

  // --- Events ---
  for (const ev of events) {
    const doc = await EventModel.create({
      slug: ev.slug, title: ev.title, tagline: ev.tagline, description: ev.description,
      coverImage: ev.coverImage,
      categoryIds: ev.categoryIds.map((id) => categoryMap.get(id)).filter(Boolean),
      type: ev.type, format: ev.format, status: ev.status,
      startDate: new Date(ev.startDate), endDate: new Date(ev.endDate), timezone: ev.timezone,
      venueName: ev.venueName, venueAddress: ev.venueAddress, city: ev.city, country: ev.country,
      virtualUrl: ev.virtualUrl, price: ev.price, currency: ev.currency,
      capacity: ev.capacity, registeredCount: ev.registeredCount,
      organizerId: organizerMap.get(ev.organizerId),
      speakerIds: ev.speakerIds.map((id) => speakerMap.get(id)).filter(Boolean),
      schedule: ev.schedule.map((item) => ({
        time: item.time, title: item.title, description: item.description,
        speakerIds: (item.speakerIds ?? []).map((id) => speakerMap.get(id)).filter(Boolean),
      })),
      tags: ev.tags, featured: ev.featured,
    });
    eventMap.set(ev.id, doc._id as Types.ObjectId);
  }

  // --- Tickets ---
  for (const t of tickets) {
    const eOid = eventMap.get(t.eventId);
    const uOid = userMap.get(t.userId);
    if (!eOid || !uOid) continue;
    await TicketModel.create({
      code: t.code, eventId: eOid, userId: uOid, status: t.status, tier: t.tier,
    });
  }

  // --- Favorites ---
  for (const [userId, eventIds] of Object.entries(favoriteEventIds)) {
    const uOid = userMap.get(userId);
    if (!uOid) continue;
    for (const eventId of eventIds) {
      const eOid = eventMap.get(eventId);
      if (eOid) await FavoriteModel.create({ userId: uOid, eventId: eOid }).catch(() => {});
    }
  }

  // --- Notifications ---
  for (const n of notifications) {
    const uOid = userMap.get(n.userId);
    if (!uOid) continue;
    await NotificationModel.create({
      userId: uOid, title: n.title, message: n.message, read: n.read, type: n.type,
    });
  }

  // --- Blog posts ---
  for (const bp of blogPosts) {
    await BlogPostModel.create({
      slug: bp.slug, title: bp.title, excerpt: bp.excerpt, content: bp.content,
      coverImage: bp.coverImage, authorName: bp.authorName, authorImage: bp.authorImage,
      publishedAt: new Date(bp.publishedAt), tags: bp.tags, readTimeMinutes: bp.readTimeMinutes,
    });
  }

  return NextResponse.json({
    ok: true,
    seeded: {
      users: userMap.size, categories: categoryMap.size, speakers: speakerMap.size,
      organizers: organizerMap.size, events: eventMap.size,
    },
  });
}

export async function DELETE() {
  await connectToDatabase();
  await Promise.all([
    UserModel.deleteMany({}), CategoryModel.deleteMany({}), SpeakerModel.deleteMany({}),
    OrganizerModel.deleteMany({}), EventModel.deleteMany({}), TicketModel.deleteMany({}),
    FavoriteModel.deleteMany({}), NotificationModel.deleteMany({}), BlogPostModel.deleteMany({}),
  ]);
  return NextResponse.json({ ok: true, message: "All collections cleared." });
}
