import { users } from "@/lib/mock-data";
import type { User } from "@/types";

/**
 * In-memory auth store layered on top of the mock data module.
 *
 * There is no real database wired up yet, so registrations made through
 * the UI live only for the lifetime of the dev server process (they reset
 * on restart/redeploy). Every seeded account plus any account registered
 * through /register shares one demo password so the credentials flow is
 * easy to try end to end. Swap this file for real MongoDB/bcrypt lookups
 * once MONGODB_URI is configured — the shapes here match src/lib/db/models.
 */
export const DEMO_PASSWORD = "devevents123";

const registeredPasswords = new Map<string, string>();

export function findUserByEmail(email: string): User | undefined {
  return users.find((u) => u.email.toLowerCase() === email.toLowerCase());
}

export function verifyPassword(email: string, password: string): boolean {
  const custom = registeredPasswords.get(email.toLowerCase());
  if (custom) return custom === password;
  return password === DEMO_PASSWORD;
}

export function registerUser(input: {
  name: string;
  email: string;
  password: string;
}): User | { error: string } {
  if (findUserByEmail(input.email)) {
    return { error: "An account with that email already exists." };
  }
  const user: User = {
    id: `u-${Date.now()}`,
    name: input.name,
    email: input.email,
    role: "developer",
    organizerStatus: "none",
    image: `https://api.dicebear.com/9.x/glass/svg?seed=${encodeURIComponent(input.email)}`,
    createdAt: new Date().toISOString(),
  };
  users.push(user);
  registeredPasswords.set(input.email.toLowerCase(), input.password);
  return user;
}
