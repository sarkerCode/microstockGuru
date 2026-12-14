import Link from "next/link";

const LEGAL_LINKS = [
  { href: "/legal/terms", label: "Terms" },
  { href: "/legal/privacy", label: "Privacy" },
  { href: "/legal/content-license", label: "Content license" },
  { href: "/legal/dmca", label: "DMCA" },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-border/70 pb-16 md:pb-0">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-4 py-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <p>© 2026 microstockGuru · Built for stock creators</p>
        <nav aria-label="Legal" className="flex flex-wrap gap-3">
          {LEGAL_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="underline-offset-4 hover:underline"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <p>Recipe-based generative design · v0.1</p>
      </div>
    </footer>
  );
}
