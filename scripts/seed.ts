/**
 * Seed script — populates MongoDB with realistic dummy data.
 *
 * Usage:
 *   npm run db:seed
 *
 * Requires MONGODB_URI in .env.local (loaded automatically by the npm script).
 * Run db:clear first if you want a clean slate:
 *   npm run db:clear && npm run db:seed
 */

import mongoose from "mongoose";
import bcrypt from "bcryptjs";

// ── Models ────────────────────────────────────────────────────────────────────

const UserSchema = new mongoose.Schema(
  {
    name: String,
    email: { type: String, lowercase: true },
    passwordHash: String,
    image: String,
    role: { type: String, enum: ["developer", "organizer", "admin"], default: "developer" },
    organizerStatus: { type: String, enum: ["none", "pending", "approved", "rejected"], default: "none" },
    bio: String,
    location: String,
    github: String,
    twitter: String,
    website: String,
  },
  { timestamps: true }
);

const CategorySchema = new mongoose.Schema({
  slug: { type: String, unique: true },
  name: String,
  description: String,
  icon: String,
});

const SpeakerSchema = new mongoose.Schema({
  slug: { type: String, unique: true },
  name: String,
  title: String,
  company: String,
  bio: String,
  image: String,
  github: String,
  twitter: String,
  website: String,
});

const OrganizerSchema = new mongoose.Schema(
  {
    slug: { type: String, unique: true },
    name: String,
    description: String,
    logo: String,
    website: String,
    location: String,
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    verified: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const EventSchema = new mongoose.Schema(
  {
    slug: { type: String, unique: true },
    title: String,
    tagline: String,
    description: String,
    coverImage: String,
    categoryIds: [{ type: mongoose.Schema.Types.ObjectId, ref: "Category" }],
    type: { type: String, enum: ["conference", "workshop", "hackathon", "webinar", "meetup"] },
    format: { type: String, enum: ["in-person", "virtual", "hybrid"] },
    status: { type: String, enum: ["draft", "published", "cancelled", "completed"], default: "draft" },
    startDate: Date,
    endDate: Date,
    timezone: String,
    venueName: String,
    venueAddress: String,
    city: String,
    country: String,
    virtualUrl: String,
    price: { type: Number, default: 0 },
    currency: { type: String, default: "USD" },
    capacity: Number,
    registeredCount: { type: Number, default: 0 },
    organizerId: { type: mongoose.Schema.Types.ObjectId, ref: "Organizer" },
    speakerIds: [{ type: mongoose.Schema.Types.ObjectId, ref: "Speaker" }],
    schedule: [
      {
        time: String,
        title: String,
        description: String,
        speakerIds: [{ type: mongoose.Schema.Types.ObjectId, ref: "Speaker" }],
      },
    ],
    tags: [String],
    featured: { type: Boolean, default: false },
    waitlistUserIds: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  },
  { timestamps: true }
);

const TicketSchema = new mongoose.Schema(
  {
    code: String,
    eventId: { type: mongoose.Schema.Types.ObjectId, ref: "Event" },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    status: { type: String, enum: ["confirmed", "pending", "cancelled", "checked-in"], default: "confirmed" },
    tier: String,
  },
  { timestamps: true }
);

const FavoriteSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  eventId: { type: mongoose.Schema.Types.ObjectId, ref: "Event" },
});

const NotificationSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    title: String,
    message: String,
    read: { type: Boolean, default: false },
    type: { type: String, enum: ["event", "ticket", "system", "organizer"], default: "system" },
  },
  { timestamps: true }
);

const BlogPostSchema = new mongoose.Schema(
  {
    slug: { type: String, unique: true },
    title: String,
    excerpt: String,
    content: String,
    coverImage: String,
    authorId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    authorName: String,
    authorImage: String,
    tags: [String],
    readTimeMinutes: Number,
    publishedAt: Date,
  },
  { timestamps: true }
);

const User       = mongoose.models.User       || mongoose.model("User",       UserSchema);
const Category   = mongoose.models.Category   || mongoose.model("Category",   CategorySchema);
const Speaker    = mongoose.models.Speaker    || mongoose.model("Speaker",    SpeakerSchema);
const Organizer  = mongoose.models.Organizer  || mongoose.model("Organizer",  OrganizerSchema);
const Event      = mongoose.models.Event      || mongoose.model("Event",      EventSchema);
const Ticket     = mongoose.models.Ticket     || mongoose.model("Ticket",     TicketSchema);
const Favorite   = mongoose.models.Favorite   || mongoose.model("Favorite",   FavoriteSchema);
const Notification = mongoose.models.Notification || mongoose.model("Notification", NotificationSchema);
const BlogPost   = mongoose.models.BlogPost   || mongoose.model("BlogPost",   BlogPostSchema);

// ── Helpers ───────────────────────────────────────────────────────────────────

function slugify(str: string) {
  return str.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

function ticketCode() {
  return "TKT-" + Math.random().toString(36).slice(2, 9).toUpperCase();
}

function avatar(seed: string) {
  return `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(seed)}&backgroundColor=0a0b0d`;
}

function logo(seed: string) {
  return `https://api.dicebear.com/9.x/shapes/svg?seed=${encodeURIComponent(seed)}&backgroundColor=131418`;
}

// ── Main ──────────────────────────────────────────────────────────────────────

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error(
      "MONGODB_URI is not set.\n" +
      "Run via: npm run db:seed  (loads .env.local automatically)"
    );
    process.exit(1);
  }

  console.log("Connecting to MongoDB…");
  await mongoose.connect(uri);
  console.log("Connected.\n");

  const DEMO_PASSWORD = "demo1234";
  const hash = await bcrypt.hash(DEMO_PASSWORD, 10);

  // ── 1. Users ────────────────────────────────────────────────────────────────

  console.log("Seeding users…");
  const [admin, sarah, marcus, alice, bob, carol, dave, eve] = await User.insertMany([
    {
      name: "Admin User",
      email: "admin@devevents.dev",
      passwordHash: hash,
      image: avatar("admin"),
      role: "admin",
      organizerStatus: "none",
      bio: "Platform administrator for DevEvents.",
      location: "San Francisco, CA",
    },
    {
      name: "Sarah Chen",
      email: "sarah@techconf.io",
      passwordHash: hash,
      image: avatar("sarah"),
      role: "organizer",
      organizerStatus: "approved",
      bio: "Founder of TechConf — building community for developers since 2019.",
      location: "San Francisco, CA",
      github: "sarahchen",
      twitter: "sarahchen_dev",
      website: "https://techconf.io",
    },
    {
      name: "Marcus Rivera",
      email: "marcus@devworkshops.co",
      passwordHash: hash,
      image: avatar("marcus"),
      role: "organizer",
      organizerStatus: "approved",
      bio: "Running hands-on workshops that bridge the gap between docs and production.",
      location: "Austin, TX",
      github: "mrivera",
      twitter: "mrivera_builds",
    },
    {
      name: "Alice Johnson",
      email: "alice@dev.com",
      passwordHash: hash,
      image: avatar("alice"),
      role: "developer",
      organizerStatus: "none",
      bio: "Full-stack engineer. Loves TypeScript and hates merge conflicts.",
      location: "New York, NY",
      github: "alicejohnson",
      twitter: "alicecodes",
    },
    {
      name: "Bob Kim",
      email: "bob@dev.com",
      passwordHash: hash,
      image: avatar("bob"),
      role: "developer",
      organizerStatus: "none",
      bio: "Backend developer specialising in distributed systems and Go.",
      location: "Seattle, WA",
      github: "bobkim",
    },
    {
      name: "Carol Okafor",
      email: "carol@dev.com",
      passwordHash: hash,
      image: avatar("carol"),
      role: "developer",
      organizerStatus: "none",
      bio: "DevOps engineer who speaks fluent YAML.",
      location: "Chicago, IL",
      github: "carolokafor",
      twitter: "caroldevops",
    },
    {
      name: "Dave Patel",
      email: "dave@dev.com",
      passwordHash: hash,
      image: avatar("dave"),
      role: "developer",
      organizerStatus: "none",
      bio: "Frontend engineer, conference addict, and amateur barista.",
      location: "Austin, TX",
      github: "davepatel",
    },
    {
      name: "Eve Torres",
      email: "eve@dev.com",
      passwordHash: hash,
      image: avatar("eve"),
      role: "developer",
      organizerStatus: "pending",
      bio: "ML engineer and open-source contributor. Applying to organise workshops.",
      location: "Boston, MA",
      github: "evetorres",
      twitter: "eve_ml",
    },
  ]);
  console.log(`  ✓ ${8} users`);

  // ── 2. Categories ───────────────────────────────────────────────────────────

  console.log("Seeding categories…");
  const categories = await Category.insertMany([
    { slug: "web-development",  name: "Web Development",      description: "Frontend, backend, and full-stack web technologies.", icon: "Code2" },
    { slug: "ai-ml",            name: "AI & Machine Learning", description: "Large language models, neural networks, and applied AI.",  icon: "BrainCircuit" },
    { slug: "devops-cloud",     name: "DevOps & Cloud",        description: "CI/CD pipelines, Kubernetes, and cloud-native architecture.", icon: "Cloud" },
    { slug: "open-source",      name: "Open Source",           description: "Contributing, maintaining, and building open-source projects.", icon: "GitBranch" },
    { slug: "security",         name: "Cybersecurity",         description: "Application security, penetration testing, and OWASP best practices.", icon: "Shield" },
    { slug: "mobile",           name: "Mobile Development",    description: "iOS, Android, and cross-platform mobile engineering.", icon: "Smartphone" },
    { slug: "data-engineering", name: "Data Engineering",      description: "Data pipelines, warehousing, and real-time streaming.", icon: "Database" },
    { slug: "developer-tools",  name: "Developer Tools",       description: "IDEs, CLIs, debugging tools, and developer experience.", icon: "Terminal" },
  ]);
  const catBySlug = Object.fromEntries(categories.map((c: any) => [c.slug, c]));
  console.log(`  ✓ ${categories.length} categories`);

  // ── 3. Speakers ─────────────────────────────────────────────────────────────

  console.log("Seeding speakers…");
  const speakers = await Speaker.insertMany([
    {
      slug: "lena-hartmann",
      name: "Lena Hartmann",
      title: "Principal Engineer",
      company: "Vercel",
      bio: "Lena leads the Next.js core team at Vercel. She has spoken at dozens of conferences about server components, streaming, and the future of the web.",
      image: `https://i.pravatar.cc/300?img=47`,
      twitter: "lena_hartmann",
      github: "lenahartmann",
    },
    {
      slug: "james-owusu",
      name: "James Owusu",
      title: "Staff Software Engineer",
      company: "Cloudflare",
      bio: "James specialises in edge computing and workers. He is a regular contributor to the WinterCG standards body.",
      image: `https://i.pravatar.cc/300?img=53`,
      github: "jowusu",
      twitter: "james_edge",
    },
    {
      slug: "priya-nair",
      name: "Priya Nair",
      title: "AI Research Lead",
      company: "Anthropic",
      bio: "Priya works on alignment research and has published widely on interpretability of large language models.",
      image: `https://i.pravatar.cc/300?img=49`,
      twitter: "priya_nair_ai",
      website: "https://priya.dev",
    },
    {
      slug: "tom-nielsen",
      name: "Tom Nielsen",
      title: "Open Source Maintainer",
      company: "Astro",
      bio: "Tom is the creator of Astro's content collections API and a core team member focused on developer experience.",
      image: `https://i.pravatar.cc/300?img=33`,
      github: "tomnielsen",
      twitter: "tom_builds",
    },
    {
      slug: "yuki-tanaka",
      name: "Yuki Tanaka",
      title: "Senior Security Engineer",
      company: "GitHub",
      bio: "Yuki focuses on supply chain security and is a frequent speaker on SLSA, SBOM, and secrets management.",
      image: `https://i.pravatar.cc/300?img=25`,
      github: "yukitanaka",
      twitter: "yuki_sec",
    },
    {
      slug: "aisha-diallo",
      name: "Aisha Diallo",
      title: "DevRel Engineer",
      company: "HashiCorp",
      bio: "Aisha makes Terraform and Vault approachable for developers and has a popular YouTube series on infrastructure-as-code.",
      image: `https://i.pravatar.cc/300?img=44`,
      twitter: "aisha_iac",
      website: "https://aisha.dev",
    },
    {
      slug: "ryan-moss",
      name: "Ryan Moss",
      title: "Engineering Manager",
      company: "Stripe",
      bio: "Ryan leads the developer platform team at Stripe and is passionate about API design and backwards compatibility.",
      image: `https://i.pravatar.cc/300?img=12`,
      github: "ryanmoss",
      twitter: "ryanmoss_dev",
    },
    {
      slug: "nadia-volkov",
      name: "Nadia Volkov",
      title: "ML Platform Engineer",
      company: "Hugging Face",
      bio: "Nadia builds infrastructure for training and serving large models and has given talks on MLOps at scale.",
      image: `https://i.pravatar.cc/300?img=39`,
      twitter: "nadia_mlops",
      github: "nadiavolkov",
    },
    {
      slug: "carlos-mendez",
      name: "Carlos Mendez",
      title: "Principal Architect",
      company: "AWS",
      bio: "Carlos is a Kubernetes contributor and the author of 'Cloud-Native Patterns', a bestselling O'Reilly title.",
      image: `https://i.pravatar.cc/300?img=17`,
      github: "carlosmendez",
      website: "https://carlosmendez.dev",
    },
    {
      slug: "fiona-walsh",
      name: "Fiona Walsh",
      title: "iOS Engineer",
      company: "Spotify",
      bio: "Fiona leads Spotify's iOS performance team and blogs extensively about Swift concurrency and SwiftUI internals.",
      image: `https://i.pravatar.cc/300?img=56`,
      twitter: "fionawalsh_ios",
      github: "fionawalsh",
    },
  ]);
  const spBySlug = Object.fromEntries(speakers.map((s: any) => [s.slug, s]));
  console.log(`  ✓ ${speakers.length} speakers`);

  // ── 4. Organizers ───────────────────────────────────────────────────────────

  console.log("Seeding organizers…");
  const [techconf, devworkshops] = await Organizer.insertMany([
    {
      slug: "techconf",
      name: "TechConf",
      description: "TechConf produces world-class developer conferences across North America and Europe, bringing together engineers and thought leaders to share what's next.",
      logo: logo("TechConf"),
      website: "https://techconf.io",
      location: "San Francisco, CA",
      ownerId: sarah._id,
      verified: true,
    },
    {
      slug: "devworkshops",
      name: "DevWorkshops",
      description: "Intensive, hands-on technical workshops capped at 30 seats. We focus on practical skills you can use on Monday morning.",
      logo: logo("DevWorkshops"),
      website: "https://devworkshops.co",
      location: "Austin, TX",
      ownerId: marcus._id,
      verified: true,
    },
  ]);
  console.log(`  ✓ 2 organizers`);

  // ── 5. Events ───────────────────────────────────────────────────────────────

  console.log("Seeding events…");

  const webCatId   = catBySlug["web-development"]._id;
  const aiCatId    = catBySlug["ai-ml"]._id;
  const devopsCatId = catBySlug["devops-cloud"]._id;
  const osCatId    = catBySlug["open-source"]._id;
  const secCatId   = catBySlug["security"]._id;
  const mobileCatId = catBySlug["mobile"]._id;
  const dataCatId  = catBySlug["data-engineering"]._id;
  const toolsCatId = catBySlug["developer-tools"]._id;

  const events = await Event.insertMany([
    // ── Conference — in-person — featured
    {
      slug: "reactsummit-2026",
      title: "ReactSummit 2026",
      tagline: "The world's largest React conference, back in San Francisco.",
      description: `ReactSummit returns to San Francisco for its biggest edition yet. Three days of talks, workshops, and networking focused entirely on the React ecosystem — from server components to native, from micro-frontends to full-stack Next.js.\n\nExpect deep dives into React 19, the new React Compiler, and what's coming in 2027. Speakers from Meta, Vercel, Shopify, and dozens of leading engineering teams.`,
      coverImage: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&q=80",
      categoryIds: [webCatId, toolsCatId],
      type: "conference",
      format: "in-person",
      status: "published",
      startDate: new Date("2026-10-12T09:00:00Z"),
      endDate: new Date("2026-10-14T18:00:00Z"),
      timezone: "America/Los_Angeles",
      venueName: "Moscone Center West",
      venueAddress: "800 Howard St",
      city: "San Francisco",
      country: "USA",
      price: 299,
      currency: "USD",
      capacity: 2000,
      registeredCount: 1342,
      organizerId: techconf._id,
      speakerIds: [spBySlug["lena-hartmann"]._id, spBySlug["tom-nielsen"]._id, spBySlug["ryan-moss"]._id],
      schedule: [
        { time: "09:00", title: "Opening Keynote", description: "What's new in React 19 and the road ahead.", speakerIds: [spBySlug["lena-hartmann"]._id] },
        { time: "10:30", title: "Server Components in Production", description: "Real-world patterns and pitfalls.", speakerIds: [spBySlug["lena-hartmann"]._id] },
        { time: "13:00", title: "API Design at Scale", description: "Lessons from Stripe's developer platform.", speakerIds: [spBySlug["ryan-moss"]._id] },
        { time: "15:00", title: "Astro Islands Deep Dive", description: "Content collections, view transitions, and what's next.", speakerIds: [spBySlug["tom-nielsen"]._id] },
      ],
      tags: ["react", "next.js", "typescript", "frontend", "server-components"],
      featured: true,
    },

    // ── Conference — hybrid — featured
    {
      slug: "web-perf-summit-2026",
      title: "Web Performance Summit 2026",
      tagline: "Every millisecond matters. Two days on speed, Core Web Vitals, and the performance-first web.",
      description: `The Web Performance Summit brings together engineers obsessed with speed. Talks cover Core Web Vitals measurement in the real world, JavaScript bundle optimisation, edge caching strategies, image pipelines, and the browser rendering model.\n\nAttend in London or stream every session live. Workshop day on Day 1, talks on Day 2.`,
      coverImage: "https://images.unsplash.com/photo-1600132806370-bf17e65e942f?w=1200&q=80",
      categoryIds: [webCatId],
      type: "conference",
      format: "hybrid",
      status: "published",
      startDate: new Date("2026-09-22T09:00:00Z"),
      endDate: new Date("2026-09-23T17:00:00Z"),
      timezone: "Europe/London",
      venueName: "The Barbican Centre",
      venueAddress: "Silk St, Barbican",
      city: "London",
      country: "UK",
      virtualUrl: "https://webperfsummit.dev/stream",
      price: 199,
      currency: "USD",
      capacity: 800,
      registeredCount: 591,
      organizerId: techconf._id,
      speakerIds: [spBySlug["james-owusu"]._id, spBySlug["lena-hartmann"]._id],
      schedule: [
        { time: "09:30", title: "The State of Core Web Vitals 2026", speakerIds: [spBySlug["james-owusu"]._id] },
        { time: "11:00", title: "Edge Rendering: CDN or bust?", speakerIds: [spBySlug["james-owusu"]._id] },
        { time: "14:00", title: "Next.js Image Optimization Deep Dive", speakerIds: [spBySlug["lena-hartmann"]._id] },
      ],
      tags: ["performance", "core-web-vitals", "edge", "cdn", "web"],
      featured: true,
    },

    // ── Conference — in-person
    {
      slug: "cloudnativecon-na-2026",
      title: "CloudNativeCon North America 2026",
      tagline: "The definitive cloud-native conference — Kubernetes, service mesh, observability, and beyond.",
      description: `CloudNativeCon North America unites adopters and technologists from leading open source and cloud-native communities. Three days of keynotes, breakout sessions, lightning talks, and sponsor demos.\n\nTopics: Kubernetes 1.34 features, Cilium eBPF networking, OpenTelemetry in production, platform engineering, and GitOps workflows.`,
      coverImage: "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=1200&q=80",
      categoryIds: [devopsCatId, osCatId],
      type: "conference",
      format: "in-person",
      status: "published",
      startDate: new Date("2026-09-15T08:30:00Z"),
      endDate: new Date("2026-09-17T17:00:00Z"),
      timezone: "America/Chicago",
      venueName: "McCormick Place",
      venueAddress: "2301 S King Dr",
      city: "Chicago",
      country: "USA",
      price: 499,
      currency: "USD",
      capacity: 5000,
      registeredCount: 3218,
      organizerId: techconf._id,
      speakerIds: [spBySlug["carlos-mendez"]._id, spBySlug["aisha-diallo"]._id],
      schedule: [
        { time: "09:00", title: "State of Cloud Native 2026", speakerIds: [spBySlug["carlos-mendez"]._id] },
        { time: "11:00", title: "Infrastructure as Code: Beyond Terraform", speakerIds: [spBySlug["aisha-diallo"]._id] },
        { time: "14:00", title: "Kubernetes Security Hardening", speakerIds: [spBySlug["yuki-tanaka"]._id] },
      ],
      tags: ["kubernetes", "cloud-native", "cncf", "devops", "terraform"],
      featured: false,
    },

    // ── Hackathon — in-person
    {
      slug: "global-ai-hackathon-2026",
      title: "Global AI Hackathon 2026",
      tagline: "48 hours to build something extraordinary with AI. $50k in prizes.",
      description: `Teams of 2–5 have 48 hours to build a working AI-powered product from scratch. Judged on technical innovation, practical impact, and quality of presentation.\n\nAPI credits provided for OpenAI, Anthropic, Replicate, and Hugging Face. Mentors from top AI companies on site throughout the event. Food, drinks, and sleeping space provided.`,
      coverImage: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=1200&q=80",
      categoryIds: [aiCatId, osCatId],
      type: "hackathon",
      format: "in-person",
      status: "published",
      startDate: new Date("2026-09-06T10:00:00Z"),
      endDate: new Date("2026-09-08T12:00:00Z"),
      timezone: "America/Los_Angeles",
      venueName: "Pier 48",
      venueAddress: "48 Illinois St",
      city: "San Francisco",
      country: "USA",
      price: 0,
      currency: "USD",
      capacity: 400,
      registeredCount: 388,
      organizerId: techconf._id,
      speakerIds: [spBySlug["priya-nair"]._id, spBySlug["nadia-volkov"]._id],
      schedule: [
        { time: "10:00", title: "Opening & Rules", description: "Team formation and theme announcement." },
        { time: "12:00", title: "Hacking Begins" },
        { time: "Day 3 · 10:00", title: "Project Submissions Close" },
        { time: "Day 3 · 11:00", title: "Demo Day & Judging", speakerIds: [spBySlug["priya-nair"]._id] },
      ],
      tags: ["ai", "llm", "hackathon", "machine-learning", "prizes"],
      featured: false,
    },

    // ── Hackathon — virtual
    {
      slug: "open-source-hackathon-2026",
      title: "Open Source Hackathon 2026",
      tagline: "A weekend to fix bugs, ship features, and get your first open-source contribution merged.",
      description: `Beginner-friendly online hackathon. Pair up with maintainers, pick a good-first-issue from curated repositories, and spend the weekend shipping real code to real projects.\n\nAll skill levels welcome. Mentorship streams running on Discord throughout the event. Every merged PR earns swag.`,
      coverImage: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1200&q=80",
      categoryIds: [osCatId, toolsCatId],
      type: "hackathon",
      format: "virtual",
      status: "published",
      startDate: new Date("2026-08-22T10:00:00Z"),
      endDate: new Date("2026-08-24T18:00:00Z"),
      timezone: "UTC",
      virtualUrl: "https://oshackathon.dev",
      price: 0,
      currency: "USD",
      capacity: 1000,
      registeredCount: 647,
      organizerId: devworkshops._id,
      speakerIds: [spBySlug["tom-nielsen"]._id],
      schedule: [
        { time: "10:00 UTC", title: "Kick-off & Repo Tour", speakerIds: [spBySlug["tom-nielsen"]._id] },
        { time: "12:00 UTC", title: "Hacking & Mentorship Sessions" },
        { time: "Day 3 · 16:00 UTC", title: "Closing Ceremony & PR Review" },
      ],
      tags: ["open-source", "beginners", "github", "contributions"],
      featured: false,
    },

    // ── Workshop — in-person
    {
      slug: "advanced-typescript-workshop-aug-2026",
      title: "Advanced TypeScript Workshop",
      tagline: "Go beyond the basics — conditional types, template literals, and building type-safe APIs.",
      description: `A full-day, hands-on workshop for developers who already know TypeScript and want to reach the next level. Covers advanced generics, infer, mapped types, conditional types, template literal types, and building reusable typed utilities.\n\nClass is capped at 30 participants. Bring your laptop. All exercises use a shared Stackblitz environment.`,
      coverImage: "https://images.unsplash.com/photo-1492724441997-5dc865305da7?w=1200&q=80",
      categoryIds: [webCatId, toolsCatId],
      type: "workshop",
      format: "in-person",
      status: "published",
      startDate: new Date("2026-08-05T09:00:00Z"),
      endDate: new Date("2026-08-05T17:00:00Z"),
      timezone: "America/New_York",
      venueName: "WeWork Bryant Park",
      venueAddress: "1065 6th Ave",
      city: "New York",
      country: "USA",
      price: 149,
      currency: "USD",
      capacity: 30,
      registeredCount: 27,
      organizerId: devworkshops._id,
      speakerIds: [spBySlug["lena-hartmann"]._id],
      schedule: [
        { time: "09:00", title: "Recap: Where basic TypeScript ends", speakerIds: [spBySlug["lena-hartmann"]._id] },
        { time: "10:00", title: "Generics & Conditional Types deep dive" },
        { time: "13:00", title: "Template Literal & Mapped Types" },
        { time: "15:00", title: "Building a type-safe API layer — lab" },
        { time: "16:30", title: "Q&A and wrap-up" },
      ],
      tags: ["typescript", "advanced", "types", "generics", "workshop"],
      featured: false,
    },

    // ── Workshop — in-person
    {
      slug: "kubernetes-for-developers-aug-2026",
      title: "Kubernetes for Developers",
      tagline: "Stop copy-pasting YAML. Understand what you're actually deploying.",
      description: `A practical one-day workshop designed for developers who interact with Kubernetes but don't manage it full-time. Covers pods, deployments, services, ingress, ConfigMaps, secrets, resource limits, and debugging running workloads.\n\nHands-on with a real cluster (provided). No prior Kubernetes experience required — some Docker familiarity assumed.`,
      coverImage: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1200&q=80",
      categoryIds: [devopsCatId],
      type: "workshop",
      format: "in-person",
      status: "published",
      startDate: new Date("2026-08-20T09:00:00Z"),
      endDate: new Date("2026-08-20T17:00:00Z"),
      timezone: "America/Chicago",
      venueName: "Capital Factory",
      venueAddress: "701 Brazos St",
      city: "Austin",
      country: "USA",
      price: 199,
      currency: "USD",
      capacity: 30,
      registeredCount: 22,
      organizerId: devworkshops._id,
      speakerIds: [spBySlug["carlos-mendez"]._id],
      schedule: [
        { time: "09:00", title: "Kubernetes Architecture Overview", speakerIds: [spBySlug["carlos-mendez"]._id] },
        { time: "10:30", title: "Deploying your first app — lab" },
        { time: "13:00", title: "Networking, Services & Ingress" },
        { time: "15:00", title: "Debugging & observability in k8s" },
        { time: "16:30", title: "Q&A" },
      ],
      tags: ["kubernetes", "docker", "devops", "containers", "workshop"],
      featured: false,
    },

    // ── Webinar — virtual
    {
      slug: "zero-to-production-nextjs-16",
      title: "Zero to Production with Next.js 16",
      tagline: "A free 2-hour live session — build and deploy a full-stack app from scratch.",
      description: "Live-coded session starting from `npx create-next-app` and ending with a deployed, production-ready application on Vercel. Covers the App Router, Server Actions, Suspense, route groups, and environment configuration.\n\nAll levels welcome. Recording will be available to all registrants.",
      coverImage: "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=1200&q=80",
      categoryIds: [webCatId],
      type: "webinar",
      format: "virtual",
      status: "published",
      startDate: new Date("2026-07-30T18:00:00Z"),
      endDate: new Date("2026-07-30T20:00:00Z"),
      timezone: "UTC",
      virtualUrl: "https://devevents.dev/live/nextjs16",
      price: 0,
      currency: "USD",
      capacity: 5000,
      registeredCount: 2891,
      organizerId: techconf._id,
      speakerIds: [spBySlug["lena-hartmann"]._id],
      schedule: [
        { time: "18:00 UTC", title: "Project setup & App Router walkthrough", speakerIds: [spBySlug["lena-hartmann"]._id] },
        { time: "19:00 UTC", title: "Server Actions & data fetching patterns" },
        { time: "19:45 UTC", title: "Deployment & environment config" },
        { time: "20:00 UTC", title: "Live Q&A" },
      ],
      tags: ["next.js", "react", "vercel", "server-actions", "webinar"],
      featured: false,
    },

    // ── Webinar — virtual
    {
      slug: "securing-your-api-owasp-top-10",
      title: "Securing Your API: OWASP Top 10",
      tagline: "A practical walkthrough of the most common API vulnerabilities and how to fix them.",
      description: `Security isn't a phase at the end of the project. This webinar walks through each OWASP API Security Top 10 item with real-world code examples showing the vulnerability and the fix.\n\nCovering broken authentication, excessive data exposure, injection, rate limiting, and more. Tools used: Burp Suite, OWASP ZAP, and custom scripts.`,
      coverImage: "https://images.unsplash.com/photo-1509475826633-fed577a2c71b?w=1200&q=80",
      categoryIds: [secCatId],
      type: "webinar",
      format: "virtual",
      status: "published",
      startDate: new Date("2026-08-12T17:00:00Z"),
      endDate: new Date("2026-08-12T18:30:00Z"),
      timezone: "UTC",
      virtualUrl: "https://devevents.dev/live/api-security",
      price: 0,
      currency: "USD",
      capacity: 3000,
      registeredCount: 1204,
      organizerId: techconf._id,
      speakerIds: [spBySlug["yuki-tanaka"]._id],
      schedule: [
        { time: "17:00 UTC", title: "OWASP API Top 10 Overview", speakerIds: [spBySlug["yuki-tanaka"]._id] },
        { time: "17:30 UTC", title: "Live exploit demos & fixes" },
        { time: "18:15 UTC", title: "Q&A" },
      ],
      tags: ["security", "owasp", "api", "authentication", "vulnerabilities"],
      featured: false,
    },

    // ── Meetup — in-person
    {
      slug: "sf-react-meetup-aug-2026",
      title: "SF React Meetup — August 2026",
      tagline: "Monthly community gathering for React developers in San Francisco.",
      description: `Three lightning talks followed by open networking. This month's topics: React Query v6 migration, using Suspense with RSC, and a community showcase of projects built with React 19.\n\nFood and drinks sponsored by Vercel. Free, but please register so we have an accurate headcount.`,
      coverImage: "https://images.unsplash.com/photo-1526948128573-703ee1aeb6fa?w=1200&q=80",
      categoryIds: [webCatId],
      type: "meetup",
      format: "in-person",
      status: "published",
      startDate: new Date("2026-08-07T18:30:00Z"),
      endDate: new Date("2026-08-07T21:00:00Z"),
      timezone: "America/Los_Angeles",
      venueName: "Vercel HQ",
      venueAddress: "340 Pine St, 5th Floor",
      city: "San Francisco",
      country: "USA",
      price: 0,
      currency: "USD",
      capacity: 120,
      registeredCount: 94,
      organizerId: techconf._id,
      speakerIds: [spBySlug["tom-nielsen"]._id],
      schedule: [
        { time: "18:30", title: "Doors open & networking" },
        { time: "19:00", title: "Lightning Talk 1: React Query v6 migration", speakerIds: [spBySlug["tom-nielsen"]._id] },
        { time: "19:20", title: "Lightning Talk 2: Suspense + RSC patterns" },
        { time: "19:40", title: "Community showcase" },
        { time: "20:00", title: "Open networking" },
      ],
      tags: ["react", "meetup", "san-francisco", "community"],
      featured: false,
    },

    // ── Meetup — in-person
    {
      slug: "nyc-devops-meetup-aug-2026",
      title: "NYC DevOps Meetup — August 2026",
      tagline: "Platform engineering, GitOps, and observability — in-person in Manhattan.",
      description: `Monthly DevOps community meetup in New York City. August edition features a talk on OpenTelemetry in a monolith-to-microservices migration and a panel on platform engineering team structures.\n\nBeers and pizza on us. Free to attend.`,
      coverImage: "https://images.unsplash.com/photo-1591453089816-0fbb971b454c?w=1200&q=80",
      categoryIds: [devopsCatId],
      type: "meetup",
      format: "in-person",
      status: "published",
      startDate: new Date("2026-08-14T18:00:00Z"),
      endDate: new Date("2026-08-14T20:30:00Z"),
      timezone: "America/New_York",
      venueName: "Datadog NYC Office",
      venueAddress: "620 8th Ave",
      city: "New York",
      country: "USA",
      price: 0,
      currency: "USD",
      capacity: 80,
      registeredCount: 63,
      organizerId: devworkshops._id,
      speakerIds: [spBySlug["aisha-diallo"]._id],
      schedule: [
        { time: "18:00", title: "Networking" },
        { time: "18:30", title: "OpenTelemetry: From monolith to microservices", speakerIds: [spBySlug["aisha-diallo"]._id] },
        { time: "19:15", title: "Platform Engineering Panel" },
        { time: "20:00", title: "Open floor" },
      ],
      tags: ["devops", "opentelemetry", "kubernetes", "new-york", "meetup"],
      featured: false,
    },

    // ── Draft event
    {
      slug: "mobile-dev-day-2026",
      title: "Mobile Dev Day 2026",
      tagline: "A one-day conference on iOS, Android, and React Native — coming to Austin in October.",
      description: `Full day of talks on cross-platform mobile development. Sessions on React Native New Architecture, Swift 6 concurrency, Jetpack Compose performance, and mobile CI/CD.\n\nDraft — registration opening soon.`,
      coverImage: "https://images.unsplash.com/photo-1607798748738-b15c40d33d57?w=1200&q=80",
      categoryIds: [mobileCatId],
      type: "conference",
      format: "in-person",
      status: "draft",
      startDate: new Date("2026-10-28T09:00:00Z"),
      endDate: new Date("2026-10-28T18:00:00Z"),
      timezone: "America/Chicago",
      venueName: "Stubb's Outdoor Amphitheater",
      venueAddress: "801 Red River St",
      city: "Austin",
      country: "USA",
      price: 99,
      currency: "USD",
      capacity: 600,
      registeredCount: 0,
      organizerId: techconf._id,
      speakerIds: [spBySlug["fiona-walsh"]._id],
      schedule: [],
      tags: ["mobile", "ios", "android", "react-native", "swift"],
      featured: false,
    },

    // ── Completed event
    {
      slug: "jsconf-eu-2025",
      title: "JSConf EU 2025",
      tagline: "The European JavaScript conference that changed careers — one final time.",
      description: `JSConf EU returned for a final edition in Berlin. Two days of talks celebrating 15 years of the JavaScript community — from early Node.js to the modern full-stack JS world.\n\nAll talk recordings are publicly available on the JSConf YouTube channel.`,
      coverImage: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1200&q=80",
      categoryIds: [webCatId, osCatId],
      type: "conference",
      format: "in-person",
      status: "completed",
      startDate: new Date("2025-11-12T09:00:00Z"),
      endDate: new Date("2025-11-13T18:00:00Z"),
      timezone: "Europe/Berlin",
      venueName: "Arena Berlin",
      venueAddress: "Eichenstraße 4",
      city: "Berlin",
      country: "Germany",
      price: 349,
      currency: "USD",
      capacity: 1200,
      registeredCount: 1200,
      organizerId: techconf._id,
      speakerIds: [spBySlug["james-owusu"]._id, spBySlug["ryan-moss"]._id],
      schedule: [],
      tags: ["javascript", "node.js", "community", "berlin", "conference"],
      featured: false,
    },

    // ── Cancelled event
    {
      slug: "spring-security-conf-2026",
      title: "Spring Security Conference 2026",
      tagline: "This event has been cancelled. Registered attendees will receive full refunds.",
      description: `Due to venue availability issues, Spring Security Conference 2026 has been cancelled. All ticket holders will receive a full refund within 5–10 business days.\n\nWe hope to reschedule for Autumn 2026. Follow @devevents for updates.`,
      coverImage: "https://images.unsplash.com/photo-1509475826633-fed577a2c71b?w=1200&q=80",
      categoryIds: [secCatId],
      type: "conference",
      format: "in-person",
      status: "cancelled",
      startDate: new Date("2026-05-18T09:00:00Z"),
      endDate: new Date("2026-05-19T18:00:00Z"),
      timezone: "America/Chicago",
      venueName: "TBD",
      city: "Chicago",
      country: "USA",
      price: 249,
      currency: "USD",
      capacity: 500,
      registeredCount: 0,
      organizerId: techconf._id,
      speakerIds: [],
      schedule: [],
      tags: ["security", "cancelled"],
      featured: false,
    },
  ]);

  const evtBySlug = Object.fromEntries(events.map((e: any) => [e.slug, e]));
  console.log(`  ✓ ${events.length} events`);

  // ── 6. Tickets ──────────────────────────────────────────────────────────────

  console.log("Seeding tickets…");
  await Ticket.insertMany([
    { code: ticketCode(), eventId: evtBySlug["reactsummit-2026"]._id,              userId: alice._id,  status: "confirmed",  tier: "General Admission" },
    { code: ticketCode(), eventId: evtBySlug["reactsummit-2026"]._id,              userId: dave._id,   status: "confirmed",  tier: "General Admission" },
    { code: ticketCode(), eventId: evtBySlug["global-ai-hackathon-2026"]._id,      userId: alice._id,  status: "confirmed",  tier: "Hacker Pass" },
    { code: ticketCode(), eventId: evtBySlug["global-ai-hackathon-2026"]._id,      userId: eve._id,    status: "confirmed",  tier: "Hacker Pass" },
    { code: ticketCode(), eventId: evtBySlug["advanced-typescript-workshop-aug-2026"]._id, userId: bob._id, status: "confirmed", tier: "Workshop Seat" },
    { code: ticketCode(), eventId: evtBySlug["zero-to-production-nextjs-16"]._id,  userId: carol._id,  status: "confirmed",  tier: "Free" },
    { code: ticketCode(), eventId: evtBySlug["sf-react-meetup-aug-2026"]._id,      userId: dave._id,   status: "confirmed",  tier: "Free" },
    { code: ticketCode(), eventId: evtBySlug["jsconf-eu-2025"]._id,                userId: alice._id,  status: "checked-in", tier: "General Admission" },
    { code: ticketCode(), eventId: evtBySlug["jsconf-eu-2025"]._id,                userId: bob._id,    status: "checked-in", tier: "General Admission" },
    { code: ticketCode(), eventId: evtBySlug["kubernetes-for-developers-aug-2026"]._id, userId: carol._id, status: "confirmed", tier: "Workshop Seat" },
  ]);
  console.log(`  ✓ 10 tickets`);

  // ── 7. Favorites ────────────────────────────────────────────────────────────

  console.log("Seeding favorites…");
  await Favorite.insertMany([
    { userId: alice._id, eventId: evtBySlug["web-perf-summit-2026"]._id },
    { userId: alice._id, eventId: evtBySlug["open-source-hackathon-2026"]._id },
    { userId: bob._id,   eventId: evtBySlug["cloudnativecon-na-2026"]._id },
    { userId: bob._id,   eventId: evtBySlug["kubernetes-for-developers-aug-2026"]._id },
    { userId: carol._id, eventId: evtBySlug["cloudnativecon-na-2026"]._id },
    { userId: carol._id, eventId: evtBySlug["securing-your-api-owasp-top-10"]._id },
    { userId: dave._id,  eventId: evtBySlug["reactsummit-2026"]._id },
    { userId: eve._id,   eventId: evtBySlug["global-ai-hackathon-2026"]._id },
  ]);
  console.log(`  ✓ 8 favorites`);

  // ── 8. Notifications ────────────────────────────────────────────────────────

  console.log("Seeding notifications…");
  await Notification.insertMany([
    {
      userId: alice._id,
      title: "Registration confirmed",
      message: "You're registered for ReactSummit 2026. Your ticket is in the Tickets section.",
      type: "ticket",
      read: true,
    },
    {
      userId: alice._id,
      title: "Event reminder",
      message: "ReactSummit 2026 is in 2 weeks. Don't forget to check the schedule.",
      type: "event",
      read: false,
    },
    {
      userId: alice._id,
      title: "You're in the waitlist",
      message: "You've been added to the waitlist for Web Performance Summit 2026. We'll notify you if a spot opens.",
      type: "event",
      read: false,
    },
    {
      userId: bob._id,
      title: "Registration confirmed",
      message: "You're registered for the Advanced TypeScript Workshop on Aug 5.",
      type: "ticket",
      read: true,
    },
    {
      userId: bob._id,
      title: "Workshop starts tomorrow",
      message: "Advanced TypeScript Workshop is tomorrow at 9:00 AM. Venue: WeWork Bryant Park, 1065 6th Ave.",
      type: "event",
      read: false,
    },
    {
      userId: carol._id,
      title: "Registration confirmed",
      message: "You're registered for Zero to Production with Next.js 16. A link will be emailed 1 hour before.",
      type: "ticket",
      read: true,
    },
    {
      userId: dave._id,
      title: "New event near you",
      message: "SF React Meetup — August 2026 is happening near you. Spots are filling up.",
      type: "event",
      read: false,
    },
    {
      userId: eve._id,
      title: "Organizer application received",
      message: "We've received your organizer application. Our team will review it within 3–5 business days.",
      type: "organizer",
      read: true,
    },
    {
      userId: eve._id,
      title: "Registration confirmed",
      message: "You're registered for the Global AI Hackathon 2026. See you at Pier 48!",
      type: "ticket",
      read: true,
    },
    {
      userId: alice._id,
      title: "Welcome to DevEvents",
      message: "Discover conferences, workshops, and meetups tailored to your interests.",
      type: "system",
      read: true,
    },
  ]);
  console.log(`  ✓ 10 notifications`);

  // ── 9. Blog posts ───────────────────────────────────────────────────────────

  console.log("Seeding blog posts…");
  await BlogPost.insertMany([
    {
      slug: "react-server-components-production-guide",
      title: "React Server Components: A Production Guide",
      excerpt: "After a year of running RSC in production, here's what we've learned about caching, hydration boundaries, and avoiding common pitfalls.",
      content: `## Why RSC changes everything\n\nReact Server Components aren't just a new API — they're a new mental model. The key insight: not all components need to be interactive, and sending less JavaScript to the browser is always a win.\n\n## The caching model\n\nUnderstanding the layered caching in Next.js App Router is essential before shipping RSC to production:\n\n- **Request memoization** — deduplicates \`fetch\` calls within a single render pass\n- **Data cache** — persists across requests (opt out with \`cache: 'no-store'\`)\n- **Full Route Cache** — static page cache at the edge\n\n## Common pitfalls\n\n### 1. "use client" too high in the tree\n\nAdding "use client" to a layout or parent component forces all children into the client bundle. Push interactivity as far down the tree as possible.\n\n### 2. Passing non-serialisable props\n\nServer components can only pass serialisable values to client components. Functions, class instances, and Symbols cannot cross the boundary.\n\n### 3. Forgetting Suspense boundaries\n\nWithout a \`<Suspense>\` wrapper, a slow async server component blocks the entire route. Wrap independent slow sections so the rest of the page can stream.\n\n## Checklist before deploying\n\n- [ ] Server components fetch their own data — no prop-drilling from pages\n- [ ] Client components are only used for interactivity and browser APIs\n- [ ] Suspense boundaries wrap every slow async component\n- [ ] No heavy libraries imported in server components that could bloat client bundles`,
      coverImage: "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=1200&q=80",
      authorId: admin._id,
      authorName: "Lena Hartmann",
      authorImage: `https://i.pravatar.cc/300?img=47`,
      tags: ["react", "server-components", "next.js", "performance"],
      readTimeMinutes: 8,
      publishedAt: new Date("2026-07-10"),
    },
    {
      slug: "kubernetes-for-app-developers",
      title: "Kubernetes for App Developers: What You Actually Need to Know",
      excerpt: "You don't need to know how etcd works. But you do need to understand pods, services, and why your container keeps restarting at 3 AM.",
      content: `## You're not a cluster admin, and that's fine\n\nMost developers interact with Kubernetes through \`kubectl\`, Helm charts, and the occasional \`describe pod\`. You don't need to understand the control plane internals — but you do need to understand the objects you deploy.\n\n## The four things you actually need\n\n### 1. Pods\n\nThe smallest deployable unit. One or more containers, a shared network namespace, and a shared volume space. You almost never create pods directly — you create Deployments that manage them.\n\n### 2. Deployments\n\nDescribes the desired state: which image, how many replicas, what resource limits. The ReplicaSet controller makes it so.\n\n\`\`\`yaml\napiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: my-app\nspec:\n  replicas: 3\n  selector:\n    matchLabels:\n      app: my-app\n  template:\n    spec:\n      containers:\n      - name: my-app\n        image: my-app:latest\n        resources:\n          requests:\n            memory: "128Mi"\n            cpu: "100m"\n          limits:\n            memory: "256Mi"\n            cpu: "250m"\n\`\`\`\n\n### 3. Services\n\nA stable DNS name and IP for your pod set. Without a Service, pods are ephemeral IPs that change on every redeploy.\n\n### 4. ConfigMaps and Secrets\n\nNever bake configuration into your image. Use ConfigMaps for non-sensitive config and Secrets for credentials — mounted as env vars or files.\n\n## Debugging the 3 AM restart\n\n\`\`\`bash\nkubectl describe pod my-app-7f9b4d6c8-xkp2j\nkubectl logs my-app-7f9b4d6c8-xkp2j --previous\n\`\`\`\n\nThe most common culprits: OOMKilled (memory limit too low), failed liveness probe, and missing environment variables.`,
      coverImage: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1200&q=80",
      authorId: admin._id,
      authorName: "Carlos Mendez",
      authorImage: `https://i.pravatar.cc/300?img=17`,
      tags: ["kubernetes", "devops", "containers", "cloud"],
      readTimeMinutes: 10,
      publishedAt: new Date("2026-07-01"),
    },
    {
      slug: "owasp-api-security-top-10-2026",
      title: "OWASP API Security Top 10: A Developer's Cheat Sheet",
      excerpt: "The 10 most critical API security risks, what they look like in the wild, and the one-line fix for each.",
      content: `## API1: Broken Object Level Authorization\n\nThe #1 API vulnerability. Your API accepts a resource ID in the URL — but does it verify the caller owns that resource?\n\n**Vulnerable:**\n\`\`\`\nGET /api/orders/12345\n\`\`\`\n\n**Fix:** Always filter by the authenticated user's ID server-side. Never trust a client-supplied ID alone.\n\n## API2: Broken Authentication\n\nWeak tokens, no token expiry, tokens in query strings, missing rate limiting on login endpoints.\n\n**Fix:** Use short-lived JWTs, refresh token rotation, and rate limit authentication endpoints at the infrastructure level.\n\n## API3: Broken Object Property Level Authorization\n\nUser can update fields they shouldn't — like setting their own \`role: "admin"\` in a profile update request.\n\n**Fix:** Use an allowlist of fields that can be updated per endpoint. Never pass the entire request body to an ORM update.\n\n## API4: Unrestricted Resource Consumption\n\nNo rate limiting, no pagination limits, no file size caps. One user can exhaust your server.\n\n**Fix:** Rate limit every endpoint. Cap pagination at a reasonable max. Validate file sizes before writing.\n\n## API5–10\n\nThe remaining five cover function-level authorization, unrestricted access to sensitive business flows, SSRF, security misconfiguration, improper inventory management, and unsafe consumption of APIs.\n\nSee the [OWASP API Security Project](https://owasp.org/API-Security/) for the full list with detailed examples.`,
      coverImage: "https://images.unsplash.com/photo-1509475826633-fed577a2c71b?w=1200&q=80",
      authorId: admin._id,
      authorName: "Yuki Tanaka",
      authorImage: `https://i.pravatar.cc/300?img=25`,
      tags: ["security", "api", "owasp", "authentication"],
      readTimeMinutes: 7,
      publishedAt: new Date("2026-06-20"),
    },
    {
      slug: "how-to-pick-your-first-conference-to-speak-at",
      title: "How to Pick Your First Conference to Speak At",
      excerpt: "Submitting a CFP is terrifying. Here's a practical framework for finding the right event, writing a proposal that gets accepted, and surviving your first talk.",
      content: `## Start smaller than you think\n\nYour first talk does not need to be at a 2,000-person conference. Start with a local meetup — 30 people in a room, five-minute lightning talk format, zero stage fright stakes. Once you've done it three times, a CFP feels much less intimidating.\n\n## How to find CFPs\n\n- **Sessionize** — aggregates open CFPs across hundreds of events\n- **DevEvents** — filter by type "conference" and check dates 4–6 months out\n- **Twitter/X** — follow event accounts, they always tweet when CFPs open\n\n## Writing a proposal that gets accepted\n\nConference committees read hundreds of proposals. Yours needs to answer three questions in the first sentence:\n\n1. **Who is this for?** (junior devs, senior engineers, CTOs?)\n2. **What will they learn?** (a specific skill, not a vague topic)\n3. **Why does it matter now?** (tie it to something current)\n\n**Weak:** "An introduction to TypeScript."\n\n**Strong:** "Five TypeScript patterns that eliminate a whole class of runtime bugs — without adding complexity to your codebase."\n\n## The talk itself\n\nYou don't need slides to be perfect. You need to not read them. Practise until you can give the talk with the slides as a backdrop, not a script. Record yourself once — it's uncomfortable but reveals every filler word.`,
      coverImage: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&q=80",
      authorId: admin._id,
      authorName: "DevEvents Team",
      authorImage: logo("DevEventsTeam"),
      tags: ["career", "public-speaking", "conferences", "cfp"],
      readTimeMinutes: 6,
      publishedAt: new Date("2026-06-05"),
    },
    {
      slug: "understanding-llm-context-windows",
      title: "Understanding LLM Context Windows: What Developers Need to Know",
      excerpt: "Context windows aren't just about how much text you can send. They affect cost, latency, accuracy, and how you architect AI features.",
      content: `## What is a context window?\n\nAn LLM's context window is the total number of tokens it can process in a single inference call — both input (your prompt + history) and output (the completion). In 2026, leading models have context windows from 128k to over 1M tokens.\n\n## Why does it matter for your app?\n\n### Cost\n\nYou pay per token. A 128k context window that you fill on every request is expensive. Be intentional about what you put in the context.\n\n### Latency\n\nLarger inputs mean longer time-to-first-token. For interactive applications, chunking long documents and retrieving only the relevant sections (RAG) is almost always worth it.\n\n### The "lost in the middle" problem\n\nResearch consistently shows that LLMs are better at recalling information placed at the beginning or end of a long context than in the middle. If you have critical instructions, put them first.\n\n## Practical architecture patterns\n\n- **RAG (Retrieval-Augmented Generation):** Embed documents, retrieve the top-k relevant chunks, inject only those into the context. Keeps prompts short and cost low.\n- **Sliding window memory:** For long conversations, summarise older turns and keep only the recent verbatim history.\n- **Structured outputs:** Ask the model to respond in JSON and validate with Zod. Shorter, more predictable responses.\n\n## Choosing context size\n\nFor most features, you don't need more than 16–32k tokens. Reach for a larger window only when you actually need long-document reasoning — not as a default.`,
      coverImage: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1200&q=80",
      authorId: admin._id,
      authorName: "Priya Nair",
      authorImage: `https://i.pravatar.cc/300?img=49`,
      tags: ["ai", "llm", "machine-learning", "architecture"],
      readTimeMinutes: 9,
      publishedAt: new Date("2026-05-28"),
    },
    {
      slug: "the-case-for-boring-technology-in-2026",
      title: "The Case for Boring Technology in 2026",
      excerpt: "New frameworks are exciting. Postgres and Redis are boring. Here's why boring wins production, every time.",
      content: `## What is boring technology?\n\n"Boring technology" is technology that is well-understood, well-documented, and has known failure modes. It's been battle-tested in production by thousands of companies. When it breaks, you can Google the error message.\n\n## The innovation budget\n\nEvery engineering team has a finite capacity to handle unknown unknowns. Each piece of novel technology you adopt spends some of that budget. Spend it wisely — on the parts where novelty creates genuine differentiation.\n\n**Where novel is fine:**\n- Your core product's unique algorithm or user experience\n- Internal tooling where the blast radius is small\n\n**Where boring wins:**\n- Your database (Postgres)\n- Your cache (Redis)\n- Your job queue (Sidekiq, BullMQ)\n- Your message bus (Kafka, if you truly need it)\n- Your auth (Auth.js, Clerk — not rolling your own)\n\n## The hidden cost of novelty\n\n- Documentation is sparse or wrong\n- Stack Overflow has no answers\n- Your next hire doesn't know it\n- Breaking changes ship with minor versions\n- The maintainer burns out and archives the repo\n\n## When to upgrade\n\nAdopt new technology when it solves a concrete problem you actually have — not a hypothetical future problem. The best time to migrate from SQLite to Postgres is when SQLite's limitations are actively hurting you, not when you're starting project day one.`,
      coverImage: "https://images.unsplash.com/photo-1492724441997-5dc865305da7?w=1200&q=80",
      authorId: admin._id,
      authorName: "Ryan Moss",
      authorImage: `https://i.pravatar.cc/300?img=12`,
      tags: ["architecture", "engineering", "databases", "career"],
      readTimeMinutes: 5,
      publishedAt: new Date("2026-05-14"),
    },
  ]);
  console.log(`  ✓ 6 blog posts`);

  // ── Summary ─────────────────────────────────────────────────────────────────

  console.log(`
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  Seed complete
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  Users         8
  Categories    8
  Speakers     10
  Organizers    2
  Events       14
  Tickets      10
  Favorites     8
  Notifications 10
  Blog posts    6
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  Demo password for all accounts: ${DEMO_PASSWORD}

  Account quick reference:
    admin@devevents.dev   → admin
    sarah@techconf.io     → organizer (TechConf)
    marcus@devworkshops.co → organizer (DevWorkshops)
    alice@dev.com         → developer
    bob@dev.com           → developer
    carol@dev.com         → developer
    dave@dev.com          → developer
    eve@dev.com           → developer (pending organizer)
`);

  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
