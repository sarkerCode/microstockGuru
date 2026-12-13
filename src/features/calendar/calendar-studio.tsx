"use client";

import { RotateCcw, Search } from "lucide-react";
import { useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CALENDAR_EVENTS } from "@/engine/calendar/events";
import {
  ALL_CATEGORIES,
  ALL_REGIONS,
  DEFAULT_FILTERS,
  filterEvents,
  groupByMonth,
  resolveYear,
  type CalendarFilters,
} from "@/engine/calendar/query";
import type {
  CalendarCategory,
  CalendarRegion,
} from "@/engine/calendar/types";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const REGION_LABELS: Record<CalendarRegion, string> = {
  global: "Global",
  "north-america": "North America",
  europe: "Europe",
  asia: "Asia",
  "latin-america": "Latin America",
  oceania: "Oceania",
  "middle-east": "Middle East",
  africa: "Africa",
};

const CATEGORY_DOTS: Record<CalendarCategory, string> = {
  holiday: "bg-primary",
  cultural: "bg-secondary-foreground",
  religious: "bg-accent-foreground",
  seasonal: "bg-muted-foreground",
  shopping: "bg-destructive",
  observance: "bg-primary/60",
};

const YEARS = [2026, 2027, 2028, 2029, 2030];

export function CalendarStudio() {
  const [year, setYear] = useState(YEARS[0]);
  const [filters, setFilters] = useState<CalendarFilters>(DEFAULT_FILTERS);

  const dated = useMemo(() => resolveYear(CALENDAR_EVENTS, year), [year]);
  const visible = useMemo(() => filterEvents(dated, filters), [dated, filters]);
  const months = useMemo(() => groupByMonth(visible), [visible]);

  const toggleCategory = (category: CalendarCategory) => {
    setFilters((current) => ({
      ...current,
      categories: current.categories.includes(category)
        ? current.categories.filter((item) => item !== category)
        : ALL_CATEGORIES.filter(
            (item) => item === category || current.categories.includes(item),
          ),
    }));
  };

  return (
    <div className="mx-auto w-full max-w-[1200px] space-y-4 px-3 py-6 md:px-4">
      <header className="space-y-1">
        <h1 className="font-heading text-2xl font-bold tracking-tight">
          Event Calendar
        </h1>
        <p className="text-sm text-muted-foreground">
          Plan stock designs around commercial events. {CALENDAR_EVENTS.length}{" "}
          sourced events · {visible.length} shown in {year}.
        </p>
      </header>

      <div className="flex flex-wrap items-center gap-1 rounded-xl border bg-card p-2">
        {YEARS.map((value) => (
          <Button
            key={value}
            size="sm"
            variant={value === year ? "default" : "outline"}
            aria-pressed={value === year}
            onClick={() => setYear(value)}
          >
            {value}
          </Button>
        ))}
      </div>

      <div className="grid gap-3 rounded-xl border bg-card p-3 md:grid-cols-[minmax(0,1fr)_180px_160px_auto] md:items-end">
        <div className="space-y-1.5">
          <label htmlFor="calendar-search" className="text-xs font-medium">
            Search
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="calendar-search"
              value={filters.search}
              onChange={(event) =>
                setFilters((current) => ({
                  ...current,
                  search: event.target.value,
                }))
              }
              placeholder="Event or keyword"
              className="pl-8"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <span className="text-xs font-medium">Region</span>
          <Select
            value={filters.region}
            onValueChange={(value) =>
              setFilters((current) => ({
                ...current,
                region: (value ?? "all") as CalendarFilters["region"],
              }))
            }
          >
            <SelectTrigger aria-label="Region" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All regions</SelectItem>
              {ALL_REGIONS.map((region) => (
                <SelectItem key={region} value={region}>
                  {REGION_LABELS[region]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <span className="text-xs font-medium">Sort</span>
          <Select
            value={filters.sort}
            onValueChange={(value) =>
              setFilters((current) => ({
                ...current,
                sort: (value ?? "date") as CalendarFilters["sort"],
              }))
            }
          >
            <SelectTrigger aria-label="Sort" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="date">Date</SelectItem>
              <SelectItem value="name">Name</SelectItem>
              <SelectItem value="category">Category</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Button
          variant="outline"
          onClick={() => setFilters(DEFAULT_FILTERS)}
          aria-label="Reset filters"
        >
          <RotateCcw /> Reset
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Categories">
        {ALL_CATEGORIES.map((category) => {
          const enabled = filters.categories.includes(category);
          return (
            <button
              key={category}
              type="button"
              aria-pressed={enabled}
              onClick={() => toggleCategory(category)}
              className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs capitalize transition-colors ${
                enabled
                  ? "bg-secondary text-secondary-foreground"
                  : "text-muted-foreground opacity-60 hover:opacity-100"
              }`}
            >
              <span
                aria-hidden
                className={`size-2 rounded-full ${CATEGORY_DOTS[category]}`}
              />
              {category}
            </button>
          );
        })}
      </div>

      {visible.length === 0 ? (
        <div className="grid min-h-40 place-items-center rounded-xl border border-dashed p-6 text-sm text-muted-foreground">
          No events match these filters.
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {months.map((items, index) =>
            items.length === 0 ? null : (
              <section
                key={MONTHS[index]}
                aria-label={MONTHS[index]}
                className="rounded-xl border bg-card p-3"
              >
                <h2 className="mb-2 flex items-center justify-between text-sm font-semibold">
                  {MONTHS[index]}
                  <span className="text-[10px] font-normal text-muted-foreground">
                    {items.length}
                  </span>
                </h2>
                <ul className="space-y-1">
                  {items.map(({ event, date }) => (
                    <li
                      key={`${event.id}-${date.month}-${date.day}`}
                      className="flex items-start gap-2 text-xs"
                    >
                      <span className="w-5 shrink-0 text-right font-mono text-muted-foreground">
                        {date.day}
                      </span>
                      <span
                        aria-hidden
                        className={`mt-1 size-1.5 shrink-0 rounded-full ${CATEGORY_DOTS[event.category]}`}
                      />
                      <span className="min-w-0">{event.name}</span>
                    </li>
                  ))}
                </ul>
              </section>
            ),
          )}
        </div>
      )}
    </div>
  );
}
