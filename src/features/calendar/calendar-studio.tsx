"use client";

import { Download, RotateCcw, Search, Star } from "lucide-react";
import { useMemo, useState, useSyncExternalStore } from "react";

import { Button } from "@/components/ui/button";
import { MARKETPLACE_PROFILES } from "@/config/marketplace";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { CALENDAR_EVENTS } from "@/engine/calendar/events";
import { daysBetween, formatDate, type CalendarDate } from "@/engine/calendar/dates";
import { eventKeywords, topKeywords } from "@/engine/calendar/keywords";
import { eventTitleIdeas } from "@/engine/calendar/titles";
import {
  imagePrompt,
  PROMPT_PLATFORMS,
  PROMPT_STYLES,
  type PromptStyle,
} from "@/engine/calendar/prompts";
import {
  countdown,
  eventScore,
  eventWindows,
  windowSegments,
  windowState,
} from "@/engine/calendar/score";
import {
  ALL_CATEGORIES,
  ALL_REGIONS,
  DEFAULT_FILTERS,
  filterEvents,
  groupByMonth,
  resolveYear,
  type CalendarFilters,
  type DatedEvent,
} from "@/engine/calendar/query";
import type {
  CalendarCategory,
  CalendarRegion,
} from "@/engine/calendar/types";
import { calendarFavorites } from "@/lib/calendar-favorites";
import {
  toCalendarCsv,
  toIcs,
  toWordHtml,
} from "@/lib/calendar-export";
import { downloadBlob } from "@/lib/download";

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

export function CalendarStudio({ today }: { today: CalendarDate }) {
  const [year, setYear] = useState(YEARS[0]);
  const [filters, setFilters] = useState<CalendarFilters>(DEFAULT_FILTERS);
  const [selected, setSelected] = useState<DatedEvent | null>(null);
  const [keywordPlatform, setKeywordPlatform] = useState("adobe");
  const [copied, setCopied] = useState(false);
  const [promptStyle, setPromptStyle] = useState<PromptStyle>("flat-vector");
  const [promptPlatform, setPromptPlatform] = useState("instagram");

  const dated = useMemo(() => resolveYear(CALENDAR_EVENTS, year), [year]);
  const visible = useMemo(() => filterEvents(dated, filters), [dated, filters]);
  const months = useMemo(() => groupByMonth(visible), [visible]);
  const favorites = useSyncExternalStore(
    calendarFavorites.subscribe,
    calendarFavorites.snapshot,
    calendarFavorites.serverSnapshot,
  );

  const hero = useMemo(() => {
    const starred = dated.filter(({ event }) => favorites.includes(event.id));
    return (
      starred.find(({ date }) => daysBetween(today, date) >= 0) ??
      starred[0] ??
      null
    );
  }, [dated, favorites, today]);

  const selectedWindows = selected
    ? eventWindows(selected.event, selected.date.year)
    : null;
  const selectedState = selectedWindows
    ? windowState(selectedWindows, today)
    : null;

  const keywordProfile =
    MARKETPLACE_PROFILES[keywordPlatform] ?? MARKETPLACE_PROFILES.adobe;
  const selectedKeywords = selected
    ? eventKeywords(
        selected.event,
        selected.date.month,
        keywordProfile.maxKeywords,
      )
    : [];
  const titleIdeas = selected
    ? eventTitleIdeas(selected.event, selected.date.month)
    : [];
  const promptAspect =
    PROMPT_PLATFORMS.find((item) => item.id === promptPlatform)?.aspect ?? "1:1";
  const prompt = selected
    ? imagePrompt(
        selected.event,
        selected.date.month,
        promptStyle,
        promptAspect,
      )
    : "";

  const copyKeywords = async () => {
    try {
      await navigator.clipboard.writeText(selectedKeywords.join(", "));
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const copyText = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard can be blocked; the text stays selectable.
    }
  };

  const exportFile = (kind: "csv" | "doc" | "ics") => {
    if (kind === "csv") {
      downloadBlob(
        new Blob([toCalendarCsv(visible)], { type: "text/csv;charset=utf-8" }),
        `microstockguru-${year}-events.csv`,
      );
    } else if (kind === "ics") {
      downloadBlob(
        new Blob([toIcs(visible, { calendarName: `microstockGuru ${year}` })], {
          type: "text/calendar;charset=utf-8",
        }),
        `microstockguru-${year}-events.ics`,
      );
    } else {
      downloadBlob(
        new Blob([toWordHtml(visible, year)], { type: "application/msword" }),
        `microstockguru-${year}-events.doc`,
      );
    }
  };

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
          sourced events · {visible.length} shown in {year}. Bars cover the 90
          days before each event: shoot (green) then upload (red).
        </p>
      </header>

      {hero ? (
        <section className="flex flex-wrap items-center gap-3 rounded-xl border bg-card p-3">
          <Star aria-hidden className="size-4 fill-current text-primary" />
          <div className="min-w-0 flex-1">
            <p className="text-[10px] uppercase tracking-wide text-muted-foreground">
              Next favorite
            </p>
            <p className="truncate text-sm font-semibold">{hero.event.name}</p>
          </div>
          <span className="text-xs text-muted-foreground">
            {hero.date.year}-{String(hero.date.month).padStart(2, "0")}-
            {String(hero.date.day).padStart(2, "0")}
          </span>
          <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px]">
            {daysBetween(today, hero.date) >= 0
              ? `${daysBetween(today, hero.date)} days left`
              : `${-daysBetween(today, hero.date)} days ago`}
          </span>
        </section>
      ) : null}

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
        <div className="ml-auto flex items-center gap-1">
          {(["csv", "doc", "ics"] as const).map((kind) => (
            <Button
              key={kind}
              size="sm"
              variant="ghost"
              onClick={() => exportFile(kind)}
            >
              <Download /> {kind === "doc" ? "Word" : kind.toUpperCase()}
            </Button>
          ))}
        </div>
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
                <ul className="space-y-1.5">
                  {items.map(({ event, date }) => {
                    const windows = eventWindows(event, year);
                    const state = windowState(windows, today);
                    const days = countdown(today, date);
                    const segments = windowSegments(windows);
                    const score = eventScore(event);

                    return (
                      <li
                        key={`${event.id}-${date.month}-${date.day}`}
                        className="space-y-1 text-xs"
                      >
                        <div className="flex items-center gap-2">
                          <span className="w-5 shrink-0 text-right font-mono text-muted-foreground">
                            {date.day}
                          </span>
                          <span
                            aria-hidden
                            className={`size-1.5 shrink-0 rounded-full ${CATEGORY_DOTS[event.category]}`}
                          />
                          <button
                            type="button"
                            className="min-w-0 flex-1 truncate text-left underline-offset-4 hover:underline"
                            onClick={() => setSelected({ event, date })}
                          >
                            {event.name}
                          </button>
                          <button
                            type="button"
                            aria-pressed={favorites.includes(event.id)}
                            aria-label={`${favorites.includes(event.id) ? "Unfavorite" : "Favorite"} ${event.name}`}
                            onClick={() => calendarFavorites.toggle(event.id)}
                            className="shrink-0 text-muted-foreground hover:text-primary aria-pressed:text-primary"
                          >
                            <Star
                              className={`size-3 ${favorites.includes(event.id) ? "fill-current" : ""}`}
                            />
                          </button>
                          {state === "shoot" ? (
                            <span className="rounded-full bg-primary/15 px-1.5 text-[9px] text-primary">
                              shoot
                            </span>
                          ) : null}
                          {state === "upload" ? (
                            <span className="rounded-full bg-destructive/10 px-1.5 text-[9px] text-destructive">
                              upload
                            </span>
                          ) : null}
                          <span
                            className="rounded bg-secondary px-1 text-[9px] text-secondary-foreground"
                            title="Commercial score"
                          >
                            {score}
                          </span>
                        </div>
                        <div className="ml-7 flex items-center gap-2 text-[10px] text-muted-foreground">
                          <span>
                            {days === 0
                              ? "today"
                              : days > 0
                                ? `${days} days left`
                                : `${-days} days ago`}
                          </span>
                          <span className="relative ml-auto h-1 w-16 overflow-hidden rounded-full bg-muted">
                            <span
                              className="absolute inset-y-0 bg-primary/50"
                              style={{
                                left: `${(segments.shoot.start / 90) * 100}%`,
                                width: `${(segments.shoot.width / 90) * 100}%`,
                              }}
                            />
                            <span
                              className="absolute inset-y-0 bg-destructive/60"
                              style={{
                                left: `${(segments.upload.start / 90) * 100}%`,
                                width: `${(segments.upload.width / 90) * 100}%`,
                              }}
                            />
                          </span>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ),
          )}
        </div>
      )}

      {selected && selectedWindows ? (
        <Dialog
          open
          onOpenChange={(open) => {
            if (!open) setSelected(null);
          }}
        >
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>{selected.event.name}</DialogTitle>
              <DialogDescription>
                {formatDate(selected.date)} · {selected.event.category} · score{" "}
                {eventScore(selected.event)}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-3 text-sm">
              <div className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-xs">
                <span className="text-muted-foreground">Event</span>
                <span>{formatDate(selectedWindows.event)}</span>
                <span className="text-muted-foreground">Shoot</span>
                <span>
                  {formatDate(selectedWindows.shootStart)} →{" "}
                  {formatDate(selectedWindows.uploadStart)}
                </span>
                <span className="text-muted-foreground">Upload</span>
                <span>
                  {formatDate(selectedWindows.uploadStart)} →{" "}
                  {formatDate(selectedWindows.uploadEnd)}
                </span>
                <span className="text-muted-foreground">Status</span>
                <span>
                  {selectedState === "before"
                    ? "Before the plan"
                    : selectedState === "shoot"
                      ? "Shoot window now"
                      : selectedState === "upload"
                        ? "Upload window now"
                        : "Date passed"}
                </span>
              </div>

              <div>
                <p className="text-xs text-muted-foreground">Regions</p>
                <p className="text-xs">
                  {selected.event.regions
                    .map((region) => REGION_LABELS[region])
                    .join(", ")}
                </p>
              </div>

              <div>
                <p className="text-xs text-muted-foreground">Keywords</p>
                <div className="mt-1 flex flex-wrap gap-1">
                  {selected.event.keywords.map((keyword) => (
                    <span
                      key={keyword}
                      className="rounded-full border px-2 py-0.5 text-[10px]"
                    >
                      {keyword}
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <p className="text-xs text-muted-foreground">
                    Marketplace keywords
                  </p>
                  <span className="text-[10px] text-muted-foreground">
                    {selectedKeywords.length} / {keywordProfile.maxKeywords}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <Select
                    value={keywordPlatform}
                    onValueChange={(value) =>
                      setKeywordPlatform(value ?? "adobe")
                    }
                  >
                    <SelectTrigger
                      aria-label="Keyword platform"
                      className="h-7 w-full text-xs"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.values(MARKETPLACE_PROFILES).map((item) => (
                        <SelectItem key={item.id} value={item.id}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => void copyKeywords()}
                  >
                    {copied ? "Copied" : "Copy"}
                  </Button>
                </div>
                <div className="flex flex-wrap gap-1">
                  {selectedKeywords.map((keyword, index) => (
                    <span
                      key={keyword}
                      className={`rounded-full border px-2 py-0.5 text-[10px] ${
                        index < 10 ? "border-primary/40 bg-primary/10" : ""
                      }`}
                    >
                      {keyword}
                    </span>
                  ))}
                </div>
                <p className="text-[10px] text-muted-foreground">
                  {topKeywords(selectedKeywords).length} highlighted terms
                  weigh most in search.
                </p>
              </div>

              <div>
                <p className="text-xs text-muted-foreground">Title ideas</p>
                <ul className="mt-1 space-y-1">
                  {titleIdeas.map((idea) => (
                    <li key={idea}>
                      <button
                        type="button"
                        title="Copy title"
                        className="w-full rounded border px-2 py-1 text-left text-[11px] underline-offset-4 hover:underline"
                        onClick={() => void copyText(idea)}
                      >
                        {idea}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-1.5">
                <p className="text-xs text-muted-foreground">AI image prompt</p>
                <div className="grid grid-cols-2 gap-1">
                  <Select
                    value={promptStyle}
                    onValueChange={(value) =>
                      setPromptStyle((value ?? "flat-vector") as PromptStyle)
                    }
                  >
                    <SelectTrigger
                      aria-label="Prompt style"
                      className="h-7 text-xs"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {PROMPT_STYLES.map((item) => (
                        <SelectItem key={item.id} value={item.id}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select
                    value={promptPlatform}
                    onValueChange={(value) =>
                      setPromptPlatform(value ?? "instagram")
                    }
                  >
                    <SelectTrigger
                      aria-label="Prompt platform"
                      className="h-7 text-xs"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {PROMPT_PLATFORMS.map((item) => (
                        <SelectItem key={item.id} value={item.id}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <Textarea
                  readOnly
                  rows={3}
                  value={prompt}
                  aria-label="Generated image prompt"
                  className="text-[11px]"
                />
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => void copyText(prompt)}
                >
                  Copy prompt
                </Button>
              </div>

              <p className="text-[10px] text-muted-foreground">
                Source checked {selected.event.lastVerified}:{" "}
                <a
                  href={selected.event.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="underline underline-offset-4"
                >
                  {selected.event.sourceUrl}
                </a>
              </p>
            </div>

            <DialogFooter showCloseButton />
          </DialogContent>
        </Dialog>
      ) : null}
    </div>
  );
}
