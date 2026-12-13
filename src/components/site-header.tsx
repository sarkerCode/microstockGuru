import Link from "next/link";

import { Brand } from "@/components/brand";
import { NavLink } from "@/components/nav-link";
import { navItems } from "@/components/nav-items";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center gap-2 px-4">
        <Brand />

        <nav className="ml-6 hidden items-center gap-1 md:flex" aria-label="Main">
          {navItems.map((item) => (
            <NavLink key={item.href} href={item.href} label={item.label} />
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle />
          <Button
            size="sm"
            variant="ghost"
            nativeButton={false}
            render={<Link href="/sign-in" />}
          >
            Sign in
          </Button>
          <Button
            size="sm"
            className="hidden lg:inline-flex"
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
