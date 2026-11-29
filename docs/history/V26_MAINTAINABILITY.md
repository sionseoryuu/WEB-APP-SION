# v26 Maintainability Notes

The largest maintainability hotspot remains `src/App.jsx`. v26 deliberately takes a low-risk first step: deterministic data construction and persistence/security helpers are moved behind explicit module boundaries before larger UI/domain refactors.

## Next safe extraction targets
1. Financial calculation engine (`formatMoney`, date utilities, habit streak, reporting projections).
2. Reusable UI primitives and modal infrastructure.
3. Workspace/account orchestration hook.
4. Feature-domain hooks for finance, productivity, and business.

These should be extracted incrementally with regression tests between each boundary change.
