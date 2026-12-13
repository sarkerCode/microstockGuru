import type { Metadata } from "next";

import { PngStudio } from "@/features/png/png-studio";

export const metadata: Metadata = {
  title: "PNG Studio",
};

export default function PngStudioPage() {
  return <PngStudio />;
}
