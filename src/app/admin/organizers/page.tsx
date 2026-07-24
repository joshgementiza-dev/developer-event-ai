import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { auth } from "@/lib/auth";
import { getAllUsers } from "@/lib/db/data";
import { formatDateShort } from "@/lib/format";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { OrganizerApprovalActions } from "@/components/admin/organizer-approval-actions";
import { EmptyState } from "@/components/shared/empty-state";

export const metadata: Metadata = { title: "Organizer approval" };

export default async function AdminOrganizersPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const users = await getAllUsers();
  const pending = users.filter((u) => u.organizerStatus === "pending");
  const resolved = users.filter((u) => u.organizerStatus === "approved" || u.organizerStatus === "rejected");

  return (
    <div className="space-y-10">
      <div>
        <h1 className="font-display text-2xl font-medium tracking-tight">Organizer approval</h1>
        <p className="mt-1 text-sm text-muted-foreground">Review developers requesting organizer access.</p>
      </div>

      <section>
        <h2 className="font-display text-lg font-medium">Pending ({pending.length})</h2>
        <div className="mt-4 space-y-3">
          {pending.length > 0 ? (
            pending.map((user) => (
              <div key={user.id} className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-border bg-card p-4">
                <div className="flex items-center gap-3">
                  <Avatar className="h-9 w-9">
                    <AvatarImage src={user.image} alt={user.name} />
                    <AvatarFallback className="text-xs">{user.name.slice(0, 2).toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium">{user.name}</p>
                    <p className="font-mono-code text-xs text-muted-foreground">{user.email}</p>
                  </div>
                </div>
                <OrganizerApprovalActions userId={user.id} name={user.name} />
              </div>
            ))
          ) : (
            <EmptyState icon={ShieldCheck} title="No pending applications" />
          )}
        </div>
      </section>

      {resolved.length > 0 && (
        <section>
          <h2 className="font-display text-lg font-medium">History</h2>
          <div className="mt-4 space-y-2">
            {resolved.map((user) => (
              <div key={user.id} className="flex items-center justify-between rounded-lg border border-border p-3">
                <div className="flex items-center gap-3">
                  <Avatar className="h-7 w-7">
                    <AvatarImage src={user.image} alt={user.name} />
                    <AvatarFallback className="text-[10px]">{user.name.slice(0, 2).toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <p className="text-sm">{user.name}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-mono-code text-xs text-muted-foreground">{formatDateShort(user.createdAt)}</span>
                  <Badge
                    variant="outline"
                    className={
                      user.organizerStatus === "approved"
                        ? "bg-primary/15 text-primary border-primary/30"
                        : "bg-destructive/10 text-destructive border-destructive/30"
                    }
                  >
                    {user.organizerStatus}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
