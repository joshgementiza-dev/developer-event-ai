import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Bell } from "lucide-react";
import { auth } from "@/lib/auth";
import { getNotificationsByUserId } from "@/lib/db/data";
import { NotificationList } from "@/components/dashboard/notification-list";
import { EmptyState } from "@/components/shared/empty-state";

export const metadata: Metadata = { title: "Notifications" };

export default async function NotificationsPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const myNotifications = await getNotificationsByUserId(session.user.id);

  return (
    <div>
      <h1 className="font-display text-2xl font-medium tracking-tight">Notifications</h1>
      <p className="mt-1 text-sm text-muted-foreground">Ticket confirmations, reminders, and updates.</p>

      <div className="mt-6">
        {myNotifications.length > 0 ? (
          <NotificationList notifications={myNotifications} />
        ) : (
          <EmptyState icon={Bell} title="You're all caught up" description="No notifications right now." />
        )}
      </div>
    </div>
  );
}
