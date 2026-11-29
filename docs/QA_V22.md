# LIFE OS v22 — Performance / Code Splitting

## Scope
v22 menerapkan `React.lazy` + `Suspense` pada screen/modal feature modules agar bundle awal tidak harus memuat seluruh layar LIFE OS sekaligus. Loading fallback memakai skeleton dan accessible status.

## Lazy modules
- e-wallet: HomeView, ActivityView, ProfileView
- bisnis: BusinessView
- keuangan: FinanceOverview, RecurringView
- settings/recovery: ThemeSettings, SecuritySettings, RecoverySettings, NotificationSettings
- import/export/search: ExportModal, SearchModal
- productivity: TemplatesView, DueList, WeeklyModal
- workspace: WorkspaceSheet, WorkspaceChip
- onboarding/lock/Drive: OnboardingFlow, LockScreen, DriveBackup

## Validation
- Source regression: 9/9 checks v22.
- Full suite: 17/17 suites lulus.
- Production build: belum dijalankan karena dependency `node_modules` tidak tersedia di environment pembuatan ZIP.
- Browser E2E: tetap menjadi job CI dari v21 dan tidak diklaim lulus lokal tanpa browser/dependency.
