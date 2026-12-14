import type { Metadata } from "next";

import { PosterStudio } from "@/features/poster/poster-studio";

export const metadata: Metadata = {
  title: "Poster Studio",
};

export default function PosterStudioPage() {
  return <PosterStudio />;
}
