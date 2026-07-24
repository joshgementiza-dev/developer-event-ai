import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getUserById } from "@/lib/db/data";
import { ProfileForm } from "@/components/dashboard/profile-form";

export const metadata: Metadata = { title: "Profile" };

export default async function ProfilePage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const user = await getUserById(session.user.id);
  if (!user) redirect("/login");

  return (
    <div>
      <h1 className="font-display text-2xl font-medium tracking-tight">Profile</h1>
      <p className="mt-1 text-sm text-muted-foreground">Update how you appear to other developers.</p>

      <div className="mt-6">
        <ProfileForm user={user} />
      </div>
    </div>
  );
}
