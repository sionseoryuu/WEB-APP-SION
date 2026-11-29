# LIFE OS v29 Handoff

## Scope
Workspace & Data Isolation Hardening.

## Verification
- Added `tests/t_v29.mjs`.
- Full source regression should be run with `npm test`.
- Production build should be run with `npm run build` in an environment with dependencies installed.

## Compatibility
No JSON export/import schema changes. Existing workspace blobs without internal scope metadata are accepted once and stamped.
