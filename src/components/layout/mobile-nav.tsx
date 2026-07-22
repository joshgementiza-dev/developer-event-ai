"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, LayoutDashboard, User as UserIcon, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { signOutAction } from "@/lib/actions/auth-actions";

const roleHome: Record<string, string> = {
  developer: "/dashboard",
  organizer: "/organizer",
  admin: "/admin",
};

export function MobileNav({
  links,
  user,
}: {
  links: { href: string; label: string }[];
  user: { name: string; email: string; role: string; image?: string } | null;
}) {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger render={<Button variant="ghost" size="icon" />}>
        <Menu className="h-5 w-5" />
      </SheetTrigger>
      <SheetContent side="right" className="w-72">
        <SheetHeader>
          <SheetTitle className="font-display">Menu</SheetTitle>
        </SheetHeader>
        <nav className="flex flex-col gap-1 px-4">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="rounded-md px-3 py-2.5 text-sm hover:bg-secondary"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <Separator className="my-2" />
        <div className="px-4 flex flex-col gap-2">
          {user ? (
            <>
              <div className="flex items-center gap-2 px-1 py-2">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={user.image} alt={user.name} />
                  <AvatarFallback className="text-xs">{user.name.slice(0, 2).toUpperCase()}</AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate">{user.name}</p>
                  <p className="text-xs text-muted-foreground truncate font-mono-code">{user.email}</p>
                </div>
              </div>
              <Button
                variant="secondary"
                nativeButton={false}
                render={<Link href={roleHome[user.role] ?? "/dashboard"} onClick={() => setOpen(false)} />}
              >
                <LayoutDashboard className="h-4 w-4" /> Dashboard
              </Button>
              <Button
                variant="ghost"
                nativeButton={false}
                render={<Link href="/dashboard/profile" onClick={() => setOpen(false)} />}
              >
                <UserIcon className="h-4 w-4" /> Profile
              </Button>
              <form action={signOutAction}>
                <Button variant="ghost" type="submit" className="w-full justify-start">
                  <LogOut className="h-4 w-4" /> Sign out
                </Button>
              </form>
            </>
          ) : (
            <>
              <Button
                variant="secondary"
                nativeButton={false}
                render={<Link href="/login" onClick={() => setOpen(false)} />}
              >
                Log in
              </Button>
              <Button nativeButton={false} render={<Link href="/register" onClick={() => setOpen(false)} />}>
                Get started
              </Button>
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
