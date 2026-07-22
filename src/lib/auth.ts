import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { findUserByEmail, verifyPassword } from "@/lib/mock-auth-store";

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
  },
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

        const user = findUserByEmail(email);
        if (!user) return null;
        if (!verifyPassword(email, password)) return null;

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
    // Google and GitHub are wired for the UI (see /login) but not yet
    // active — set AUTH_GOOGLE_ID/SECRET and AUTH_GITHUB_ID/SECRET, then
    // uncomment below, to enable them.
    // Google({ clientId: process.env.AUTH_GOOGLE_ID, clientSecret: process.env.AUTH_GOOGLE_SECRET }),
    // GitHub({ clientId: process.env.AUTH_GITHUB_ID, clientSecret: process.env.AUTH_GITHUB_SECRET }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.id = user.id as string;
        token.role = user.role as string;
        token.organizerStatus = user.organizerStatus as string;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as "developer" | "organizer" | "admin";
        session.user.organizerStatus = token.organizerStatus as
          | "none"
          | "pending"
          | "approved"
          | "rejected";
      }
      return session;
    },
  },
});
