import type { OrganizerStatus, UserRole } from "@/types";
import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: UserRole;
      organizerStatus: OrganizerStatus;
    } & DefaultSession["user"];
  }

  interface User {
    role?: UserRole;
    organizerStatus?: OrganizerStatus;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: UserRole;
    organizerStatus: OrganizerStatus;
  }
}
