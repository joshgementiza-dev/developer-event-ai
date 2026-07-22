"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Search, ArrowRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export function HeroSearch() {
  const router = useRouter();
  const [q, setQ] = useState("");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        router.push(q.trim() ? `/events?q=${encodeURIComponent(q.trim())}` : "/events");
      }}
      className="flex items-center gap-2 rounded-lg border border-border bg-card/80 p-1.5 pl-4 shadow-lg shadow-black/20 backdrop-blur"
    >
      <Search className="h-4.5 w-4.5 shrink-0 text-muted-foreground" />
      <Input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search by name, tag, or city..."
        className="h-10 border-none bg-transparent shadow-none focus-visible:ring-0 px-1"
      />
      <Button type="submit" size="default" className="shrink-0">
        Search <ArrowRight className="h-4 w-4" />
      </Button>
    </form>
  );
}
