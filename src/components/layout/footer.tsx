import Link from "next/link";
import { Terminal } from "lucide-react";
import { getAllCategories } from "@/lib/db/data";
import { GithubIcon, XIcon, LinkedinIcon } from "@/components/shared/brand-icons";

const productLinks = [
  { href: "/events", label: "Browse events" },
  { href: "/categories", label: "Categories" },
  { href: "/speakers", label: "Speakers" },
  { href: "/organizers", label: "Organizers" },
];

const resourceLinks = [
  { href: "/blog", label: "Blog" },
  { href: "/register?role=organizer", label: "Become an organizer" },
  { href: "/login", label: "Sign in" },
];

export async function Footer() {
  const categories = await getAllCategories();

  return (
    <footer className="border-t border-border bg-card/40 mt-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-2 gap-10 md:grid-cols-5">
          <div className="col-span-2">
            <Link href="/" className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
                <Terminal className="h-4.5 w-4.5" strokeWidth={2.5} />
              </span>
              <span className="font-display text-xl font-medium">DevEvents</span>
            </Link>
            <p className="mt-4 max-w-xs text-sm text-muted-foreground">
              The centralized home for developer conferences, workshops,
              hackathons, webinars, and meetups.
            </p>
            <div className="mt-5 flex items-center gap-3">
              <a href="#" aria-label="GitHub" className="text-muted-foreground hover:text-primary transition-colors">
                <GithubIcon className="h-5 w-5" />
              </a>
              <a href="#" aria-label="Twitter" className="text-muted-foreground hover:text-primary transition-colors">
                <XIcon className="h-5 w-5" />
              </a>
              <a href="#" aria-label="LinkedIn" className="text-muted-foreground hover:text-primary transition-colors">
                <LinkedinIcon className="h-5 w-5" />
              </a>
            </div>
          </div>

          <div>
            <p className="font-mono-code text-xs uppercase tracking-wider text-muted-foreground">
              Product
            </p>
            <ul className="mt-4 space-y-2.5">
              {productLinks.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-sm text-foreground/80 hover:text-primary transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="font-mono-code text-xs uppercase tracking-wider text-muted-foreground">
              Categories
            </p>
            <ul className="mt-4 space-y-2.5">
              {categories.slice(0, 4).map((c) => (
                <li key={c.id}>
                  <Link href={`/categories/${c.slug}`} className="text-sm text-foreground/80 hover:text-primary transition-colors">
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="font-mono-code text-xs uppercase tracking-wider text-muted-foreground">
              Resources
            </p>
            <ul className="mt-4 space-y-2.5">
              {resourceLinks.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-sm text-foreground/80 hover:text-primary transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col-reverse items-center justify-between gap-4 border-t border-border pt-6 sm:flex-row">
          <p className="font-mono-code text-xs text-muted-foreground">
            © {new Date().getFullYear()} DevEvents. Built for the developer community.
          </p>
          <div className="flex gap-5 text-xs text-muted-foreground">
            <Link href="#" className="hover:text-foreground transition-colors">Privacy</Link>
            <Link href="#" className="hover:text-foreground transition-colors">Terms</Link>
            <Link href="#" className="hover:text-foreground transition-colors">Status</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
