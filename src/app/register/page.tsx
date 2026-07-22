import type { Metadata } from "next";
import { Separator } from "@/components/ui/separator";
import { AuthShell } from "@/components/auth/auth-shell";
import { RegisterForm } from "@/components/auth/register-form";
import { OAuthButtons } from "@/components/auth/oauth-buttons";

export const metadata: Metadata = {
  title: "Create your account",
};

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string; role?: string }>;
}) {
  const { callbackUrl, role } = await searchParams;
  const isOrganizerIntent = role === "organizer";

  return (
    <AuthShell
      title={isOrganizerIntent ? "Create your account to apply as an organizer" : "Create your account"}
      subtitle={
        isOrganizerIntent
          ? "Sign up first, then apply for organizer access from your dashboard."
          : "Join to save events, claim tickets, and follow organizers."
      }
    >
      <OAuthButtons />
      <div className="my-6 flex items-center gap-3">
        <Separator className="flex-1" />
        <span className="font-mono-code text-xs text-muted-foreground">OR</span>
        <Separator className="flex-1" />
      </div>
      <RegisterForm callbackUrl={callbackUrl ?? (isOrganizerIntent ? "/dashboard/organizer-application" : "/dashboard")} />
    </AuthShell>
  );
}
