import type { CalendarEvent, DateRule } from "./types";

export type CalendarDate = {
  year: number;
  month: number;
  day: number;
};

const MONTH_DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

const isLeapYear = (year: number) =>
  (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;

export function daysInMonth(year: number, month: number): number {
  return month === 2 && isLeapYear(year) ? 29 : MONTH_DAYS[month - 1];
}

/** 0 = Sunday ... 6 = Saturday (Sakamoto's algorithm). */
export function weekdayOf(year: number, month: number, day: number): number {
  const offsets = [0, 3, 2, 5, 0, 3, 5, 1, 4, 6, 2, 4];
  let y = year;
  if (month < 3) y -= 1;
  return (
    (y +
      Math.floor(y / 4) -
      Math.floor(y / 100) +
      Math.floor(y / 400) +
      offsets[month - 1] +
      day) %
    7
  );
}

export function compareDates(a: CalendarDate, b: CalendarDate): number {
  const left = a.year * 10000 + a.month * 100 + a.day;
  const right = b.year * 10000 + b.month * 100 + b.day;
  return left - right;
}

export function addDays(date: CalendarDate, days: number): CalendarDate {
  let { year, month, day } = date;
  let remaining = days;
  while (remaining > 0) {
    day += 1;
    if (day > daysInMonth(year, month)) {
      day = 1;
      month += 1;
      if (month > 12) {
        month = 1;
        year += 1;
      }
    }
    remaining -= 1;
  }
  while (remaining < 0) {
    day -= 1;
    if (day < 1) {
      month -= 1;
      if (month < 1) {
        month = 12;
        year -= 1;
      }
      day = daysInMonth(year, month);
    }
    remaining += 1;
  }
  return { year, month, day };
}

function nthWeekday(
  year: number,
  month: number,
  weekday: number,
  nth: number,
): CalendarDate {
  if (nth > 0) {
    const first = weekdayOf(year, month, 1);
    const day = 1 + ((weekday - first + 7) % 7) + (nth - 1) * 7;
    if (day > daysInMonth(year, month)) {
      throw new RangeError(`${nth}. weekday does not exist in ${year}-${month}`);
    }
    return { year, month, day };
  }

  const lastDay = daysInMonth(year, month);
  const last = weekdayOf(year, month, lastDay);
  return {
    year,
    month,
    day: lastDay - ((last - weekday + 7) % 7),
  };
}

/** Anonymous Gregorian computus. */
function westernEaster(year: number): CalendarDate {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return { year, month, day };
}

/** Julian computus converted to the Gregorian calendar (1900-2099: +13 days). */
function orthodoxEaster(year: number): CalendarDate {
  const a = year % 4;
  const b = year % 7;
  const c = year % 19;
  const d = (19 * c + 15) % 30;
  const e = (2 * a + 4 * b - d + 34) % 7;
  const month = Math.floor((d + e + 114) / 31);
  const day = ((d + e + 114) % 31) + 1;
  return addDays({ year, month, day }, 13);
}

const RAD = Math.PI / 180;
const sin = (degrees: number) => Math.sin(degrees * RAD);

function julianDay(year: number, month: number, day: number): number {
  let y = year;
  let m = month;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const a = Math.floor(y / 100);
  const b = 2 - a + Math.floor(a / 4);
  return (
    Math.floor(365.25 * (y + 4716)) +
    Math.floor(30.6001 * (m + 1)) +
    day +
    b -
    1524.5
  );
}

function dateFromJulianDay(jd: number): CalendarDate {
  const z = Math.floor(jd + 0.5);
  let a = z;
  if (z >= 2299161) {
    const alpha = Math.floor((z - 1867216.25) / 36524.25);
    a = z + 1 + alpha - Math.floor(alpha / 4);
  }
  const b = a + 1524;
  const c = Math.floor((b - 122.1) / 365.25);
  const d = Math.floor(365.25 * c);
  const e = Math.floor((b - d) / 30.6001);
  const day = b - d - Math.floor(30.6001 * e);
  const month = e < 14 ? e - 1 : e - 13;
  const year = month > 2 ? c - 4716 : c - 4715;
  return { year, month, day };
}

/**
 * Meeus phase calculation (main periodic terms). Accurate to minutes for
 * 1900-2100; the phase instant is then read as a UTC calendar date.
 */
function moonPhaseJde(phase: "new" | "full", k: number): number {
  const kk = phase === "full" ? k + 0.5 : k;
  const t = kk / 1236.85;
  const jde =
    2451550.09766 +
    29.530588861 * kk +
    0.00015437 * t * t -
    0.00000015 * t * t * t;

  const e = 1 - 0.002516 * t - 0.0000074 * t * t;
  const m = 2.5534 + 29.1053567 * kk - 0.0000014 * t * t - 0.00000011 * t * t * t;
  const mp =
    201.5643 +
    385.81693528 * kk +
    0.0107582 * t * t +
    0.00001238 * t * t * t -
    0.000000058 * t * t * t * t;
  const f =
    160.7108 +
    390.67050284 * kk -
    0.0016118 * t * t -
    0.00000227 * t * t * t +
    0.000000011 * t * t * t * t;
  const omega = 124.7746 - 1.56375588 * kk + 0.0020672 * t * t;

  const base =
    phase === "new"
      ? [
          -0.4072 * sin(mp),
          0.17241 * e * sin(m),
          0.01608 * sin(2 * mp),
          0.01039 * sin(2 * f),
          0.00739 * e * sin(mp - m),
          -0.00514 * e * sin(mp + m),
          0.00208 * e * e * sin(2 * m),
          -0.00111 * sin(mp - 2 * f),
          -0.00057 * sin(mp + 2 * f),
          0.00056 * e * sin(2 * mp + m),
          -0.00042 * sin(3 * mp),
          0.00042 * e * sin(m + 2 * f),
          0.00038 * e * sin(m - 2 * f),
          -0.00024 * e * sin(2 * mp - m),
          -0.00017 * sin(omega),
          -0.00007 * sin(mp + 2 * m),
          0.00004 * sin(2 * mp - 2 * f),
          0.00004 * sin(3 * m),
          0.00003 * sin(mp + m - 2 * f),
          0.00003 * sin(2 * mp + 2 * f),
          -0.00003 * sin(mp + m + 2 * f),
          0.00003 * sin(mp - m + 2 * f),
          -0.00002 * sin(mp - m - 2 * f),
          -0.00002 * sin(3 * mp + m),
          0.00002 * sin(4 * mp),
        ]
      : [
          -0.40614 * sin(mp),
          0.17302 * e * sin(m),
          0.01614 * sin(2 * mp),
          0.01043 * sin(2 * f),
          0.00734 * e * sin(mp - m),
          -0.00515 * e * sin(mp + m),
          0.00209 * e * e * sin(2 * m),
          -0.00111 * sin(mp - 2 * f),
          -0.00057 * sin(mp + 2 * f),
          0.00056 * e * sin(2 * mp + m),
          -0.00042 * sin(3 * mp),
          0.00042 * e * sin(m + 2 * f),
          0.00038 * e * sin(m - 2 * f),
          -0.00024 * e * sin(2 * mp - m),
          -0.00017 * sin(omega),
          -0.00007 * sin(mp + 2 * m),
          0.00004 * sin(2 * mp - 2 * f),
          0.00004 * sin(3 * m),
          0.00003 * sin(mp + m - 2 * f),
          0.00003 * sin(2 * mp + 2 * f),
          -0.00003 * sin(mp + m + 2 * f),
          0.00003 * sin(mp - m + 2 * f),
          -0.00002 * sin(mp - m - 2 * f),
          -0.00002 * sin(3 * mp + m),
          0.00002 * sin(4 * mp),
        ];

  return jde + base.reduce((sum, term) => sum + term, 0);
}

function moonOnOrAfter(
  phase: "new" | "full",
  year: number,
  month: number,
  day: number,
): CalendarDate {
  const start = julianDay(year, month, day);
  const kEstimate = Math.round((start - 2451550.09766) / 29.530588861);

  let best: CalendarDate | null = null;
  for (let k = kEstimate - 2; k <= kEstimate + 2; k++) {
    const date = dateFromJulianDay(moonPhaseJde(phase, k));
    if (compareDates(date, { year, month, day }) < 0) continue;
    if (!best || compareDates(date, best) < 0) best = date;
  }

  if (!best) throw new Error(`No ${phase} moon found after ${year}-${month}-${day}`);
  return best;
}

/** Tabular Islamic calendar (civil epoch) to Julian day number. */
function islamicToJulianDay(year: number, month: number, day: number): number {
  return (
    Math.floor((11 * year + 3) / 30) +
    354 * year +
    30 * month -
    Math.floor((month - 1) / 2) +
    day +
    1948440 -
    385
  );
}

function islamicInGregorianYear(
  gregorianYear: number,
  month: number,
  day: number,
): CalendarDate {
  const approximate = gregorianYear - 579;
  for (const year of [approximate, approximate + 1, approximate + 2]) {
    const date = dateFromJulianDay(islamicToJulianDay(year, month, day));
    if (date.year === gregorianYear) return date;
  }
  throw new Error(`Islamic date not found in ${gregorianYear}`);
}

export function resolveRule(rule: DateRule, year: number): CalendarDate {
  switch (rule.kind) {
    case "fixed":
      return { year, month: rule.month, day: rule.day };
    case "nth-weekday":
      return nthWeekday(year, rule.month, rule.weekday, rule.nth);
    case "easter": {
      const easter =
        rule.calendar === "orthodox" ? orthodoxEaster(year) : westernEaster(year);
      return addDays(easter, rule.offsetDays);
    }
    case "moon":
      return addDays(
        moonOnOrAfter(
          rule.phase,
          year,
          rule.notBeforeMonth,
          rule.notBeforeDay,
        ),
        rule.offsetDays,
      );
    case "islamic":
      return addDays(
        islamicInGregorianYear(year, rule.month, rule.day),
        rule.offsetDays,
      );
  }
}

export function eventDate(event: CalendarEvent, year: number): CalendarDate {
  return resolveRule(event.rule, year);
}

export function formatDate(date: CalendarDate): string {
  const month = String(date.month).padStart(2, "0");
  const day = String(date.day).padStart(2, "0");
  return `${date.year}-${month}-${day}`;
}

/** For sorting: a comparable number. */
export function dateKey(date: CalendarDate): number {
  return date.year * 10000 + date.month * 100 + date.day;
}

export function daysBetween(a: CalendarDate, b: CalendarDate): number {
  return Math.round(julianDay(b.year, b.month, b.day) - julianDay(a.year, a.month, a.day));
}

export function nextOccurrence(
  event: CalendarEvent,
  from: CalendarDate,
): CalendarDate {
  for (const year of [from.year, from.year + 1]) {
    const date = eventDate(event, year);
    if (compareDates(date, from) >= 0) return date;
  }
  return eventDate(event, from.year + 2);
}
