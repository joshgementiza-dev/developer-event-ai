"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, X, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { approveOrganizerAction, rejectOrganizerAction } from "@/lib/actions/admin-actions";

export function OrganizerApprovalActions({ userId, name }: { userId: string; name: string }) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  return (
    <div className="flex items-center gap-2">
      <Button
        size="sm"
        disabled={isPending}
        onClick={() =>
          startTransition(async () => {
            const res = await approveOrganizerAction(userId);
            if ("error" in res) toast.error("Couldn't approve.");
            else {
              toast.success(`${name} is now an organizer.`);
              router.refresh();
            }
          })
        }
      >
        {isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />} Approve
      </Button>
      <Button
        size="sm"
        variant="outline"
        disabled={isPending}
        onClick={() =>
          startTransition(async () => {
            const res = await rejectOrganizerAction(userId);
            if ("error" in res) toast.error("Couldn't reject.");
            else {
              toast.success(`Application rejected.`);
              router.refresh();
            }
          })
        }
      >
        <X className="h-3.5 w-3.5" /> Reject
      </Button>
    </div>
  );
}
