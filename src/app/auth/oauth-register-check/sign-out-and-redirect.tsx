"use client";

import { useEffect } from "react";
import { signOut } from "next-auth/react";

export function SignOutAndRedirect() {
  useEffect(() => {
    signOut({ callbackUrl: "/register?oauth_error=already_exists" });
  }, []);

  return null;
}
