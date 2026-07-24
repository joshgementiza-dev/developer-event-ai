import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getUserById } from "@/lib/db/data";

export default async function OAuthRegisterCheckPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next = "/dashboard" } = await searchParams;
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  const user = await getUserById(session.user.id);
  if (!user) redirect("/login");

  // If the account was created within the last 30 seconds it's a genuinely new sign-up.
  const ageMs = Date.now() - new Date(user.createdAt).getTime();
  if (ageMs < 30_000) {
    redirect(next);
  }

  // Existing account tried to register via OAuth — bounce back with error flag.
  redirect(`/register?oauth_error=already_exists`);
}
