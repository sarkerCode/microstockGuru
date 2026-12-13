import { ImageIcon } from "lucide-react";

import { ComingSoon } from "@/components/coming-soon";

export default function JpgStudioPage() {
  return (
    <ComingSoon
      icon={ImageIcon}
      release="Release 0.2"
      title="JPG Studio"
      description="Build grainy gradient and paper backgrounds with a full style library, tune controls and marketplace-safe JPEG export."
    />
  );
}
