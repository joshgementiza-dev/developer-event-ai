import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ShieldCheck, Clock, XCircle } from "lucide-react";
import { auth } from "@/lib/auth";
import { OrganizerApplicationForm } from "@/components/dashboard/organizer-application-form";

export const metadata: Metadata = { title: "Apply as organizer" };

export default async function OrganizerApplicationPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  return (
    <div>
      <h1 className="font-display text-2xl font-medium tracking-tight">Apply as organizer</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Organizers can publish events and manage attendees. Applications are reviewed by an admin.
      </p>

      <div className="mt-6">
        {session.user.organizerStatus === "pending" ? (
          <p className="flex max-w-lg items-center gap-2.5 rounded-lg border border-border bg-card p-4 text-sm text-muted-foreground">
            <Clock className="h-4 w-4 shrink-0 text-primary" />
            Your application is pending review.
          </p>
        ) : session.user.organizerStatus === "approved" ? (
          <p className="flex max-w-lg items-center gap-2.5 rounded-lg border border-primary/30 bg-primary/5 p-4 text-sm text-primary">
            <ShieldCheck className="h-4 w-4 shrink-0" />
            You&apos;re an approved organizer.
          </p>
        ) : (
          <>
            {session.user.organizerStatus === "rejected" && (
              <p className="mb-6 flex max-w-lg items-center gap-2.5 rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
                <XCircle className="h-4 w-4 shrink-0" />
                Your previous application was not approved. You&apos;re welcome to reapply below.
              </p>
            )}
            <OrganizerApplicationForm />
          </>
        )}
      </div>
    </div>
  );
}
