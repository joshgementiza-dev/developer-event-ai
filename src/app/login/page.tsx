import type { Metadata } from "next";
import { Separator } from "@/components/ui/separator";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";
import { OAuthButtons } from "@/components/auth/oauth-buttons";
import { DemoAccounts } from "@/components/auth/demo-accounts";

export const metadata: Metadata = {
  title: "Log in",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>;
}) {
  const { callbackUrl } = await searchParams;
  const googleEnabled = !!(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET);
  const githubEnabled = !!(process.env.AUTH_GITHUB_ID && process.env.AUTH_GITHUB_SECRET);

  return (
    <AuthShell title="Welcome back" subtitle="Log in to manage your tickets, favorites, and events.">
      <OAuthButtons googleEnabled={googleEnabled} githubEnabled={githubEnabled} callbackUrl={callbackUrl ?? "/dashboard"} />
      <div className="my-6 flex items-center gap-3">
        <Separator className="flex-1" />
        <span className="font-mono-code text-xs text-muted-foreground">OR</span>
        <Separator className="flex-1" />
      </div>
      <LoginForm callbackUrl={callbackUrl ?? "/dashboard"} />
      <DemoAccounts />
    </AuthShell>
  );
}
