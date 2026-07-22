import type {
  Attendee,
  BlogPost,
  Category,
  Event,
  NotificationItem,
  Organizer,
  Speaker,
  Ticket,
  User,
} from "@/types";

function daysFromNow(n: number, hour = 9) {
  const d = new Date();
  d.setHours(hour, 0, 0, 0);
  d.setDate(d.getDate() + n);
  return d.toISOString();
}

// ---------------------------------------------------------------------------
// Users
// ---------------------------------------------------------------------------

export const users: User[] = [
  {
    id: "u-dev-1",
    name: "Maya Chen",
    email: "developer@devevents.dev",
    image: "https://i.pravatar.cc/150?img=47",
    role: "developer",
    organizerStatus: "none",
    bio: "Frontend engineer, conference junkie, chronic hackathon sign-up-er.",
    location: "Seattle, WA",
    github: "mayachen",
    createdAt: daysFromNow(-220),
  },
  {
    id: "u-org-1",
    name: "Theo Alavaro",
    email: "organizer@devevents.dev",
    image: "https://i.pravatar.cc/150?img=12",
    role: "organizer",
    organizerStatus: "approved",
    bio: "Runs community infra events. Believes in good coffee and bad slides.",
    location: "Austin, TX",
    github: "theoala",
    createdAt: daysFromNow(-400),
  },
  {
    id: "u-admin-1",
    name: "Priya Natarajan",
    email: "admin@devevents.dev",
    image: "https://i.pravatar.cc/150?img=32",
    role: "admin",
    organizerStatus: "none",
    bio: "Platform moderator keeping the event graph clean.",
    location: "Remote",
    createdAt: daysFromNow(-500),
  },
  {
    id: "u-dev-2",
    name: "Sam Okafor",
    email: "sam@devevents.dev",
    image: "https://i.pravatar.cc/150?img=15",
    role: "developer",
    organizerStatus: "pending",
    bio: "Backend engineer applying to organize a Rust meetup.",
    location: "Toronto, ON",
    createdAt: daysFromNow(-30),
  },
];

// ---------------------------------------------------------------------------
// Categories
// ---------------------------------------------------------------------------

export const categories: Category[] = [
  { id: "c-ai", slug: "ai-ml", name: "AI & Machine Learning", description: "Model training, inference, agents, and applied ML in production.", icon: "BrainCircuit", eventCount: 0 },
  { id: "c-web", slug: "web-dev", name: "Web Development", description: "Frontend frameworks, browser platform, and full-stack architecture.", icon: "Globe", eventCount: 0 },
  { id: "c-cloud", slug: "cloud-devops", name: "Cloud & DevOps", description: "Infrastructure, Kubernetes, observability, and platform engineering.", icon: "Cloud", eventCount: 0 },
  { id: "c-mobile", slug: "mobile", name: "Mobile", description: "iOS, Android, and cross-platform app development.", icon: "Smartphone", eventCount: 0 },
  { id: "c-security", slug: "security", name: "Security", description: "AppSec, offensive security, and privacy engineering.", icon: "ShieldCheck", eventCount: 0 },
  { id: "c-data", slug: "data-eng", name: "Data Engineering", description: "Pipelines, warehouses, and streaming systems.", icon: "Database", eventCount: 0 },
  { id: "c-opensource", slug: "open-source", name: "Open Source", description: "Maintainer meetups, contributor sprints, and OSS governance.", icon: "GitBranch", eventCount: 0 },
  { id: "c-career", slug: "career-growth", name: "Career & Growth", description: "Engineering leadership, mentorship, and career development.", icon: "TrendingUp", eventCount: 0 },
];

// ---------------------------------------------------------------------------
// Speakers
// ---------------------------------------------------------------------------

export const speakers: Speaker[] = [
  { id: "sp-1", slug: "elena-vasquez", name: "Elena Vasquez", title: "Staff Engineer", company: "Vercel", bio: "Works on the React compiler team; previously built rendering infra at a Fortune 500 media company.", image: "https://i.pravatar.cc/300?img=5", github: "elenav", twitter: "elenavdev", eventIds: [] },
  { id: "sp-2", slug: "marcus-webb", name: "Marcus Webb", title: "Principal Architect", company: "HashiCorp", bio: "Fifteen years in distributed systems; co-authored two CNCF projects on service mesh reliability.", image: "https://i.pravatar.cc/300?img=13", github: "marcusw", eventIds: [] },
  { id: "sp-3", slug: "aiko-tanaka", name: "Aiko Tanaka", title: "ML Research Engineer", company: "Anthropic", bio: "Focused on interpretability and evaluation methodology for large language models.", image: "https://i.pravatar.cc/300?img=25", twitter: "aikotanaka", eventIds: [] },
  { id: "sp-4", slug: "david-okonkwo", name: "David Okonkwo", title: "Security Lead", company: "Snyk", bio: "Runs bug bounty triage and speaks widely on supply-chain security for open source.", image: "https://i.pravatar.cc/300?img=33", github: "dokonkwo", eventIds: [] },
  { id: "sp-5", slug: "lucia-ferrari", name: "Lucia Ferrari", title: "Developer Advocate", company: "Stripe", bio: "Helps developers ship payments correctly the first time; former backend engineer.", image: "https://i.pravatar.cc/300?img=9", twitter: "luciaferrari", eventIds: [] },
  { id: "sp-6", slug: "james-park", name: "James Park", title: "CTO", company: "Linear", bio: "Building fast, opinionated software tools; obsessed with product craft and performance.", image: "https://i.pravatar.cc/300?img=52", website: "https://jamespark.dev", eventIds: [] },
  { id: "sp-7", slug: "nina-kowalski", name: "Nina Kowalski", title: "Data Platform Lead", company: "Notion", bio: "Scaled analytics infrastructure from single Postgres instance to a multi-petabyte lakehouse.", image: "https://i.pravatar.cc/300?img=45", github: "ninak", eventIds: [] },
  { id: "sp-8", slug: "omar-said", name: "Omar Said", title: "Mobile Engineering Manager", company: "Shopify", bio: "Leads cross-platform mobile teams; frequent speaker on React Native performance.", image: "https://i.pravatar.cc/300?img=60", twitter: "omarsaid", eventIds: [] },
];

// ---------------------------------------------------------------------------
// Organizers
// ---------------------------------------------------------------------------

export const organizers: Organizer[] = [
  { id: "org-1", slug: "cloudnative-collective", name: "CloudNative Collective", description: "A community of platform engineers running monthly meetups on Kubernetes, observability, and infra reliability.", logo: "https://api.dicebear.com/9.x/shapes/svg?seed=cloudnative&backgroundColor=0a0b0d", website: "https://cloudnativecollective.dev", location: "Austin, TX", memberSince: daysFromNow(-900), eventIds: [], verified: true, ownerId: "u-org-1" },
  { id: "org-2", slug: "frontend-guild", name: "Frontend Guild", description: "Frontend-focused conference series covering frameworks, design systems, and the browser platform.", logo: "https://api.dicebear.com/9.x/shapes/svg?seed=frontend&backgroundColor=0a0b0d", website: "https://frontendguild.io", location: "San Francisco, CA", memberSince: daysFromNow(-760), eventIds: [], verified: true },
  { id: "org-3", slug: "ai-builders-guild", name: "AI Builders Guild", description: "Hackathons and workshops for engineers shipping applied AI products.", logo: "https://api.dicebear.com/9.x/shapes/svg?seed=aibuilders&backgroundColor=0a0b0d", website: "https://aibuildersguild.com", location: "New York, NY", memberSince: daysFromNow(-500), eventIds: [], verified: true },
  { id: "org-4", slug: "opensource-collective", name: "Open Source Collective", description: "Maintainer sprints and contributor onboarding events for major OSS projects.", logo: "https://api.dicebear.com/9.x/shapes/svg?seed=oss&backgroundColor=0a0b0d", location: "Remote", memberSince: daysFromNow(-1100), eventIds: [], verified: true },
  { id: "org-5", slug: "securestack", name: "SecureStack", description: "Security-first meetups covering AppSec, red teaming, and secure-by-design engineering.", logo: "https://api.dicebear.com/9.x/shapes/svg?seed=securestack&backgroundColor=0a0b0d", location: "Toronto, ON", memberSince: daysFromNow(-300), eventIds: [], verified: false },
];

// ---------------------------------------------------------------------------
// Events
// ---------------------------------------------------------------------------

export const events: Event[] = [
  {
    id: "ev-1", slug: "kubecon-infra-summit-2026", title: "Infra Summit 2026", tagline: "Three days on the future of cloud-native platforms.",
    description: "Infra Summit brings together platform engineers, SREs, and infrastructure leads for three days of deep-dive talks on Kubernetes, service mesh, and observability at scale. Expect hands-on workshops, a hallway track built for networking, and keynotes from the maintainers shaping the ecosystem.",
    coverImage: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=1200&q=80",
    categoryIds: ["c-cloud", "c-opensource"], type: "conference", format: "in-person", status: "published",
    startDate: daysFromNow(18), endDate: daysFromNow(20), timezone: "America/Chicago",
    venueName: "Austin Convention Center", venueAddress: "500 E Cesar Chavez St", city: "Austin", country: "USA",
    price: 449, currency: "USD", capacity: 1200, registeredCount: 874, organizerId: "org-1",
    speakerIds: ["sp-2", "sp-6"], featured: true,
    schedule: [
      { id: "s1", time: "09:00", title: "Opening Keynote: The State of Platform Engineering", speakerIds: ["sp-2"] },
      { id: "s2", time: "11:00", title: "Service Mesh at Scale: Lessons from Production", speakerIds: ["sp-2"] },
      { id: "s3", time: "14:00", title: "Building Developer Platforms People Actually Like", speakerIds: ["sp-6"] },
    ],
    tags: ["kubernetes", "observability", "platform-engineering"], createdAt: daysFromNow(-60),
  },
  {
    id: "ev-2", slug: "react-summit-frontier", title: "React Summit: Frontier", tagline: "Where the React core team meets the community.",
    description: "A single-day, single-track conference on the React ecosystem — compiler internals, server components, and the patterns teams are using in production today. Small enough for real conversations, focused enough that every talk is worth your time.",
    coverImage: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=1200&q=80",
    categoryIds: ["c-web"], type: "conference", format: "hybrid", status: "published",
    startDate: daysFromNow(34), endDate: daysFromNow(34), timezone: "America/Los_Angeles",
    venueName: "Moscone West", venueAddress: "747 Howard St", city: "San Francisco", country: "USA",
    virtualUrl: "https://stream.devevents.dev/react-summit-frontier", price: 199, currency: "USD",
    capacity: 600, registeredCount: 512, organizerId: "org-2", speakerIds: ["sp-1", "sp-6"], featured: true,
    schedule: [
      { id: "s1", time: "09:30", title: "Inside the React Compiler", speakerIds: ["sp-1"] },
      { id: "s2", time: "13:00", title: "Shipping Fast Without Losing Craft", speakerIds: ["sp-6"] },
    ],
    tags: ["react", "frontend", "performance"], createdAt: daysFromNow(-90),
  },
  {
    id: "ev-3", slug: "build-agents-hackathon", title: "Build Agents Hackathon", tagline: "48 hours to ship a working AI agent.",
    description: "Team up, pick a track, and ship a working AI agent in 48 hours. Mentors from labs and infra companies on-site the whole weekend. Prizes for best agent, best use of tools, and most technically ambitious build.",
    coverImage: "https://images.unsplash.com/photo-1531482615713-2afd69097998?w=1200&q=80",
    categoryIds: ["c-ai"], type: "hackathon", format: "in-person", status: "published",
    startDate: daysFromNow(9), endDate: daysFromNow(11), timezone: "America/New_York",
    venueName: "Brooklyn Navy Yard", venueAddress: "63 Flushing Ave", city: "New York", country: "USA",
    price: 0, currency: "USD", capacity: 300, registeredCount: 287, organizerId: "org-3",
    speakerIds: ["sp-3"], featured: true,
    schedule: [
      { id: "s1", time: "Fri 18:00", title: "Kickoff + Track Reveal", speakerIds: ["sp-3"] },
      { id: "s2", time: "Sun 15:00", title: "Demos + Judging" },
    ],
    tags: ["ai-agents", "llm", "hackathon"], createdAt: daysFromNow(-40),
  },
  {
    id: "ev-4", slug: "llm-eval-workshop", title: "Evaluating LLM Applications", tagline: "A hands-on workshop on eval methodology.",
    description: "Move past vibes-based testing. This half-day workshop covers building eval harnesses, choosing metrics that predict real user satisfaction, and setting up regression testing for prompts and agent behavior.",
    coverImage: "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=1200&q=80",
    categoryIds: ["c-ai", "c-data"], type: "workshop", format: "virtual", status: "published",
    startDate: daysFromNow(6), endDate: daysFromNow(6), timezone: "America/New_York",
    virtualUrl: "https://stream.devevents.dev/llm-eval-workshop", price: 79, currency: "USD",
    capacity: 250, registeredCount: 168, organizerId: "org-3", speakerIds: ["sp-3"], featured: false,
    schedule: [{ id: "s1", time: "10:00", title: "Eval Harness from Scratch", speakerIds: ["sp-3"] }],
    tags: ["llm", "evals", "testing"], createdAt: daysFromNow(-20),
  },
  {
    id: "ev-5", slug: "appsec-meetup-toronto", title: "AppSec Meetup: Supply Chain Edition", tagline: "An evening on securing your dependency graph.",
    description: "A casual evening meetup on application security, this month focused on supply-chain risk — SBOM tooling, dependency provenance, and what actually gets caught in code review versus CI.",
    coverImage: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=1200&q=80",
    categoryIds: ["c-security"], type: "meetup", format: "in-person", status: "published",
    startDate: daysFromNow(4), endDate: daysFromNow(4), timezone: "America/Toronto",
    venueName: "MaRS Discovery District", venueAddress: "101 College St", city: "Toronto", country: "Canada",
    price: 0, currency: "USD", capacity: 90, registeredCount: 61, organizerId: "org-5", speakerIds: ["sp-4"],
    featured: false,
    schedule: [{ id: "s1", time: "18:30", title: "SBOMs in Practice: What We Learned", speakerIds: ["sp-4"] }],
    tags: ["security", "supply-chain"], createdAt: daysFromNow(-15),
  },
  {
    id: "ev-6", slug: "payments-api-webinar", title: "Designing APIs Developers Don't Hate", tagline: "A webinar on payments API design.",
    description: "An hour-long webinar on the API design decisions that separate integrations developers love from ones they abandon — idempotency, versioning, error taxonomies, and webhook reliability.",
    coverImage: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=1200&q=80",
    categoryIds: ["c-web", "c-career"], type: "webinar", format: "virtual", status: "published",
    startDate: daysFromNow(2), endDate: daysFromNow(2), timezone: "America/Los_Angeles",
    virtualUrl: "https://stream.devevents.dev/payments-api-webinar", price: 0, currency: "USD",
    capacity: 1000, registeredCount: 640, organizerId: "org-2", speakerIds: ["sp-5"], featured: false,
    schedule: [{ id: "s1", time: "11:00", title: "API Design Office Hours", speakerIds: ["sp-5"] }],
    tags: ["api-design", "payments"], createdAt: daysFromNow(-10),
  },
  {
    id: "ev-7", slug: "mobile-perf-conf", title: "Mobile Perf Conf", tagline: "Making apps fast on real devices, not simulators.",
    description: "A full day on mobile performance engineering across iOS, Android, and React Native — startup time, frame drops, and the profiling workflows that catch regressions before users do.",
    coverImage: "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=1200&q=80",
    categoryIds: ["c-mobile"], type: "conference", format: "in-person", status: "published",
    startDate: daysFromNow(52), endDate: daysFromNow(52), timezone: "America/Toronto",
    venueName: "Metro Toronto Convention Centre", venueAddress: "255 Front St W", city: "Toronto", country: "Canada",
    price: 249, currency: "USD", capacity: 450, registeredCount: 203, organizerId: "org-2",
    speakerIds: ["sp-8"], featured: false,
    schedule: [{ id: "s1", time: "09:00", title: "Profiling React Native in Production", speakerIds: ["sp-8"] }],
    tags: ["mobile", "performance", "react-native"], createdAt: daysFromNow(-25),
  },
  {
    id: "ev-8", slug: "data-lakehouse-days", title: "Lakehouse Days", tagline: "Two days on modern data platform architecture.",
    description: "A practitioner-focused conference on lakehouse architecture — table formats, streaming ingestion, and the org design that keeps a data platform from collapsing under its own complexity.",
    coverImage: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1200&q=80",
    categoryIds: ["c-data", "c-cloud"], type: "conference", format: "hybrid", status: "published",
    startDate: daysFromNow(70), endDate: daysFromNow(71), timezone: "America/New_York",
    venueName: "Javits Center", venueAddress: "429 11th Ave", city: "New York", country: "USA",
    virtualUrl: "https://stream.devevents.dev/lakehouse-days", price: 329, currency: "USD",
    capacity: 800, registeredCount: 340, organizerId: "org-1", speakerIds: ["sp-7"], featured: true,
    schedule: [{ id: "s1", time: "09:00", title: "Table Formats: A Practitioner's Guide", speakerIds: ["sp-7"] }],
    tags: ["data-engineering", "lakehouse"], createdAt: daysFromNow(-35),
  },
  {
    id: "ev-9", slug: "oss-maintainer-sprint", title: "OSS Maintainer Sprint", tagline: "A weekend of focused contribution and triage.",
    description: "Maintainers and contributors from a dozen major open-source projects gather to burn down issue backlogs, pair on hard bugs, and talk shop about governance and sustainability.",
    coverImage: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=1200&q=80",
    categoryIds: ["c-opensource"], type: "hackathon", format: "in-person", status: "published",
    startDate: daysFromNow(25), endDate: daysFromNow(26), timezone: "Etc/UTC",
    venueName: "Remote-friendly Hub", venueAddress: "Various", city: "Remote", country: "Global",
    price: 0, currency: "USD", capacity: 150, registeredCount: 98, organizerId: "org-4", speakerIds: ["sp-4"],
    featured: false,
    schedule: [{ id: "s1", time: "10:00", title: "Triage Working Session" }],
    tags: ["open-source", "maintainers"], createdAt: daysFromNow(-18),
  },
  {
    id: "ev-10", slug: "engineering-leadership-forum", title: "Engineering Leadership Forum", tagline: "A day for engineers moving into management.",
    description: "Talks and roundtables on the transition from senior engineer to engineering manager — calibration, giving feedback that lands, and staying technical enough to be useful.",
    coverImage: "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?w=1200&q=80",
    categoryIds: ["c-career"], type: "conference", format: "in-person", status: "published",
    startDate: daysFromNow(45), endDate: daysFromNow(45), timezone: "America/Los_Angeles",
    venueName: "Palace of Fine Arts", venueAddress: "3301 Lyon St", city: "San Francisco", country: "USA",
    price: 149, currency: "USD", capacity: 350, registeredCount: 140, organizerId: "org-2",
    speakerIds: ["sp-6"], featured: false,
    schedule: [{ id: "s1", time: "09:30", title: "From IC to Manager Without Losing Yourself", speakerIds: ["sp-6"] }],
    tags: ["leadership", "career"], createdAt: daysFromNow(-22),
  },
  {
    id: "ev-11", slug: "wasm-runtime-workshop", title: "WebAssembly Runtime Internals", tagline: "A deep technical workshop on Wasm runtimes.",
    description: "For engineers who want to go past 'compile to Wasm and ship.' We build a minimal Wasm runtime from scratch over the course of the day, covering memory model, the component model, and sandboxing guarantees.",
    coverImage: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1200&q=80",
    categoryIds: ["c-web", "c-cloud"], type: "workshop", format: "virtual", status: "published",
    startDate: daysFromNow(14), endDate: daysFromNow(14), timezone: "Etc/UTC",
    virtualUrl: "https://stream.devevents.dev/wasm-runtime-workshop", price: 59, currency: "USD",
    capacity: 200, registeredCount: 71, organizerId: "org-1", speakerIds: ["sp-2"], featured: false,
    schedule: [{ id: "s1", time: "10:00", title: "Building a Minimal Wasm Runtime", speakerIds: ["sp-2"] }],
    tags: ["webassembly", "runtimes"], createdAt: daysFromNow(-12),
  },
  {
    id: "ev-12", slug: "junior-dev-meetup", title: "First Job, First Year", tagline: "A meetup for developers in their first engineering role.",
    description: "An informal, welcoming meetup for developers less than two years into their first engineering job — lightning talks on things nobody tells you, plus structured networking.",
    coverImage: "https://images.unsplash.com/photo-1515169067868-5387ec356754?w=1200&q=80",
    categoryIds: ["c-career"], type: "meetup", format: "in-person", status: "published",
    startDate: daysFromNow(11), endDate: daysFromNow(11), timezone: "America/Chicago",
    venueName: "Capital Factory", venueAddress: "701 Brazos St", city: "Austin", country: "USA",
    price: 0, currency: "USD", capacity: 120, registeredCount: 44, organizerId: "org-1", speakerIds: [],
    featured: false,
    schedule: [{ id: "s1", time: "18:00", title: "Lightning Talks + Mixer" }],
    tags: ["career", "junior-developers"], createdAt: daysFromNow(-8),
  },
  {
    id: "ev-13", slug: "graphql-federation-webinar", title: "GraphQL Federation in Practice", tagline: "A technical webinar on federated schemas.",
    description: "How large orgs split GraphQL schemas across teams without breaking clients — subgraph ownership, schema checks in CI, and query planning performance.",
    coverImage: "https://images.unsplash.com/photo-1618044733300-9472054094ee?w=1200&q=80",
    categoryIds: ["c-web"], type: "webinar", format: "virtual", status: "completed",
    startDate: daysFromNow(-5), endDate: daysFromNow(-5), timezone: "America/New_York",
    virtualUrl: "https://stream.devevents.dev/graphql-federation-webinar", price: 0, currency: "USD",
    capacity: 500, registeredCount: 480, organizerId: "org-2", speakerIds: ["sp-1"], featured: false,
    schedule: [{ id: "s1", time: "11:00", title: "Subgraph Ownership at Scale", speakerIds: ["sp-1"] }],
    tags: ["graphql", "api"], createdAt: daysFromNow(-45),
  },
  {
    id: "ev-14", slug: "rust-systems-meetup", title: "Rust Systems Night", tagline: "Three lightning talks on Rust in production.",
    description: "A quarterly meetup for Rust engineers building systems software — this edition covers async runtimes, unsafe code auditing, and embedded targets.",
    coverImage: "https://images.unsplash.com/photo-1607799279861-4dd421887fb3?w=1200&q=80",
    categoryIds: ["c-cloud"], type: "meetup", format: "in-person", status: "published",
    startDate: daysFromNow(29), endDate: daysFromNow(29), timezone: "America/Toronto",
    venueName: "Toronto Public Library, Innovation Hub", venueAddress: "789 Yonge St", city: "Toronto", country: "Canada",
    price: 0, currency: "USD", capacity: 80, registeredCount: 33, organizerId: "org-5", speakerIds: [],
    featured: false,
    schedule: [{ id: "s1", time: "18:30", title: "Async Runtimes: Tokio vs async-std" }],
    tags: ["rust", "systems"], createdAt: daysFromNow(-6),
  },
];

// backfill relational counts
for (const c of categories) {
  c.eventCount = events.filter((e) => e.categoryIds.includes(c.id)).length;
}
for (const s of speakers) {
  s.eventIds = events.filter((e) => e.speakerIds.includes(s.id)).map((e) => e.id);
}
for (const o of organizers) {
  o.eventIds = events.filter((e) => e.organizerId === o.id).map((e) => e.id);
}

// ---------------------------------------------------------------------------
// Tickets, favorites, notifications (seeded for the demo developer account)
// ---------------------------------------------------------------------------

export const tickets: Ticket[] = [
  { id: "tk-1", code: "DEV-8G3K-2026", eventId: "ev-1", userId: "u-dev-1", status: "confirmed", tier: "General Admission", purchasedAt: daysFromNow(-30) },
  { id: "tk-2", code: "DEV-4N7Q-2026", eventId: "ev-3", userId: "u-dev-1", status: "confirmed", tier: "Hacker Pass", purchasedAt: daysFromNow(-14) },
  { id: "tk-3", code: "DEV-1Z9X-2026", eventId: "ev-6", userId: "u-dev-1", status: "confirmed", tier: "Free", purchasedAt: daysFromNow(-3) },
  { id: "tk-4", code: "DEV-6R2M-2026", eventId: "ev-13", userId: "u-dev-1", status: "checked-in", tier: "Free", purchasedAt: daysFromNow(-40) },
];

export const favoriteEventIds: Record<string, string[]> = {
  "u-dev-1": ["ev-1", "ev-2", "ev-4", "ev-8", "ev-11"],
};

export const notifications: NotificationItem[] = [
  { id: "n-1", userId: "u-dev-1", title: "Reminder: Payments Webinar starts in 2 days", message: "Designing APIs Developers Don't Hate kicks off soon — add it to your calendar.", read: false, type: "event", createdAt: daysFromNow(0) },
  { id: "n-2", userId: "u-dev-1", title: "Ticket confirmed", message: "Your Hacker Pass for Build Agents Hackathon is confirmed.", read: false, type: "ticket", createdAt: daysFromNow(-14) },
  { id: "n-3", userId: "u-dev-1", title: "New event from an organizer you follow", message: "CloudNative Collective just published Infra Summit 2026.", read: true, type: "organizer", createdAt: daysFromNow(-60) },
  { id: "n-4", userId: "u-dev-1", title: "Welcome to DevEvents", message: "Complete your profile to get better event recommendations.", read: true, type: "system", createdAt: daysFromNow(-220) },
];

export const attendeesByEvent: Record<string, Attendee[]> = {
  "ev-1": [
    { ticketId: "tk-1", userId: "u-dev-1", name: "Maya Chen", email: "developer@devevents.dev", image: "https://i.pravatar.cc/150?img=47", status: "confirmed", registeredAt: daysFromNow(-30) },
    { ticketId: "tk-x1", userId: "u-x1", name: "Grace Liu", email: "grace.liu@example.com", image: "https://i.pravatar.cc/150?img=21", status: "confirmed", registeredAt: daysFromNow(-28) },
    { ticketId: "tk-x2", userId: "u-x2", name: "Ben Ortiz", email: "ben.ortiz@example.com", image: "https://i.pravatar.cc/150?img=22", status: "pending", registeredAt: daysFromNow(-20) },
    { ticketId: "tk-x3", userId: "u-x3", name: "Farah Idris", email: "farah.idris@example.com", image: "https://i.pravatar.cc/150?img=24", status: "confirmed", registeredAt: daysFromNow(-19) },
    { ticketId: "tk-x4", userId: "u-x4", name: "Noah Kim", email: "noah.kim@example.com", image: "https://i.pravatar.cc/150?img=26", status: "cancelled", registeredAt: daysFromNow(-15) },
  ],
  "ev-12": [
    { ticketId: "tk-y1", userId: "u-y1", name: "Ivy Zhang", email: "ivy.zhang@example.com", image: "https://i.pravatar.cc/150?img=28", status: "confirmed", registeredAt: daysFromNow(-6) },
    { ticketId: "tk-y2", userId: "u-y2", name: "Diego Fuentes", email: "diego.fuentes@example.com", image: "https://i.pravatar.cc/150?img=29", status: "confirmed", registeredAt: daysFromNow(-4) },
  ],
};

// ---------------------------------------------------------------------------
// Blog
// ---------------------------------------------------------------------------

export const blogPosts: BlogPost[] = [
  {
    id: "b-1", slug: "state-of-developer-events-2026", title: "The State of Developer Events, 2026",
    excerpt: "Attendance is up, formats are shifting hybrid, and the events that win are the ones that respect your time.",
    content: `Attendance across developer conferences and meetups climbed again this year, but the shape of the events themselves has changed dramatically.

## The hybrid shift is real — and it's here to stay

Three years ago, "hybrid" meant a bad Zoom call projected onto a wall while the in-person crowd ignored it. In 2026, the best events have figured out that remote and in-person are genuinely different products that need to be designed separately.

The conferences winning on both dimensions share a few traits:

- **Dedicated remote hosts** who run a parallel track in the chat, surface questions, and keep remote attendees from feeling like they're watching a stream
- **Async content drops** in the days before the event so attendees arrive with shared context
- **Post-event access** to recordings within 24 hours, not 6 weeks

## What the numbers say

Attendance at in-person events is up roughly 18% year-over-year, but the average event duration has dropped. Three-day conferences are giving way to tight one-day formats. Attendees are more selective about where they spend their time — and their travel budget.

Workshops and hackathons are growing faster than traditional talk-track conferences. People want to *make* something, not just listen.

## The events that are struggling

Single-track conferences with no hallway time built in. Events where the schedule is so packed there's no room to breathe. Organizers who treat networking as an afterthought rather than a primary deliverable.

If your event's value proposition is "listen to speakers," you're competing with YouTube. If your value proposition is "meet the people building things you care about," you have something YouTube can't replicate.

## What this means for 2027

Expect more city-specific micro-events — 100 to 300 person gatherings focused on a tight topic — instead of the mega-conferences trying to serve everyone. The tools for running these are getting dramatically cheaper. The barrier to entry for a well-run local event is lower than it's ever been.`,
    coverImage: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&q=80",
    authorName: "Priya Natarajan", authorImage: "https://i.pravatar.cc/150?img=32",
    publishedAt: daysFromNow(-12), tags: ["industry", "trends"], readTimeMinutes: 6,
  },
  {
    id: "b-2", slug: "how-to-pick-your-next-conference", title: "How to Pick Your Next Conference",
    excerpt: "A framework for deciding which of the fifty conference emails in your inbox is actually worth the flight.",
    content: `Not every conference is worth your PTO. Here's the framework I use before requesting budget — and before saying yes to speaking invitations.

## Start with the speaker lineup

The single best signal for a conference's quality is who they've gotten to speak in previous years. Not the keynotes — the sessions. Look at the 10:30am Tuesday slot on day two. Who's talking? About what? If you can't find those names anywhere else in the community, that's a yellow flag.

Great conferences attract speakers who are actively building things. They don't recycle the same rotation of professional speakers every year.

## Check the hallway track

Sounds abstract, but it's actually measurable. Look at the schedule:

- How much unstructured time is built in?
- Are there dedicated networking sessions, or just "coffee breaks"?
- Is there a Slack/Discord for attendees before the event?

Events that treat networking as a byproduct tend to underprepare for it. Events that treat it as a core deliverable will have a channel for it, an app for it, structured activities for it.

## The budget math

Before you pitch your manager on a $2,000 flight-and-hotel conference, ask yourself what you'd need to come back with to justify it. Then ask whether attending virtually (or watching the recordings) would get you 80% of that for free.

The 20% you can't get from recordings is the hallway track. If a conference doesn't have a good one, the virtual pass is probably the right call.

## My current shortlist criteria

1. **I know at least 3 people who are going** — or the speaker lineup is so strong I'll leave with 3 new ones
2. **The topic is narrow enough** that I'm not choosing between 6 simultaneous tracks I care about
3. **The organizer has a reputation** I can verify — past attendees I can ask, previous years' recordings I can watch
4. **It's not the same week as a major deadline** — conferences are useless if your brain is somewhere else`,
    coverImage: "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=1200&q=80",
    authorName: "Theo Alavaro", authorImage: "https://i.pravatar.cc/150?img=12",
    publishedAt: daysFromNow(-25), tags: ["guide", "career"], readTimeMinutes: 5,
  },
  {
    id: "b-3", slug: "running-a-hackathon-that-doesnt-suck", title: "Running a Hackathon That Doesn't Suck",
    excerpt: "Lessons from organizing eight hackathons, including the three things that ruin them every time.",
    content: `The biggest predictor of a good hackathon isn't the prize pool. It's the quality of the problem statements — and most organizers get this completely wrong.

## The three things that ruin hackathons

**1. Vague problem statements**

"Build something that helps people" is not a problem statement. It's an invitation to spend the first four hours arguing about what to build instead of building.

The best problem statements have constraints. Not because constraints limit creativity — because they focus it. "Build a tool that helps a solo founder understand their MRR without connecting to Stripe" is infinitely more generative than "build a fintech tool."

**2. Prizes that attract the wrong participants**

If your first prize is $10,000 in cash, you will attract teams who are optimizing for winning prizes, not for building useful things. The best hackathons I've run had prizes that were tools, credits, or access — things that only matter to people who want to keep building.

**3. No time for sleep**

48-hour hackathons that run continuously produce worse work than 24-hour hackathons with a mandatory 6-hour break. People make bad decisions when they're exhausted. More importantly, they make bad *demos* — and a bad demo kills an otherwise good project.

## What actually works

### Pre-event preparation

Send problem statements a week early. Let teams think before they arrive. The "no preparation" rule is theater — experienced teams will have done prep anyway, and new teams will be disadvantaged.

### Team formation

Have a structured team formation session at the start. Don't just tell people to "find teammates." Facilitating this well is a skill, and it's worth putting effort into.

### Mentors, not judges

The best mentor-to-team ratio I've found is 1:4. Mentors should be available throughout the event, not just at the end. The best ones are builders themselves — they can look at a half-built thing and suggest what to cut to make the demo land.

## The format I'd run again

- Friday 6pm: Problem statements released, teams formed, kickoff dinner
- Saturday 8am–10pm: Build time, mentors available all day
- Saturday 10pm–6am: Optional. Venue stays open, but teams are encouraged to go home.
- Sunday 8am: Resume, 4 hours of build time left
- Sunday noon: Demos begin`,
    coverImage: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=1200&q=80",
    authorName: "Aiko Tanaka", authorImage: "https://i.pravatar.cc/300?img=25",
    publishedAt: daysFromNow(-40), tags: ["organizing", "hackathons"], readTimeMinutes: 8,
  },
  {
    id: "b-4", slug: "speaking-at-your-first-conference", title: "Speaking at Your First Conference",
    excerpt: "The talk that got accepted, the slides that worked, and everything I'd do differently.",
    content: `I submitted eleven CFPs before one got accepted. Here's what changed between submission one and submission eleven.

## What I got wrong in the first ten

My early CFP submissions had the same problem: they were about what *I* wanted to talk about, not what the *audience* would get from it.

"How I built X" is not a talk. It's a blog post. The question a CFP reviewer is asking is: **what will attendees leave knowing that they didn't know when they arrived?**

## The submission that got accepted

The talk that finally got accepted was titled "Why your database migrations are lying to you." The proposal included:

- A specific problem (migration files that pass CI but break in production)
- The exact mechanism causing it (differences between test and production database state)
- Three concrete techniques the audience could apply the following week
- A one-line thesis: "A migration that doesn't account for production data isn't really tested"

Notice what's not in that description: anything about me. My background, my company, my stack. Irrelevant to the reviewer.

## Preparing the actual talk

Once accepted, I made the mistake of trying to cover everything I knew about the topic. My first draft was 80 slides for a 40-minute slot. Here's what I cut:

- Everything the audience already knew (assumed too little)
- Everything that required more than 30 seconds of context to explain (too deep)
- The history of how database migrations evolved (interesting to me, not useful to them)

What remained was one clear narrative: here's the thing that bites you, here's why it happens, here's how to fix it.

## The day-of advice nobody gives you

**Practice the first 60 seconds more than anything else.** If you land the opening, the rest flows. If you stumble in the first minute, you spend the whole talk trying to recover your confidence.

**Look at the back of the room, not the front.** People in the front rows are already engaged. The people in the back are the skeptics. Win them and you've won the room.

**Pause after your main point.** Speakers rush through the important sentence because they're nervous. The audience needs a moment to let it land. Count to three in your head after you say the thing you most want people to remember.`,
    coverImage: "https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=1200&q=80",
    authorName: "Lucia Ferrari", authorImage: "https://i.pravatar.cc/300?img=9",
    publishedAt: daysFromNow(-55), tags: ["speaking", "career"], readTimeMinutes: 7,
  },
];

// ---------------------------------------------------------------------------
// Query helpers
// ---------------------------------------------------------------------------

export function getEventBySlug(slug: string) {
  return events.find((e) => e.slug === slug);
}

export function getCategoryBySlug(slug: string) {
  return categories.find((c) => c.slug === slug);
}

export function getSpeakerBySlug(slug: string) {
  return speakers.find((s) => s.slug === slug);
}

export function getOrganizerBySlug(slug: string) {
  return organizers.find((o) => o.slug === slug);
}

export function getBlogPostBySlug(slug: string) {
  return blogPosts.find((b) => b.slug === slug);
}

export function getUserByEmail(email: string) {
  return users.find((u) => u.email.toLowerCase() === email.toLowerCase());
}

export function getUserById(id: string) {
  return users.find((u) => u.id === id);
}

export function isUpcoming(event: Event) {
  return new Date(event.startDate).getTime() >= Date.now();
}

export function getOrganizerByOwnerId(userId: string) {
  return organizers.find((o) => o.ownerId === userId);
}

export function slugify(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function getOrCreateOrganizerProfile(userId: string, name: string) {
  const existing = getOrganizerByOwnerId(userId);
  if (existing) return existing;

  let slug = slugify(name);
  if (organizers.some((o) => o.slug === slug)) slug = `${slug}-${userId.slice(-4)}`;

  const organizer: Organizer = {
    id: `org-${Date.now()}`,
    slug,
    name,
    description: "New organizer on DevEvents.",
    logo: `https://api.dicebear.com/9.x/shapes/svg?seed=${encodeURIComponent(slug)}&backgroundColor=0a0b0d`,
    memberSince: new Date().toISOString(),
    eventIds: [],
    verified: false,
    ownerId: userId,
  };
  organizers.push(organizer);
  return organizer;
}
