# Retention and erasure policy (minimal)

- **Status:** minimal policy for release 1.0; reviewed and expanded in I4

## Retention

| Data | Kept |
|---|---|
| Account, profile | Until you delete the account |
| Designs, collections, favorites, presets you saved | Until you delete them or the account |
| Session and verification tokens | Until expiry (sessions), single-use (verification, reset) |
| Audit log | Security-relevant rows kept after erasure, with no link to you |
| Rate-limit counters | Minutes (short TTL) |
| Backups | Rotated within 30 days |
| BYOK AI keys | Never stored server-side; browser session only |

## Erasure

When you delete your account:

1. You confirm deletion from the account page.
2. Personal data (profile, email, designs, collections, favorites, sessions) is
   removed from the database.
3. `auditLog.actorId` is set to null/anonymized; the security-relevant audit
   rows remain without a link to you.
4. A confirmation is emailed to the address on file.

Operators may also remove content that violates the terms. Reports and
moderation records are kept without the reporter's identity in public views.

## Legal holds

Data may be kept longer when the law requires it; nothing beyond that.

## Contact

`{{CONTACT_EMAIL}}` (configured at deploy; never committed).
