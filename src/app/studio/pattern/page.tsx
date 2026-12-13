import { Grid2x2 } from "lucide-react";

import { ComingSoon } from "@/components/coming-soon";

export default function PatternStudioPage() {
  return (
    <ComingSoon
      icon={Grid2x2}
      release="Release 0.1"
      title="Seamless Pattern Studio"
      description="Generate tile-perfect patterns, tune every layer, inspect seams and export marketplace-ready PNG, JPG or SVG."
    />
  );
}
