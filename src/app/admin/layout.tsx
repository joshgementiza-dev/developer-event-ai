import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getAllUsers } from "@/lib/db/data";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import type { SidebarNavItem } from "@/components/dashboard/sidebar-nav";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (session.user.role !== "admin") redirect("/dashboard");

  const users = await getAllUsers();
  const pendingApprovals = users.filter((u) => u.organizerStatus === "pending").length;

  const items: SidebarNavItem[] = [
    { href: "/admin", label: "Overview", icon: "LayoutDashboard", exact: true },
    { href: "/admin/users", label: "Users", icon: "Users" },
    { href: "/admin/events", label: "Events", icon: "CalendarDays" },
    { href: "/admin/organizers", label: "Organizer approval", icon: "ShieldCheck", badge: pendingApprovals || undefined },
    { href: "/admin/categories", label: "Categories", icon: "Tags" },
    { href: "/admin/blog", label: "Blog", icon: "FileText" },
  ];

  return (
    <DashboardShell items={items} eyebrow="Admin console">
      {children}
    </DashboardShell>
  );
}
