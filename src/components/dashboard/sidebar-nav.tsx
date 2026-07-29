"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Heart,
  Ticket,
  Bell,
  User,
  ShieldPlus,
  CalendarPlus,
  ListChecks,
  Users,
  CalendarDays,
  ShieldCheck,
  Tags,
  FileText,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

const iconMap: Record<string, LucideIcon> = {
  LayoutDashboard,
  Heart,
  Ticket,
  Bell,
  User,
  ShieldPlus,
  CalendarPlus,
  ListChecks,
  Users,
  CalendarDays,
  ShieldCheck,
  Tags,
  FileText,
};

export interface SidebarNavItem {
  href: string;
  label: string;
  icon: keyof typeof iconMap;
  badge?: number;
  exact?: boolean;
}

export function SidebarNav({ items }: { items: SidebarNavItem[] }) {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-1">
      {items.map((item) => {
        const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
        const Icon = iconMap[item.icon];
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm transition-colors",
              active
                ? "bg-primary text-primary-foreground font-medium"
                : "text-muted-foreground hover:bg-secondary hover:text-foreground"
            )}
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span className="flex-1">{item.label}</span>
            {item.badge ? (
              <span
                className={cn(
                  "flex h-5 min-w-5 items-center justify-center rounded-full px-1 font-mono-code text-[10px]",
                  active ? "bg-primary-foreground/20" : "bg-primary text-primary-foreground"
                )}
              >
                {item.badge}
              </span>
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}
