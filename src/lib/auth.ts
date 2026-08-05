import bcrypt from "bcryptjs";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import GitHub from "next-auth/providers/github";
import Google from "next-auth/providers/google";
import { cookies } from "next/headers";
import { authConfig } from "./auth.config";
import { createUser, getUserByEmail, getUserPasswordHash } from "./db/data";

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      authorize: async (credentials) => {
        const email = credentials?.email as string | undefined;
        const password = credentials?.password as string | undefined;
        if (!email || !password) return null;

        const user = await getUserByEmail(email);
        if (!user) return null;

        const hash = await getUserPasswordHash(email);
        if (!hash) return null;
        const valid = await bcrypt.compare(password, hash);
        if (!valid) return null;

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          image: user.image,
          role: user.role,
          organizerStatus: user.organizerStatus,
        };
      },
    }),
    ...(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET
      ? [
          Google({
            clientId: process.env.AUTH_GOOGLE_ID,
            clientSecret: process.env.AUTH_GOOGLE_SECRET,
          }),
        ]
      : []),
    ...(process.env.AUTH_GITHUB_ID && process.env.AUTH_GITHUB_SECRET
      ? [
          GitHub({
            clientId: process.env.AUTH_GITHUB_ID,
            clientSecret: process.env.AUTH_GITHUB_SECRET,
          }),
        ]
      : []),
  ],
  callbacks: {
    ...authConfig.callbacks,
    async signIn({ user, account }) {
      if (account?.provider === "credentials") return true;
      if (!user.email) return false;

      const existing = await getUserByEmail(user.email);

      if (!existing) {
        // New user — create account and allow sign-in
        const image =
          user.image ??
          `https://api.dicebear.com/9.x/glass/svg?seed=${encodeURIComponent(user.email)}`;
        await createUser({
          name: user.name ?? "User",
          email: user.email,
          image,
        });
        return true;
      }

      // Existing user — if they came from the register page, block sign-in entirely
      // and redirect back with an error. Returning a string URL prevents session creation.
      const cookieStore = await cookies();
      const intent = cookieStore.get("oauth_intent")?.value;
      if (intent === "register") {
        return "/register?oauth_error=already_exists";
      }

      return true;
    },
    async jwt({ token, user, account }) {
      // Credentials: user from authorize() already has role/organizerStatus
      if (user && account?.provider === "credentials") {
        token.id = user.id!;
        token.role = (user as any).role;
        token.organizerStatus = (user as any).organizerStatus;
        return token;
      }
      // OAuth first sign-in: fetch DB user (upserted in signIn callback above)
      if (user && account && account.provider !== "credentials") {
        const dbUser = await getUserByEmail(user.email!);
        if (dbUser) {
          token.id = dbUser.id;
          token.role = dbUser.role;
          token.organizerStatus = dbUser.organizerStatus;
        }
        return token;
      }
      return token;
    },
  },
});
