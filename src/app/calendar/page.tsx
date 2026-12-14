import { connection } from "next/server";
import type { Metadata } from "next";

import { CalendarStudio } from "@/features/calendar/calendar-studio";

export const metadata: Metadata = {
  title: "Event Calendar",
};

// The page reads the clock, so allow a blocking dynamic render.
export const instant = false;

export default async function CalendarPage() {
  // Reading the clock is runtime data, so opt into dynamic rendering.
  await connection();
  const now = new Date();

  return (
    <CalendarStudio
      today={{ year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate() }}
    />
  );
}
