import Link from "next/link";

import { NavLink } from "@/components/nav-link";
import { navItems } from "@/components/nav-items";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center gap-2 px-4">
        <Link
          href="/"
          className="flex items-center gap-2 font-heading text-base font-bold tracking-tight"
        >
          <span className="grid size-8 place-items-center rounded-lg bg-primary font-heading text-sm font-extrabold text-primary-foreground">
            m
          </span>
          <span>
            microstock<span className="text-primary">Guru</span>
          </span>
        </Link>

        <nav className="ml-6 hidden items-center gap-1 md:flex" aria-label="Main">
          {navItems.map((item) => (
            <NavLink key={item.href} href={item.href} label={item.label} />
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle />
          <Button
            size="sm"
            className="hidden md:inline-flex"
            nativeButton={false}
            render={<Link href="/studio/pattern" />}
          >
            Open studio
          </Button>
        </div>
      </div>
    </header>
  );
}
