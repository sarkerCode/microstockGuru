import type { Metadata } from "next";
import { notFound } from "next/navigation";

import {
  findLegalDocument,
  LEGAL_DOCUMENTS,
  renderLegalText,
} from "@/features/legal/documents";

export function generateStaticParams() {
  return LEGAL_DOCUMENTS.map((document) => ({ slug: document.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const document = findLegalDocument(slug);
  return { title: document?.title ?? "Legal" };
}

export default async function LegalPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const document = findLegalDocument(slug);
  if (!document) notFound();

  const contact = process.env.NEXT_PUBLIC_CONTACT_EMAIL;

  return (
    <article className="mx-auto w-full max-w-3xl space-y-6 px-4 py-12">
      <header className="space-y-2">
        <h1 className="font-heading text-3xl font-bold tracking-tight">
          {document.title}
        </h1>
        <p className="text-xs text-muted-foreground">
          Updated {document.updated}
        </p>
        <p className="text-sm text-muted-foreground">{document.intro}</p>
      </header>

      <nav aria-label="Legal documents" className="flex flex-wrap gap-2 text-xs">
        {LEGAL_DOCUMENTS.map((item) => (
          <a
            key={item.slug}
            href={`/legal/${item.slug}`}
            className={`rounded-full border px-2.5 py-1 underline-offset-4 hover:underline ${
              item.slug === document.slug ? "bg-secondary" : ""
            }`}
          >
            {item.title}
          </a>
        ))}
      </nav>

      {document.sections.map((section) => (
        <section key={section.heading} className="space-y-2">
          <h2 className="text-lg font-semibold">{section.heading}</h2>
          {section.paragraphs.map((paragraph) => (
            <p key={paragraph} className="text-sm leading-relaxed text-muted-foreground">
              {renderLegalText(paragraph, contact)}
            </p>
          ))}
        </section>
      ))}
    </article>
  );
}
