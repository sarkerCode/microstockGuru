import { LayoutGrid } from "lucide-react";

import { ComingSoon } from "@/components/coming-soon";

export default function GalleryPage() {
  return (
    <ComingSoon
      icon={LayoutGrid}
      release="Release 1.0"
      title="Gallery"
      description="Browse public designs, save favorites and remix any recipe into your own studio."
    />
  );
}
