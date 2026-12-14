"use client";

import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import type { Recipe } from "@/recipe/schema";
import { useStudio } from "@/store/studio";

export function RemixButton({ recipe }: { recipe: Recipe }) {
  const router = useRouter();

  return (
    <Button
      onClick={() => {
        useStudio.getState().setRecipe(recipe);
        router.push("/studio/pattern");
      }}
    >
      Remix in studio
    </Button>
  );
}
