import Link from "next/link";

import { Brand } from "@/components/brand";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center gap-4 px-4 py-24 text-center">
      <Brand />
      <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
        404
      </p>
      <h1 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl">
        This page wandered off the canvas.
      </h1>
      <p className="max-w-md text-muted-foreground">
        The link may be broken, or the design was moved. Head back home and pick
        a studio.
      </p>
      <Button nativeButton={false} render={<Link href="/" />}>
        Back to home
      </Button>
    </div>
  );
}
