import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getOrCreateOrganizerProfile } from "@/lib/db/data";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import type { SidebarNavItem } from "@/components/dashboard/sidebar-nav";

const items: SidebarNavItem[] = [
  { href: "/organizer", label: "Overview", icon: "LayoutDashboard", exact: true },
  { href: "/organizer/events", label: "My events", icon: "ListChecks" },
  { href: "/organizer/events/new", label: "Create event", icon: "CalendarPlus" },
  { href: "/organizer/attendees", label: "Attendees", icon: "Users" },
];

export default async function OrganizerLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (session.user.role !== "organizer" && session.user.role !== "admin") {
    redirect("/dashboard");
  }

  await getOrCreateOrganizerProfile(session.user.id, session.user.name ?? "Organizer");

  return (
    <DashboardShell items={items} eyebrow="Organizer console">
      {children}
    </DashboardShell>
  );
}
