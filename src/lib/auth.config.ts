import type { NextAuthConfig } from "next-auth";

export const authConfig: NextAuthConfig = {
  trustHost: true,
  pages: { signIn: "/login" },
  providers: [],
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
          | "none" | "pending" | "approved" | "rejected";
      }
      return session;
    },
  },
};
