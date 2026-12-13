import type {
  CalendarCategory,
  CalendarEvent,
  CalendarRegion,
  DateRule,
} from "./types";

/**
 * Sources are stable Wikipedia articles or official pages. `lastVerified`
 * records when the link was last checked; recheck links when online (M11).
 */
export const CALENDAR_LAST_VERIFIED = "2026-12-14";

const event = (
  id: string,
  name: string,
  category: CalendarCategory,
  regions: CalendarRegion[],
  rule: DateRule,
  sourceUrl: string,
  keywords: string[],
): CalendarEvent => ({
  id,
  name,
  category,
  regions,
  rule,
  sourceUrl,
  lastVerified: CALENDAR_LAST_VERIFIED,
  keywords,
});

const GLOBAL: CalendarRegion[] = ["global"];
const US: CalendarRegion[] = ["north-america"];
const EU: CalendarRegion[] = ["europe"];
const ASIA: CalendarRegion[] = ["asia"];
const LATAM: CalendarRegion[] = ["latin-america"];
const OCEANIA: CalendarRegion[] = ["oceania"];
const MENA: CalendarRegion[] = ["middle-east"];
const AFRICA: CalendarRegion[] = ["africa"];

const wiki = (page: string) => `https://en.wikipedia.org/wiki/${page}`;

export const CALENDAR_EVENTS: CalendarEvent[] = [
  event("new-year", "New Year's Day", "holiday", GLOBAL, { kind: "fixed", month: 1, day: 1 }, wiki("New_Year"), ["new year", "celebration", "january"]),
  event("valentines", "Valentine's Day", "cultural", GLOBAL, { kind: "fixed", month: 2, day: 14 }, wiki("Valentine%27s_Day"), ["love", "romance", "february", "shopping"]),
  event("womens-day", "International Women's Day", "observance", GLOBAL, { kind: "fixed", month: 3, day: 8 }, wiki("International_Women%27s_Day"), ["women", "equality", "march"]),
  event("fools-day", "April Fools' Day", "cultural", GLOBAL, { kind: "fixed", month: 4, day: 1 }, wiki("April_Fools%27_Day"), ["funny", "prank", "april"]),
  event("earth-day", "Earth Day", "observance", GLOBAL, { kind: "fixed", month: 4, day: 22 }, wiki("Earth_Day"), ["nature", "environment", "april"]),
  event("may-day", "May Day", "holiday", EU, { kind: "fixed", month: 5, day: 1 }, wiki("May_Day"), ["spring", "labour", "may"]),
  event("childrens-day", "Children's Day", "observance", [...ASIA, ...GLOBAL], { kind: "fixed", month: 6, day: 1 }, wiki("Children%27s_Day"), ["kids", "family", "june"]),
  event("halloween", "Halloween", "cultural", GLOBAL, { kind: "fixed", month: 10, day: 31 }, wiki("Halloween"), ["spooky", "costume", "october"]),
  event("singles-day", "Singles' Day", "shopping", ASIA, { kind: "fixed", month: 11, day: 11 }, wiki("Singles%27_Day"), ["shopping", "sales", "november"]),
  event("christmas", "Christmas", "holiday", GLOBAL, { kind: "fixed", month: 12, day: 25 }, wiki("Christmas"), ["christmas", "gifts", "december", "winter"]),
  event("new-years-eve", "New Year's Eve", "cultural", GLOBAL, { kind: "fixed", month: 12, day: 31 }, wiki("New_Year%27s_Eve"), ["party", "countdown", "december"]),

  event("good-friday", "Good Friday", "religious", GLOBAL, { kind: "easter", calendar: "west", offsetDays: -2 }, wiki("Good_Friday"), ["easter", "christian", "spring"]),
  event("easter", "Easter Sunday", "religious", GLOBAL, { kind: "easter", calendar: "west", offsetDays: 0 }, wiki("Easter"), ["easter", "spring", "eggs", "family"]),
  event("pentecost", "Pentecost", "religious", EU, { kind: "easter", calendar: "west", offsetDays: 49 }, wiki("Pentecost"), ["christian", "church", "spring"]),
  event("orthodox-easter", "Orthodox Easter", "religious", EU, { kind: "easter", calendar: "orthodox", offsetDays: 0 }, wiki("Easter"), ["easter", "orthodox", "spring"]),
  event("orthodox-christmas", "Orthodox Christmas", "religious", EU, { kind: "fixed", month: 1, day: 7 }, wiki("Christmas"), ["christmas", "orthodox", "january"]),

  event("mlk-day", "Martin Luther King Jr. Day", "holiday", US, { kind: "nth-weekday", month: 1, weekday: 1, nth: 3 }, wiki("Martin_Luther_King_Jr._Day"), ["civil rights", "january", "american"]),
  event("presidents-day", "Presidents' Day", "holiday", US, { kind: "nth-weekday", month: 2, weekday: 1, nth: 3 }, wiki("Presidents%27_Day"), ["american", "february", "history"]),
  event("mothers-day-us", "Mother's Day (US)", "cultural", US, { kind: "nth-weekday", month: 5, weekday: 0, nth: 2 }, wiki("Mother%27s_Day"), ["mother", "family", "may", "flowers"]),
  event("memorial-day", "Memorial Day", "holiday", US, { kind: "nth-weekday", month: 5, weekday: 1, nth: -1 }, wiki("Memorial_Day"), ["american", "may", "summer"]),
  event("fathers-day-us", "Father's Day (US)", "cultural", US, { kind: "nth-weekday", month: 6, weekday: 0, nth: 3 }, wiki("Father%27s_Day"), ["father", "family", "june"]),
  event("independence-day-us", "Independence Day (US)", "holiday", US, { kind: "fixed", month: 7, day: 4 }, wiki("Independence_Day_(United_States)"), ["july", "fireworks", "american"]),
  event("labor-day-us", "Labor Day (US)", "holiday", US, { kind: "nth-weekday", month: 9, weekday: 1, nth: 1 }, wiki("Labor_Day"), ["american", "september"]),
  event("juneteenth", "Juneteenth", "holiday", US, { kind: "fixed", month: 6, day: 19 }, wiki("Juneteenth"), ["american", "history", "june"]),
  event("veterans-day", "Veterans Day", "holiday", US, { kind: "fixed", month: 11, day: 11 }, wiki("Veterans_Day"), ["american", "november", "military"]),
  event("thanksgiving-us", "Thanksgiving (US)", "holiday", US, { kind: "nth-weekday", month: 11, weekday: 4, nth: 4 }, wiki("Thanksgiving_(United_States)"), ["thanksgiving", "family", "november", "autumn"]),
  event("canada-day", "Canada Day", "holiday", US, { kind: "fixed", month: 7, day: 1 }, wiki("Canada_Day"), ["canada", "july"]),
  event("thanksgiving-ca", "Thanksgiving (Canada)", "holiday", US, { kind: "nth-weekday", month: 10, weekday: 1, nth: 2 }, wiki("Thanksgiving_(Canada)"), ["canada", "october", "autumn"]),
  event("day-of-the-dead", "Día de los Muertos", "cultural", LATAM, { kind: "fixed", month: 11, day: 2 }, wiki("Day_of_the_Dead"), ["mexico", "november", "altar"]),
  event("cinco-de-mayo", "Cinco de Mayo", "cultural", LATAM, { kind: "fixed", month: 5, day: 5 }, wiki("Cinco_de_Mayo"), ["mexico", "may", "celebration"]),

  event("st-patricks", "St. Patrick's Day", "cultural", [...EU, ...US], { kind: "fixed", month: 3, day: 17 }, wiki("Saint_Patrick%27s_Day"), ["irish", "green", "march"]),
  event("bastille-day", "Bastille Day", "holiday", EU, { kind: "fixed", month: 7, day: 14 }, wiki("Bastille_Day"), ["france", "july"]),
  event("bonfire-night", "Bonfire Night", "cultural", EU, { kind: "fixed", month: 11, day: 5 }, wiki("Guy_Fawkes_Night"), ["uk", "fireworks", "november"]),
  event("boxing-day", "Boxing Day", "holiday", EU, { kind: "fixed", month: 12, day: 26 }, wiki("Boxing_Day"), ["uk", "december", "shopping"]),
  event("midsummer", "Midsummer", "seasonal", EU, { kind: "fixed", month: 6, day: 24 }, wiki("Midsummer"), ["summer", "june", "nordic"]),

  event("lunar-new-year", "Lunar New Year", "cultural", ASIA, { kind: "moon", phase: "new", notBeforeMonth: 1, notBeforeDay: 21, offsetDays: 0 }, wiki("Chinese_New_Year"), ["lunar new year", "spring festival", "asia"]),
  event("mid-autumn", "Mid-Autumn Festival", "cultural", ASIA, { kind: "moon", phase: "full", notBeforeMonth: 9, notBeforeDay: 1, offsetDays: 0 }, wiki("Mid-Autumn_Festival"), ["mooncake", "harvest", "asia"]),
  event("diwali", "Diwali", "religious", [...ASIA, ...GLOBAL], { kind: "moon", phase: "new", notBeforeMonth: 10, notBeforeDay: 15, offsetDays: -1 }, wiki("Diwali"), ["lights", "india", "festival"]),
  event("holi", "Holi", "religious", [...ASIA, ...GLOBAL], { kind: "moon", phase: "full", notBeforeMonth: 3, notBeforeDay: 1, offsetDays: 0 }, wiki("Holi"), ["colors", "india", "spring"]),
  event("japan-childrens-day", "Children's Day (Japan)", "cultural", ASIA, { kind: "fixed", month: 5, day: 5 }, wiki("Children%27s_Day_(Japan)"), ["japan", "may", "family"]),

  event("nowruz", "Nowruz", "cultural", MENA, { kind: "fixed", month: 3, day: 20 }, wiki("Nowruz"), ["persian new year", "spring", "march"]),
  event("ramadan-start", "Ramadan begins", "religious", [...MENA, ...GLOBAL], { kind: "islamic", month: 9, day: 1, offsetDays: 0 }, wiki("Ramadan"), ["ramadan", "islam", "fasting"]),
  event("eid-al-fitr", "Eid al-Fitr", "religious", [...MENA, ...GLOBAL], { kind: "islamic", month: 10, day: 1, offsetDays: 0 }, wiki("Eid_al-Fitr"), ["eid", "islam", "celebration"]),
  event("eid-al-adha", "Eid al-Adha", "religious", [...MENA, ...GLOBAL], { kind: "islamic", month: 12, day: 10, offsetDays: 0 }, wiki("Eid_al-Adha"), ["eid", "islam", "sacrifice"]),
  event("islamic-new-year", "Islamic New Year", "religious", MENA, { kind: "islamic", month: 1, day: 1, offsetDays: 0 }, wiki("Islamic_New_Year"), ["islam", "new year"]),
  event("ashura", "Ashura", "religious", MENA, { kind: "islamic", month: 1, day: 10, offsetDays: 0 }, wiki("Ashura"), ["islam", "shia", "remembrance"]),

  event("australia-day", "Australia Day", "holiday", OCEANIA, { kind: "fixed", month: 1, day: 26 }, wiki("Australia_Day"), ["australia", "january"]),
  event("waitangi-day", "Waitangi Day", "holiday", OCEANIA, { kind: "fixed", month: 2, day: 6 }, wiki("Waitangi_Day"), ["new zealand", "february"]),
  event("anzac-day", "Anzac Day", "holiday", OCEANIA, { kind: "fixed", month: 4, day: 25 }, wiki("Anzac_Day"), ["australia", "new zealand", "april"]),

  event("africa-day", "Africa Day", "observance", AFRICA, { kind: "fixed", month: 5, day: 25 }, wiki("Africa_Day"), ["africa", "may", "unity"]),
  event("heritage-day-za", "Heritage Day (South Africa)", "cultural", AFRICA, { kind: "fixed", month: 9, day: 24 }, wiki("Heritage_Day_(South_Africa)"), ["south africa", "september", "culture"]),
];
