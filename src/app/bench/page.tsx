import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { BenchRunner } from "./bench-runner";

export const metadata: Metadata = {
  title: "Render benchmark",
};

export default function BenchPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return <BenchRunner />;
}
