import Link from "next/link";
import { Terminal } from "lucide-react";

const features = [
  { label: "Discover", detail: "Search every conference, workshop, and meetup worth your time." },
  { label: "Register", detail: "One click registration, tickets stored in your dashboard." },
  { label: "Organize", detail: "Publish events and track attendees once you're approved." },
];

export function AuthShell({
  children,
  title,
  subtitle,
}: {
  children: React.ReactNode;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="grid min-h-[calc(100vh-4rem-20rem)] grid-cols-1 lg:grid-cols-2">
      <div className="relative hidden overflow-hidden border-r border-border bg-card/30 px-12 py-16 lg:flex lg:flex-col lg:justify-between">
        <div className="absolute inset-0 bg-grid opacity-30 [mask-image:radial-gradient(ellipse_70%_60%_at_20%_20%,black,transparent)]" />
        <div className="absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />
        <div className="relative">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <Terminal className="h-4.5 w-4.5" strokeWidth={2.5} />
            </span>
            <span className="font-display text-xl font-medium">DevEvents</span>
          </Link>
          <h2 className="mt-16 max-w-sm font-display text-3xl font-medium leading-tight text-balance">
            Every developer event worth your time, in one place.
          </h2>
        </div>
        <div className="relative space-y-6">
          {features.map((f) => (
            <div key={f.label} className="flex items-start gap-3">
              <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
              <div>
                <p className="font-mono-code text-xs uppercase tracking-wider text-primary">{f.label}</p>
                <p className="mt-1 text-sm text-muted-foreground">{f.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-center px-4 py-16 sm:px-6 lg:px-12">
        <div className="w-full max-w-sm">
          <h1 className="font-display text-2xl font-medium tracking-tight">{title}</h1>
          <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </div>
  );
}
