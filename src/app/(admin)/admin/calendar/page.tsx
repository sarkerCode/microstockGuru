import type { Metadata } from "next";
import Link from "next/link";

import { Forbidden } from "@/components/forbidden";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { getDb } from "@/db";
import { CALENDAR_EVENTS } from "@/engine/calendar/events";
import type { CalendarEvent } from "@/engine/calendar/types";
import {
  importCalendarEvents,
  resetCalendarEvent,
  toggleCalendarEvent,
} from "@/lib/admin-actions";
import { loadOverrides, mergeEvents } from "@/lib/calendar-events";
import { requireAdmin } from "@/lib/session";

export const metadata: Metadata = {
  title: "Calendar events",
};

// Reads the session (headers), so the route renders per request.
export const instant = false;

export default async function AdminCalendarPage() {
  const session = await requireAdmin();
  if (!session) return <Forbidden />;

  const db = getDb();
  const overrides = await loadOverrides(db);
  const overrideIds = new Set(overrides.map((override) => override.id));
  const visible = mergeEvents(CALENDAR_EVENTS, overrides);
  const hidden = overrides
    .filter((override) => override.hidden)
    .map((override) => override.data);

  const rows: { event: CalendarEvent; hidden: boolean; overridden: boolean }[] =
    [
      ...visible.map((event) => ({
        event,
        hidden: false,
        overridden: overrideIds.has(event.id),
      })),
      ...hidden.map((event) => ({ event, hidden: true, overridden: true })),
    ];

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6 px-4 py-16">
      <header className="space-y-1">
        <h1 className="font-heading text-2xl font-bold tracking-tight">
          Calendar events
        </h1>
        <p className="text-sm text-muted-foreground">
          Override or hide seeded events. Every change is audited and the public
          calendar updates immediately.
        </p>
        <p className="text-xs text-muted-foreground">
          <Link href="/admin" className="underline underline-offset-4">
            Back to users
          </Link>
        </p>
      </header>

      <form
        action={importCalendarEvents}
        className="space-y-2 rounded-xl border bg-card p-3"
      >
        <label htmlFor="calendar-json" className="text-sm font-semibold">
          Import or override events (JSON)
        </label>
        <Textarea
          id="calendar-json"
          name="json"
          rows={6}
          className="font-mono text-xs"
          placeholder='{ "id": "diwali", "name": "Diwali", "category": "religious", "regions": ["asia"], "rule": { "kind": "fixed", "month": 11, "day": 8 }, "sourceUrl": "https://...", "lastVerified": "2026-12-14", "keywords": ["lights"] }'
        />
        <Button type="submit" size="sm" variant="outline">
          Import events
        </Button>
      </form>

      <div className="overflow-x-auto rounded-xl border bg-card">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <th className="p-2 font-medium">Event</th>
              <th className="p-2 font-medium">Rule</th>
              <th className="p-2 font-medium">State</th>
              <th className="p-2 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ event, hidden: isHidden, overridden }) => (
              <tr key={event.id} className="border-b last:border-0">
                <td className="p-2">
                  <p className="font-medium">{event.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {event.id} · {event.category}
                  </p>
                </td>
                <td className="p-2 text-xs text-muted-foreground">
                  {event.rule.kind}
                </td>
                <td className="p-2">
                  {isHidden ? (
                    <Badge variant="destructive">hidden</Badge>
                  ) : overridden ? (
                    <Badge variant="secondary">override</Badge>
                  ) : (
                    <Badge variant="outline">seed</Badge>
                  )}
                </td>
                <td className="p-2">
                  <div className="flex flex-wrap gap-1">
                    <form action={toggleCalendarEvent}>
                      <input type="hidden" name="eventId" value={event.id} />
                      <input
                        type="hidden"
                        name="hidden"
                        value={isHidden ? "false" : "true"}
                      />
                      <Button size="sm" variant="outline" type="submit">
                        {isHidden ? "Show" : "Hide"}
                      </Button>
                    </form>
                    {overridden ? (
                      <form action={resetCalendarEvent}>
                        <input type="hidden" name="eventId" value={event.id} />
                        <Button size="sm" variant="ghost" type="submit">
                          Reset
                        </Button>
                      </form>
                    ) : null}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
