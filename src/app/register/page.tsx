import { AuthShell } from "@/components/auth/auth-shell";
import { OAuthButtons } from "@/components/auth/oauth-buttons";
import { RegisterForm } from "@/components/auth/register-form";
import { Separator } from "@/components/ui/separator";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Create your account",
};

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{
    callbackUrl?: string;
    role?: string;
    oauth_error?: string;
  }>;
}) {
  const { callbackUrl, role, oauth_error } = await searchParams;
  const isOrganizerIntent = role === "organizer";
  const googleEnabled = !!(
    process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET
  );
  const githubEnabled = !!(
    process.env.AUTH_GITHUB_ID && process.env.AUTH_GITHUB_SECRET
  );
  const oauthCallback =
    callbackUrl ??
    (isOrganizerIntent ? "/dashboard/organizer-application" : "/dashboard");

  return (
    <AuthShell
      title={
        isOrganizerIntent
          ? "Create your account to apply as an organizer"
          : "Create your account"
      }
      subtitle={
        isOrganizerIntent
          ? "Sign up first, then apply for organizer access from your dashboard."
          : "Join to save events, claim tickets, and follow organizers."
      }
    >
      <OAuthButtons
        googleEnabled={googleEnabled}
        githubEnabled={githubEnabled}
        callbackUrl={oauthCallback}
        mode="register"
      />

      <div className="my-6 flex items-center gap-3">
        <Separator className="flex-1" />
        <span className="font-mono-code text-xs text-muted-foreground">OR</span>
        <Separator className="flex-1" />
      </div>
      <RegisterForm
        callbackUrl={
          callbackUrl ??
          (isOrganizerIntent
            ? "/dashboard/organizer-application"
            : "/dashboard")
        }
        oauthError={
          oauth_error === "already_exists" ? "already_exists" : undefined
        }
      />
    </AuthShell>
  );
}
