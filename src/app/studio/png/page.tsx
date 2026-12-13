import { Sparkles } from "lucide-react";

import { ComingSoon } from "@/components/coming-soon";

export default function PngStudioPage() {
  return (
    <ComingSoon
      icon={Sparkles}
      release="Release 0.2"
      title="PNG Studio"
      description="Create transparent light, glow and particle assets with a real alpha channel, presets and an Adobe Stock preflight check."
    />
  );
}
