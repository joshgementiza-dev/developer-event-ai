"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { UserRole } from "@/types";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { setUserRoleAction } from "@/lib/actions/admin-actions";

export function UserRoleSelect({ userId, role, disabled }: { userId: string; role: UserRole; disabled?: boolean }) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  return (
    <Select
      value={role}
      disabled={disabled || isPending}
      onValueChange={(value) =>
        value &&
        startTransition(async () => {
          const res = await setUserRoleAction(userId, value as UserRole);
          if ("error" in res) toast.error("Couldn't update role.");
          else {
            toast.success("Role updated.");
            router.refresh();
          }
        })
      }
    >
      <SelectTrigger className="h-8 w-32 text-xs">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="developer">Developer</SelectItem>
        <SelectItem value="organizer">Organizer</SelectItem>
        <SelectItem value="admin">Admin</SelectItem>
      </SelectContent>
    </Select>
  );
}
