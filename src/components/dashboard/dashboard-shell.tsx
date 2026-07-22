import { SidebarNav, type SidebarNavItem } from "@/components/dashboard/sidebar-nav";

export function DashboardShell({
  items,
  eyebrow,
  children,
}: {
  items: SidebarNavItem[];
  eyebrow: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[220px_1fr]">
        <aside className="lg:sticky lg:top-24 lg:h-fit">
          <p className="px-3 font-mono-code text-xs uppercase tracking-wider text-primary">{eyebrow}</p>
          <div className="mt-3">
            <SidebarNav items={items} />
          </div>
        </aside>
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
