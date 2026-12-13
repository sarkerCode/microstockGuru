import {
  CalendarDays,
  Grid2x2,
  ImageIcon,
  LayoutGrid,
  Sparkles,
  Tags,
} from "lucide-react";

export const navItems = [
  { href: "/studio/pattern", label: "Pattern", icon: Grid2x2 },
  { href: "/studio/png", label: "PNG", icon: Sparkles },
  { href: "/studio/jpg", label: "JPG", icon: ImageIcon },
  { href: "/metadata", label: "Metadata", icon: Tags },
  { href: "/gallery", label: "Gallery", icon: LayoutGrid },
  { href: "/calendar", label: "Calendar", icon: CalendarDays },
] as const;
