import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getUserById } from "@/lib/db/data";
import { SignOutAndRedirect } from "./sign-out-and-redirect";

export default async function OAuthRegisterCheckPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next = "/dashboard" } = await searchParams;
  const session = await auth();

  if (!session?.user?.id) redirect("/login");

  const user = await getUserById(session.user.id);
  if (!user) redirect("/login");

  // Accounts created within the last 30 seconds are genuinely new sign-ups.
  const ageMs = Date.now() - new Date(user.createdAt).getTime();
  if (ageMs < 30_000) redirect(next);

  // Existing account used OAuth on the register page — sign out first so the
  // user is not left authenticated, then the register page shows the error toast.
  return <SignOutAndRedirect />;
}
