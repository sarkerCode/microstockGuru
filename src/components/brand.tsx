import Link from "next/link";

import { cn } from "@/lib/utils";

export function Brand({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className={cn(
        "flex items-center gap-2 font-heading text-base font-bold tracking-tight",
        className,
      )}
    >
      <span
        aria-hidden
        className="grid size-8 grid-cols-2 gap-0.5 rounded-lg bg-primary p-1.5 text-primary-foreground"
      >
        <span className="rounded-[2px] bg-current" />
        <span className="rounded-[2px] bg-current/60" />
        <span className="rounded-[2px] bg-current/60" />
        <span className="rounded-[2px] bg-current" />
      </span>
      <span>
        microstock<span className="text-primary">Guru</span>
      </span>
    </Link>
  );
}
