import type { Metadata } from "next";

import { JpgStudio } from "@/features/jpg/jpg-studio";

export const metadata: Metadata = {
  title: "JPG Studio",
};

export default function JpgStudioPage() {
  return <JpgStudio />;
}
