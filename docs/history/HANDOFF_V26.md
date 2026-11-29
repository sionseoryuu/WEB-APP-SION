# LIFE OS v26 — Data Layer & Maintainability

## Scope
v26 extracts deterministic application data templates and local persistence/security helpers from `src/App.jsx` into focused feature modules without changing the storage keys, JSON shapes, or public UI behavior.

## Changes
- `src/features/dataModel.js`
  - `effectiveBudgets`
  - `createInitialState`
  - `createEmptyState`
  - `createWorkspaceFromSetup`
- `src/features/storage.js`
  - workspace/account storage key helpers
  - saved-workspace reader
  - workspace key derivation
  - client PBKDF2 password hashing/verification
- `App.jsx` now imports these domain helpers instead of owning their implementations.
- Added `tests/t_v26.mjs` for regression coverage of the new boundaries.

## Compatibility
- Existing `localStorage` key names are unchanged.
- Existing workspace state shapes are unchanged.
- Existing PBKDF2 format and legacy password-hash fallback are unchanged.
- JSON import/export format is unchanged.
- No visual theme or navigation behavior intentionally changed.

## Validation
- 21/21 Node test suites pass.
- 10/10 v26 boundary checks pass.
- Production build was not executed in this environment because npm dependencies are not installed here.
