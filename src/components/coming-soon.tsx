import type { LucideIcon } from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function ComingSoon({
  title,
  description,
  release,
  icon: Icon,
}: {
  title: string;
  description: string;
  release: string;
  icon: LucideIcon;
}) {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center gap-4 px-4 py-20 text-center">
      <div className="grid size-14 place-items-center rounded-2xl bg-primary/10 text-primary">
        <Icon className="size-7" aria-hidden />
      </div>
      <Badge variant="outline">{release}</Badge>
      <h1 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl">
        {title}
      </h1>
      <p className="max-w-xl text-muted-foreground">{description}</p>
      <Button
        variant="outline"
        nativeButton={false}
        render={<Link href="/" />}
      >
        Back to home
      </Button>
    </div>
  );
}
