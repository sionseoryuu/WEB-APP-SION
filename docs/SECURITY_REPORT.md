# LIFE OS Security Report — v20

## Scope

v20 hardens the deployment boundary rather than pretending browser `localStorage` is encrypted. The app remains client-side/offline-first.

## Added

- Static-host response header configuration in `public/_headers`.
- Vercel response-header configuration in `vercel.json`.
- CSP with `object-src 'none'`, `frame-ancestors 'none'`, explicit script/connect/frame sources, and Google Identity Services compatibility.
- `Referrer-Policy: strict-origin-when-cross-origin`.
- `Permissions-Policy` disables microphone, geolocation, payment, and USB while allowing camera for receipt/QR features.
- `X-Content-Type-Options: nosniff`.
- `X-Frame-Options: DENY`.
- COOP `same-origin-allow-popups` to preserve OAuth popup flows.

## Remaining boundary

Application data is still stored locally in browser storage and is not transparently encrypted at rest. Encrypted JSON export remains the portable encrypted-backup mechanism.

## Deployment note

Prefer HTTP response headers supplied by the hosting platform/CDN. The existing HTML CSP remains useful as a baseline, but an HTTP CSP is the authoritative deployment control.
