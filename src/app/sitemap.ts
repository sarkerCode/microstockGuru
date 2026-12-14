import type { MetadataRoute } from "next";

const baseUrl = () =>
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

const PATHS = [
  "",
  "/studio/pattern",
  "/studio/png",
  "/studio/jpg",
  "/metadata",
  "/calendar",
  "/gallery",
  "/sign-in",
  "/sign-up",
  "/legal/terms",
  "/legal/privacy",
  "/legal/content-license",
  "/legal/dmca",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const base = baseUrl();
  return PATHS.map((path) => ({
    url: `${base}${path}`,
    changeFrequency: path === "" || path === "/gallery" ? "weekly" : "monthly",
    priority: path === "" ? 1 : 0.6,
  }));
}
