"use client";

import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { GoogleIcon, GithubIcon } from "@/components/shared/brand-icons";

export function OAuthButtons() {
  function notConfigured(provider: string) {
    toast(`${provider} isn't configured yet`, {
      description: "Set AUTH_" + provider.toUpperCase() + "_ID/SECRET in .env.local to enable it. Use email + password for now.",
    });
  }

  return (
    <div className="grid grid-cols-2 gap-3">
      <Button variant="outline" type="button" className="gap-2" onClick={() => notConfigured("Google")}>
        <GoogleIcon className="h-4 w-4" /> Google
      </Button>
      <Button variant="outline" type="button" className="gap-2" onClick={() => notConfigured("GitHub")}>
        <GithubIcon className="h-4 w-4" /> GitHub
      </Button>
    </div>
  );
}
