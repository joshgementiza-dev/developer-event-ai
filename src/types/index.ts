export type UserRole = "developer" | "organizer" | "admin";

export type OrganizerStatus = "none" | "pending" | "approved" | "rejected";

export interface User {
  id: string;
  name: string;
  email: string;
  image?: string;
  role: UserRole;
  organizerStatus: OrganizerStatus;
  bio?: string;
  location?: string;
  github?: string;
  twitter?: string;
  website?: string;
  createdAt: string;
}

export type EventFormat = "in-person" | "virtual" | "hybrid";

export type EventType =
  | "conference"
  | "workshop"
  | "hackathon"
  | "webinar"
  | "meetup";

export type EventStatus = "draft" | "published" | "cancelled" | "completed";

export interface EventScheduleItem {
  id: string;
  time: string;
  title: string;
  description?: string;
  speakerIds?: string[];
}

export interface Event {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  description: string;
  coverImage: string;
  categoryIds: string[];
  type: EventType;
  format: EventFormat;
  status: EventStatus;
  startDate: string;
  endDate: string;
  timezone: string;
  venueName?: string;
  venueAddress?: string;
  city?: string;
  country?: string;
  virtualUrl?: string;
  price: number;
  currency: string;
  capacity: number;
  registeredCount: number;
  organizerId: string;
  speakerIds: string[];
  schedule: EventScheduleItem[];
  tags: string[];
  featured: boolean;
  waitlistUserIds?: string[];
  createdAt: string;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string;
  icon: string;
  eventCount: number;
}

export interface Speaker {
  id: string;
  slug: string;
  name: string;
  title: string;
  company: string;
  bio: string;
  image: string;
  github?: string;
  twitter?: string;
  website?: string;
  eventIds: string[];
}

export interface Organizer {
  id: string;
  slug: string;
  name: string;
  description: string;
  logo: string;
  website?: string;
  location?: string;
  memberSince: string;
  eventIds: string[];
  verified: boolean;
  ownerId?: string;
}

export type TicketStatus = "confirmed" | "pending" | "cancelled" | "checked-in";

export interface Ticket {
  id: string;
  code: string;
  eventId: string;
  userId: string;
  status: TicketStatus;
  tier: string;
  purchasedAt: string;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  coverImage: string;
  authorName: string;
  authorImage: string;
  publishedAt: string;
  tags: string[];
  readTimeMinutes: number;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
  type: "event" | "ticket" | "system" | "organizer";
}

export interface Attendee {
  ticketId: string;
  userId: string;
  name: string;
  email: string;
  image?: string;
  status: TicketStatus;
  registeredAt: string;
}
