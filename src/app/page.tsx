import { ArrowRight, Sparkles } from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4">
      <section className="flex flex-1 flex-col items-start justify-center gap-6 py-16 md:py-28">
        <Badge variant="secondary" className="gap-1.5">
          <Sparkles className="size-3.5" aria-hidden />
          Seamless-first generative studio
        </Badge>

        <h1 className="max-w-3xl font-heading text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl">
          Stock-ready patterns, PNGs and JPGs from one recipe.
        </h1>

        <p className="max-w-2xl text-base text-muted-foreground md:text-lg">
          microstockGuru is a fast, fully editable design studio for stock
          creators. Generate, tune, layer and export marketplace-ready assets
          without leaving the browser.
        </p>

        <div className="flex flex-wrap gap-3">
          <Button
            size="lg"
            nativeButton={false}
            render={<Link href="/studio/pattern" />}
          >
            Open Pattern Studio
            <ArrowRight aria-hidden />
          </Button>
          <Button
            size="lg"
            variant="outline"
            nativeButton={false}
            render={<Link href="/gallery" />}
          >
            Browse gallery
          </Button>
        </div>
      </section>
    </div>
  );
}
