"use client";

import { useEffect } from "react";

/** Registers the offline fallback worker in production builds only. */
export function ServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;

    navigator.serviceWorker.register("/sw.js").catch(() => {
      // Offline support is best effort; the app works without it.
    });
  }, []);

  return null;
}
