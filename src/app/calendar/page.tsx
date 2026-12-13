import { CalendarDays } from "lucide-react";

import { ComingSoon } from "@/components/coming-soon";

export default function CalendarPage() {
  return (
    <ComingSoon
      icon={CalendarDays}
      release="Release 1.2"
      title="Event Calendar"
      description="Plan stock designs around commercial events with shoot and upload windows, keyword and prompt generators, and CSV or ICS export."
    />
  );
}
