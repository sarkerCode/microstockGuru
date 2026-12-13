import type { Metadata } from "next";

import { CalendarStudio } from "@/features/calendar/calendar-studio";

export const metadata: Metadata = {
  title: "Event Calendar",
};

export default function CalendarPage() {
  return <CalendarStudio />;
}
