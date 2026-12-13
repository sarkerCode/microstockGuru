import type { Metadata } from "next";

import { PatternStudio } from "@/features/pattern/pattern-studio";

export const metadata: Metadata = {
  title: "Pattern Studio",
};

export default function PatternStudioPage() {
  return <PatternStudio />;
}
