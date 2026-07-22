"use client";

import { usePathname, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function ResultsPagination({ page, totalPages }: { page: number; totalPages: number }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  if (totalPages <= 1) return null;

  function hrefFor(p: number) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", String(p));
    return `${pathname}?${params.toString()}`;
  }

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1
  );

  return (
    <nav className="mt-10 flex items-center justify-center gap-1.5">
      {page > 1 ? (
        <Button variant="outline" size="icon" className="h-9 w-9" nativeButton={false} render={<Link href={hrefFor(page - 1)} />}>
          <ChevronLeft className="h-4 w-4" />
        </Button>
      ) : (
        <Button variant="outline" size="icon" className="h-9 w-9" disabled>
          <ChevronLeft className="h-4 w-4" />
        </Button>
      )}

      {pages.map((p, idx) => {
        const prev = pages[idx - 1];
        const showEllipsis = prev !== undefined && p - prev > 1;
        return (
          <span key={p} className="flex items-center gap-1.5">
            {showEllipsis && <span className="px-1 text-muted-foreground">…</span>}
            <Button
              variant={p === page ? "default" : "outline"}
              size="icon"
              className={cn("h-9 w-9 font-mono-code text-sm", p === page && "pointer-events-none")}
              nativeButton={false}
              render={<Link href={hrefFor(p)} />}
            >
              {p}
            </Button>
          </span>
        );
      })}

      {page < totalPages ? (
        <Button variant="outline" size="icon" className="h-9 w-9" nativeButton={false} render={<Link href={hrefFor(page + 1)} />}>
          <ChevronRight className="h-4 w-4" />
        </Button>
      ) : (
        <Button variant="outline" size="icon" className="h-9 w-9" disabled>
          <ChevronRight className="h-4 w-4" />
        </Button>
      )}
    </nav>
  );
}
