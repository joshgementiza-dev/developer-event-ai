"use client";

import { GithubIcon, GoogleIcon } from "@/components/shared/brand-icons";
import { Button } from "@/components/ui/button";
import { signIn } from "next-auth/react";
import { toast } from "sonner";

interface OAuthButtonsProps {
  googleEnabled?: boolean;
  githubEnabled?: boolean;
  callbackUrl?: string;
  mode?: "login" | "register";
}

export function OAuthButtons({
  googleEnabled,
  githubEnabled,
  callbackUrl = "/dashboard",
  mode = "login",
}: OAuthButtonsProps) {
  function resolvedCallbackUrl(provider: string) {
    if (mode === "register") {
      return `/auth/oauth-register-check?provider=${provider}&next=${encodeURIComponent(callbackUrl)}`;
    }
    return callbackUrl;
  }

  function stampIntent() {
    if (mode === "register") {
      document.cookie =
        "oauth_intent=register; path=/; max-age=300; SameSite=Lax";
    } else {
      // Clear any stale register intent so login is never blocked
      document.cookie = "oauth_intent=; path=/; max-age=0; SameSite=Lax";
    }
  }

  function handleGoogle() {
    if (googleEnabled) {
      stampIntent();
      signIn("google", { callbackUrl: resolvedCallbackUrl("google") });
    } else {
      toast("Google isn't configured yet", {
        description:
          "Set AUTH_GOOGLE_ID/SECRET in .env to enable it. Use email + password for now.",
      });
    }
  }

  function handleGitHub() {
    if (githubEnabled) {
      stampIntent();
      signIn("github", { callbackUrl: resolvedCallbackUrl("github") });
    } else {
      toast("GitHub isn't configured yet", {
        description:
          "Set AUTH_GITHUB_ID/SECRET in .env to enable it. Use email + password for now.",
      });
    }
  }

  return (
    <div className="grid grid-cols-2 gap-3">
      <Button
        variant="outline"
        type="button"
        className="gap-2"
        onClick={handleGoogle}
      >
        <GoogleIcon className="h-4 w-4" /> Google
      </Button>
      <Button
        variant="outline"
        type="button"
        className="gap-2"
        onClick={handleGitHub}
      >
        <GithubIcon className="h-4 w-4" /> GitHub
      </Button>
    </div>
  );
}
