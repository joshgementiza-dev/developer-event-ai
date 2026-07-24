import bcrypt from "bcryptjs";
import { getUserByEmail, createUser } from "./db/data";
import type { User } from "@/types";
export { DEMO_PASSWORD } from "./demo-password";

export const findUserByEmail = getUserByEmail;

export async function verifyPassword(email: string, password: string): Promise<boolean> {
  const { getUserPasswordHash } = await import("./db/data");
  const hash = await getUserPasswordHash(email);
  if (!hash) return false;
  return bcrypt.compare(password, hash);
}

export async function registerUser(input: {
  name: string;
  email: string;
  password: string;
}): Promise<User | { error: string }> {
  const existing = await getUserByEmail(input.email);
  if (existing) return { error: "An account with that email already exists." };

  const passwordHash = await bcrypt.hash(input.password, 10);
  const image = `https://api.dicebear.com/9.x/glass/svg?seed=${encodeURIComponent(input.email)}`;
  return createUser({ name: input.name, email: input.email, passwordHash, image });
}
