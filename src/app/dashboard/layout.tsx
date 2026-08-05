import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import type { SidebarNavItem } from "@/components/dashboard/sidebar-nav";
import { auth } from "@/lib/auth";
import { getUnreadCount } from "@/lib/db/data";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  const unread = session?.user ? await getUnreadCount(session.user.id) : 0;

  const items: SidebarNavItem[] = [
    {
      href: "/dashboard",
      label: "Overview",
      icon: "LayoutDashboard",
      exact: true,
    },
    { href: "/dashboard/favorites", label: "Favorites", icon: "Heart" },
    { href: "/dashboard/tickets", label: "Tickets", icon: "Ticket" },
    {
      href: "/dashboard/notifications",
      label: "Notifications",
      icon: "Bell",
      badge: unread || undefined,
    },
    { href: "/dashboard/profile", label: "Profile", icon: "User" },
  ];

  if (session?.user?.organizerStatus === "none") {
    items.push({
      href: "/dashboard/organizer-application",
      label: "Apply as organizer",
      icon: "ShieldPlus",
    });
  } else if (session?.user?.organizerStatus === "pending") {
    items.push({
      href: "/dashboard/organizer-application",
      label: "Application pending",
      icon: "ShieldPlus",
    });
  } else if (session?.user?.organizerStatus === "rejected") {
    items.push({
      href: "/dashboard/organizer-application",
      label: "Reapply as organizer",
      icon: "ShieldPlus",
    });
  }

  return (
    <DashboardShell items={items} eyebrow="Developer dashboard">
      {children}
    </DashboardShell>
  );
}
