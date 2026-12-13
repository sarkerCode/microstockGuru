import type { Metadata } from "next";

import { MetadataStudio } from "@/features/metadata/metadata-studio";

export const metadata: Metadata = {
  title: "Metadata Studio",
};

export default function MetadataPage() {
  return <MetadataStudio />;
}
