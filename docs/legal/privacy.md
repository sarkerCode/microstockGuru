# microstockGuru Privacy Policy (minimal)

- **Status:** minimal policy for release 1.0; full legal pages land in I4
- **Contact:** `{{CONTACT_EMAIL}}` (configured at deploy; never committed)

## What we collect

| Data | Why | Where |
|---|---|---|
| Email, name, password hash | Account and login | Neon Postgres |
| Designs (recipes only), collections, favorites | Cloud features you choose | Neon Postgres |
| Session cookies | Keep you signed in | Your browser |
| Privacy-friendly page analytics | Understand usage without profiles | Vercel Analytics |
| Short-lived rate-limit counters | Abuse protection | Upstash Redis |

## What we do not collect

- **Uploaded files in the metadata tools stay in your browser.** They are
  parsed locally and never sent to a server.
- **BYOK AI keys** are kept only in your browser session. They are never written
  to our database, localStorage or logs, and requests go directly to the
  provider you choose.
- No ad trackers, no cross-site profiles, no selling of personal data.

## Cookies

Only the cookies needed to keep you signed in and protect forms. No marketing
cookies.

## Processors

Vercel (hosting and analytics), Neon (database), Resend (email delivery),
Upstash (rate limiting). Each processes data only to provide the service.

## Your rights

You can update your profile or delete your account from the account page.
Deletion removes personal data and anonymizes audit-log references; see
`retention.md`. Depending on your jurisdiction you may also have rights to
access, correct, export or object; contact us.

## Retention

See `retention.md`.
