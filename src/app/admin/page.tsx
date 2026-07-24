import type { Metadata } from "next";
import { Users, CalendarDays, ShieldCheck, Tags } from "lucide-react";
import { getAllUsers, getAllEvents, getAllCategories } from "@/lib/db/data";
import { StatCard } from "@/components/dashboard/stat-card";

export const metadata: Metadata = { title: "Admin overview" };

export default async function AdminOverviewPage() {
  const [users, events, categories] = await Promise.all([
    getAllUsers(),
    getAllEvents(),
    getAllCategories(),
  ]);

  const pending = users.filter((u) => u.organizerStatus === "pending").length;
  const published = events.filter((e) => e.status === "published").length;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-medium tracking-tight">Admin overview</h1>
        <p className="mt-1 text-sm text-muted-foreground">Platform-wide stats and moderation queue.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Users" value={users.length} icon={Users} />
        <StatCard label="Published events" value={published} icon={CalendarDays} hint={`${events.length} total`} />
        <StatCard label="Pending approvals" value={pending} icon={ShieldCheck} />
        <StatCard label="Categories" value={categories.length} icon={Tags} />
      </div>
    </div>
  );
}
