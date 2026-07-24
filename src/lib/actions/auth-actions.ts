"use server";

import { AuthError } from "next-auth";
import { signIn, signOut } from "@/lib/auth";
import { registerUser } from "@/lib/mock-auth-store";
import { getUserByEmail } from "@/lib/db/data";

export async function signOutAction() {
  await signOut({ redirectTo: "/" });
}

export interface AuthFormState {
  error?: string;
  errorCode?: "not-registered" | "already-registered";
}

export async function loginAction(
  _prevState: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const callbackUrl = String(formData.get("callbackUrl") ?? "/dashboard");

  const existing = await getUserByEmail(email);
  if (!existing) {
    return {
      error: "No account found with that email. Please register first.",
      errorCode: "not-registered",
    };
  }

  try {
    await signIn("credentials", {
      email,
      password,
      redirectTo: callbackUrl,
    });
    return {};
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "Incorrect password. Please try again." };
    }
    throw error;
  }
}

export async function registerAction(
  _prevState: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const callbackUrl = String(formData.get("callbackUrl") ?? "/dashboard");

  if (!name || !email || password.length < 8) {
    return { error: "Fill in your name, email, and a password of at least 8 characters." };
  }

  const result = await registerUser({ name, email, password });
  if ("error" in result) {
    return {
      error: "An account with that email already exists. Please log in instead.",
      errorCode: "already-registered",
    };
  }

  try {
    await signIn("credentials", { email, password, redirectTo: callbackUrl });
    return {};
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "Account created — please log in." };
    }
    throw error;
  }
}
