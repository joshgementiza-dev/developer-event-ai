import Link from "next/link";
import { auth, signOut } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { NavSearch } from "@/components/layout/nav-search";
import { MobileNav } from "@/components/layout/mobile-nav";
import { Terminal, LayoutDashboard, User, LogOut, ShieldCheck } from "lucide-react";

const navLinks = [
  { href: "/events", label: "Events" },
  { href: "/categories", label: "Categories" },
  { href: "/speakers", label: "Speakers" },
  { href: "/organizers", label: "Organizers" },
  { href: "/blog", label: "Blog" },
];

const roleHome: Record<string, string> = {
  developer: "/dashboard",
  organizer: "/organizer",
  admin: "/admin",
};

export async function Navbar() {
  const session = await auth();
  const user = session?.user;

  return (
    <header className="sticky top-0 z-50 border-b border-border/80 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Terminal className="h-4.5 w-4.5" strokeWidth={2.5} />
          </span>
          <span className="font-display text-xl font-medium tracking-tight">
            DevEvents
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-1 ml-4">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="px-3 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors rounded-md hover:bg-secondary"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden md:block flex-1 max-w-sm ml-auto">
          <NavSearch />
        </div>

        <div className="hidden md:flex items-center gap-2 shrink-0">
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <button className="flex items-center gap-2 rounded-full border border-border p-1 pr-3 hover:bg-secondary transition-colors" />
                }
              >
                <Avatar className="h-7 w-7">
                  <AvatarImage src={user.image ?? undefined} alt={user.name ?? ""} />
                  <AvatarFallback className="text-xs">
                    {user.name?.slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <span className="text-sm font-medium max-w-24 truncate">
                  {user.name?.split(" ")[0]}
                </span>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="font-mono-code text-xs text-muted-foreground">
                  {user.email}
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem render={<Link href={roleHome[user.role] ?? "/dashboard"} />}>
                  <LayoutDashboard className="h-4 w-4" />
                  Dashboard
                </DropdownMenuItem>
                <DropdownMenuItem render={<Link href="/dashboard/profile" />}>
                  <User className="h-4 w-4" />
                  Profile
                </DropdownMenuItem>
                {user.role === "admin" && (
                  <DropdownMenuItem render={<Link href="/admin" />}>
                    <ShieldCheck className="h-4 w-4" />
                    Admin console
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <form
                  action={async () => {
                    "use server";
                    await signOut({ redirectTo: "/" });
                  }}
                >
                  <DropdownMenuItem render={<button type="submit" className="w-full" />} nativeButton>
                    <LogOut className="h-4 w-4" />
                    Sign out
                  </DropdownMenuItem>
                </form>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <>
              <Button variant="ghost" nativeButton={false} render={<Link href="/login" />}>
                Log in
              </Button>
              <Button nativeButton={false} render={<Link href="/register" />}>Get started</Button>
            </>
          )}
        </div>

        <div className="ml-auto md:ml-0 lg:hidden">
          <MobileNav
            links={navLinks}
            user={
              user
                ? { name: user.name ?? "", email: user.email ?? "", role: user.role, image: user.image ?? undefined }
                : null
            }
          />
        </div>
      </div>
    </header>
  );
}
