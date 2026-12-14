export type LegalSlug = "terms" | "privacy" | "content-license" | "dmca";

export type LegalSection = {
  heading: string;
  paragraphs: string[];
};

export type LegalDocument = {
  slug: LegalSlug;
  title: string;
  updated: string;
  intro: string;
  sections: LegalSection[];
};

const CONTACT_TOKEN = "{{contact}}";
const CONTACT_FALLBACK =
  "the contact address published by the site operator (configure NEXT_PUBLIC_CONTACT_EMAIL)";

export const LEGAL_DOCUMENTS: LegalDocument[] = [
  {
    slug: "terms",
    title: "Terms of Service",
    updated: "2026-12-14",
    intro:
      "These terms cover your use of microstockGuru, its studios and, when you create an account, cloud features such as saving designs and the public gallery.",
    sections: [
      {
        heading: "Accounts",
        paragraphs: [
          "You must be old enough to enter a binding agreement where you live. Keep your credentials safe; you are responsible for activity under your account.",
          "Roles (user, admin) are assigned by the operators only. Nothing a client sends can change them.",
        ],
      },
      {
        heading: "Your designs",
        paragraphs: [
          "You keep ownership of what you create. See the Content License for the permission you give us to run the service.",
        ],
      },
      {
        heading: "AI features (bring your own key)",
        paragraphs: [
          "AI assistance is optional and off unless you add a provider key. Keys stay in your browser session, requests go directly to the provider, and you are responsible for that provider's terms and costs.",
        ],
      },
      {
        heading: "Acceptable use",
        paragraphs: [
          "Do not break the service's security, overload it, scrape it, or use it for unlawful content. Reported designs are reviewed and may be hidden or removed.",
        ],
      },
      {
        heading: "Availability and liability",
        paragraphs: [
          'The service is provided "as is" without warranties. To the extent permitted by law, our liability is limited. Features may change or be discontinued.',
        ],
      },
      {
        heading: "Changes and contact",
        paragraphs: [
          "We may update these terms; continued use after an update means acceptance. Questions: " +
            CONTACT_TOKEN +
            ".",
        ],
      },
    ],
  },
  {
    slug: "privacy",
    title: "Privacy Policy",
    updated: "2026-12-14",
    intro:
      "This policy explains what microstockGuru stores, what it deliberately does not, and the choices you have.",
    sections: [
      {
        heading: "What we collect",
        paragraphs: [
          "Account details (name, email, password hash), the designs, collections and favorites you choose to save, session cookies, privacy-friendly page analytics, and short-lived rate-limit counters.",
        ],
      },
      {
        heading: "What we never collect",
        paragraphs: [
          "Files you upload to the metadata tools are parsed in your browser and never sent to a server. BYOK AI keys stay in your browser session: never in our database, localStorage or logs. No ad trackers, no cross-site profiles, no selling of personal data.",
        ],
      },
      {
        heading: "Processors",
        paragraphs: [
          "Vercel (hosting and analytics), Neon (database), Resend (email delivery) and Upstash (rate limiting). Each processes data only to provide the service.",
        ],
      },
      {
        heading: "Your rights",
        paragraphs: [
          "You can update your profile or delete your account from the account page. Deletion removes personal data and anonymizes audit-log references. Depending on where you live you may also have rights to access, correct, export or object; contact " +
            CONTACT_TOKEN +
            ".",
        ],
      },
      {
        heading: "Retention",
        paragraphs: [
          "Personal data is kept while your account exists. Audit rows are kept for security after erasure without a link to you. Backups rotate within 30 days. Rate-limit counters expire in minutes.",
        ],
      },
    ],
  },
  {
    slug: "content-license",
    title: "Content License",
    updated: "2026-12-14",
    intro:
      "Short version: your designs stay yours. We only get the limited permission needed to store, render and show them.",
    sections: [
      {
        heading: "What you grant us",
        paragraphs: [
          "You grant microstockGuru a non-exclusive, worldwide license to store, reproduce, render and display your designs only to operate the features you use - for example generating thumbnails or listing a design you published in the gallery. This license ends when the content is deleted, except for copies in backups that rotate out.",
        ],
      },
      {
        heading: "Selling your work",
        paragraphs: [
          "You keep the right to sell, license or distribute your designs anywhere. Uploading to a marketplace is your decision and under your marketplace agreement, not ours.",
        ],
      },
      {
        heading: "Third-party rights",
        paragraphs: [
          "Only upload or publish designs you have the right to use. Infringing content is removed when reported (see DMCA).",
        ],
      },
      {
        heading: "AI disclosure",
        paragraphs: [
          "Patterns are drawn by deterministic code. If you use AI assistance for metadata or other text, you are responsible for disclosing it where a marketplace or the law requires it.",
        ],
      },
    ],
  },
  {
    slug: "dmca",
    title: "Copyright and DMCA",
    updated: "2026-12-14",
    intro:
      "If your copyrighted work appears on microstockGuru without permission, send a takedown notice; we remove or disable access to the material promptly.",
    sections: [
      {
        heading: "A takedown notice should include",
        paragraphs: [
          "Your name and contact details, identification of the copyrighted work, the exact URL of the material, a statement of good-faith belief that the use is unauthorized, a statement under penalty of perjury that the notice is accurate and you are authorized to act, and your physical or electronic signature.",
        ],
      },
      {
        heading: "Counter-notice",
        paragraphs: [
          "If your content was removed by mistake, you can reply with a counter-notice: identification of the removed material and its location, a statement under penalty of perjury that you believe removal was a mistake, your contact details and consent to the jurisdiction of a competent court, and your signature.",
        ],
      },
      {
        heading: "Repeat infringers",
        paragraphs: [
          "Accounts that repeatedly post infringing designs are banned.",
        ],
      },
      {
        heading: "Contact",
        paragraphs: ["Send notices to " + CONTACT_TOKEN + "."],
      },
    ],
  },
];

/** Replaces the contact token; never leaves the raw token in output. */
export function renderLegalText(
  text: string,
  contactEmail: string | undefined,
): string {
  if (!text.includes(CONTACT_TOKEN)) return text;
  return text.replace(
    CONTACT_TOKEN,
    contactEmail ? contactEmail : CONTACT_FALLBACK,
  );
}

export function findLegalDocument(slug: string): LegalDocument | undefined {
  return LEGAL_DOCUMENTS.find((document) => document.slug === slug);
}
