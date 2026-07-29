"use client";

import { DEMO_PASSWORD } from "@/lib/demo-password";
import { toast } from "sonner";

const demoAccounts = [
  { role: "Developer", email: "developer@devevents.dev" },
  { role: "Organizer", email: "organizer@devevents.dev" },
  { role: "Admin", email: "admin@devevents.dev" },
];

export function DemoAccounts() {
  return (
    <div className="mt-8 rounded-lg border border-dashed border-border p-4">
      <p className="font-mono-code text-[11px] uppercase tracking-wider text-muted-foreground">
        Demo accounts · password{" "}
        <span className="text-primary">{DEMO_PASSWORD}</span>
      </p>
      <div className="mt-2.5 space-y-1.5">
        {demoAccounts.map((a) => (
          <button
            key={a.email}
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(a.email);
              toast.success("Email copied", { description: a.email });
            }}
            className="flex w-full items-center justify-between rounded-md px-2 py-1 text-left text-xs hover:bg-secondary"
          >
            <span className="text-muted-foreground">{a.role}</span>
            <span className="font-mono-code">{a.email}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
