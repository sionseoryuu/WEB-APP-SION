# LIFE OS Security Notes — v19

## What changed

- A baseline Content Security Policy is now present in `index.html`. It restricts executable scripts to the application and Google Identity Services, limits network destinations, disables plugin/object content, and limits frame/form/worker sources.
- Referrer and Permissions policies are declared.
- Google Drive OAuth access tokens are session-scoped instead of being persisted in `localStorage`. Closing the browser/tab session removes the cached token. Google expiry remains enforced.

## Important boundary

LIFE OS still stores application data in local browser storage. The PIN/biometric lock protects access through the application UI; it is not equivalent to database encryption or operating-system full-disk encryption.

The encrypted JSON backup feature remains the recommended portable backup format when a passphrase-protected backup is required.

## Deployment

For production hosting, also send equivalent HTTP security headers at the server/CDN layer. A CSP delivered as an HTTP response header is stronger than a meta tag and is the preferred deployment configuration.
