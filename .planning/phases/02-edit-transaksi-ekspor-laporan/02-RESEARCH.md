# Phase 2: Edit Transaksi & Ekspor Laporan - Research

**Researched:** 2026-12-20
**Domain:** Offline-first Expo SDK 58 / React Native 0.88.2 app (SQLite persistence via `expo-sqlite`; local CSV generation; native Android share via `expo-file-system` + `expo-sharing`)
**Confidence:** HIGH (stack, repository, CSV, validation) / MEDIUM (new native modules flagged SUS by the legitimacy gate, Android share behavior derived from upstream source)

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

#### 1. Desain & Alur Edit Transaksi
- **Akses Edit:** Tombol ikon edit pada setiap baris transaksi di `TransactionRow` (Daftar Transaksi dan transaksi terbaru di Dashboard).
- **Form Edit:** Menggunakan kembali `AddTransactionScreen` dalam mode edit (menerima ID transaksi, prefill data lama, tipe transaksi terkunci / immutable).
- **Validasi & Tanggal:** Validasi nominal integer > 0 dan tanggal lokal `YYYY-MM-DD` sama seperti form tambah. Batal edit/kembali tidak mengubah data.
- **Repository & Refresh:** `TransactionRepository.updateTransaction` memperbarui data dan `updated_at` (menjaga `id`, `created_at`, `owner_id`). Setelah simpan sukses, layar otomatis refresh via `useFocusEffect`.

#### 2. Ekspor Laporan CSV
- **Pemicu:** Tombol "Ekspor Laporan" di header/toolbar layar Daftar Transaksi.
- **Cakupan Data:** Mengekspor seluruh data transaksi atau hanya transaksi yang sesuai dengan filter kategori aktif saat ini.
- **Format File:** File CSV UTF-8 dengan kolom: `tanggal,tipe,kategori,nominal,catatan`. Nominal menggunakan bilangan bulat tanpa pemisah ribuan.
- **Mekanisme Sharing:** Menggunakan `expo-file-system` untuk menulis file lokal sementara dan `expo-sharing` untuk membuka share sheet native Android.
- **State & Error:** Menampilkan indikator loading/disabled saat proses ekspor berlangsung dan pesan error via `Alert.alert()` jika gagal.

### the agent's Discretion

No `## the agent's Discretion` section is present in `02-CONTEXT.md`. Implementation choices not locked by CONTEXT.md or the approved `02-UI-SPEC.md` are recorded in the Assumptions Log and Open Questions below; the approved UI-SPEC fixes exact copy, tokens, layout, and flow (`02-UI-SPEC.md` status `approved`, 2026-12-20, 2 non-blocking FLAGs) [VERIFIED: .planning/phases/02-edit-transaksi-ekspor-laporan/02-UI-SPEC.md:1-9].

### Deferred Ideas (OUT OF SCOPE)

- Ekspor laporan ke format PDF atau Excel (ditunda untuk kesederhanaan MVP lokal).
- Cloud sync dan sharing data keluarga/pasangan (dijadwalkan untuk Phase 3).

</user_constraints>

<phase_requirements>
## Phase Requirements

Roadmap Phase 2 has no `REQ-*` ID scheme; the 6 requirement bullets from `.planning/ROADMAP.md:37-42` are used as the rows [VERIFIED: .planning/ROADMAP.md:37-42].

| ID | Description | Research Support |
|----|-------------|------------------|
| P2-01 | **Edit transaksi:** edit action on transaction rows (Transaction List and Dashboard recent list), edit form prefilled by reusing `AmountInput` and `CategoryChips`, fixed transaction type (`'income' \| 'expense'`), validation amount integer > 0 (`/^\d+$/` + `Number.isSafeInteger`) and valid local `YYYY-MM-DD` date. | `TransactionRow`/`RecentTransactionsList`/`TransactionListScreen`/`DashboardScreen` extension points verified; `AddTransactionScreen` reuse via discriminated `transactionId` prop; existing `validateAmount`/`isValidDateString` reused verbatim; `useLocalSearchParams` + `src/app/transactions/edit.tsx` route; UI-SPEC surface contract A/B. |
| P2-02 | **Repository update:** update transaction by `id` refreshing `updated_at` without changing `id`, `created_at`, and `owner_id`, still no `any` type. | `TransactionRepository` currently has only `create/list/getSummary/delete`; add `getById` + `updateTransaction` using parameterized `?` SQL, `runAsync` → `SQLiteRunResult.changes`, never touching `id/type/created_at/owner_id`; strict TS typing; unit-tested with mocked `SQLiteDatabase`. |
| P2-03 | **Keamanan data edit:** cancelling edit / going back does not change data; after successful save, Dashboard and Transaction List auto-refresh via `useFocusEffect`. | Both screens already reload in `useFocusEffect` (list on `selectedCategory` change/focus; dashboard on focus); edit screen uses local state only and no DB write on back; success calls `router.back()`; only `updateTransaction` writes. |
| P2-04 | **Ekspor laporan:** "Ekspor Laporan" button on Transaction List, generate UTF-8 CSV (`tanggal`, `tipe`, `kategori`, `nominal`, `catatan`; integer amount without thousand separators) from local SQLite for all data or active category filter, then share via native Android share sheet (`expo-file-system` + `expo-sharing`), still offline with no backend. | `repo.list(selectedCategory ? { category: selectedCategory } : undefined)`; pure `formatTransactionsCsv` (RFC 4180 quoting, raw nominal digits, stored `income`/`expense`); SDK 58 `new File(Paths.cache, ...)` + `file.write(csv)`; `Sharing.isAvailableAsync()` + `Sharing.shareAsync(file.uri, { mimeType: 'text/csv', dialogTitle: 'Bagikan Laporan CSV' })`; no network path. |
| P2-05 | **State & error UI:** export button shows loading/disabled while running and clear error if it fails; all UI follows `DESIGN.md` (dark theme, `src/theme/` tokens, `@expo/vector-icons` icons, touch target ≥ 44px, no web UI/Tailwind libs). | UI-SPEC contracts A/B/C: `isExporting` disabled/busy state + `ActivityIndicator`, zero-row and failure `Alert.alert` copy, edit loading/not-found/save-error states; zero new colors/sizes/libraries; `Ionicons` from existing `@expo/vector-icons`; 44×44 icon buttons, 48px CTAs. |
| P2-06 | **Verifikasi:** `npx tsc --noEmit`, `npx expo lint`, unit tests for repository update and CSV format helper, plus Android UAT (edit, cancel edit, export, share sheet). | Baseline `npx tsc --noEmit`, `npx expo lint`, `npx jest --ci --runInBand` all pass (10 tests); `jest-expo` preset already configured; Wave 0 adds `src/__tests__/csv.test.ts` + `src/__tests__/transactionRepository.test.ts`; typed routes must be regenerated before `tsc`; Android device/emulator + share sheet required for UAT (`adb` not on PATH). |

</phase_requirements>

## Project Constraints (from AGENTS.md)

Extracted verbatim-actionable directives from `AGENTS.md` (must be honored by plans; treat as locked) [VERIFIED: AGENTS.md:1-42]:

- **Do not trust training data for Expo/RN APIs:** read the `expo` major in `package.json` (`~58.1.4` [VERIFIED: package.json:9]) and fetch the matching versioned docs `https://docs.expo.dev/versions/v58.0.0/` / `https://docs.expo.dev/llms.txt` before coding against an Expo API [VERIFIED: AGENTS.md:3-9].
- **Install command:** ALWAYS use `npx expo install <package>` instead of `npm/yarn/pnpm/bun add` (use `bunx` only if `bun.lock` is present; this repo has `package-lock.json`, no `bun.lock`) [VERIFIED: AGENTS.md:13-16].
- **Definition of done:** run `npx expo lint` and `npx tsc --noEmit` before declaring any task done [VERIFIED: AGENTS.md:18-24].
- **Routing:** use Expo Router for all navigation; routes live in `src/app/` (every file there is a screen; `_layout.tsx` defines navigators); keep non-route code (components, hooks, utils) outside `src/app/`; import `Link`, `router`, and `useLocalSearchParams` from `expo-router` [VERIFIED: AGENTS.md:26-30].
- **CNG:** `ios/` and `android/` directories do not exist and are generated; never create or edit them by hand — configure native behavior in `app.json` and config plugins [VERIFIED: AGENTS.md:39] (verified absent on disk this session).
- **Native modules in Expo Go:** Expo Go includes only bundled native modules; after adding a native library the app needs a development build (`npx expo run:ios|android` or `eas build --profile development`) [VERIFIED: AGENTS.md:40]. For Phase 2, both `expo-file-system` and `expo-sharing` are listed as **Included in Expo Go** by the SDK 58 docs [CITED: https://docs.expo.dev/versions/v58.0.0/sdk/filesystem.md] [CITED: https://docs.expo.dev/versions/v58.0.0/sdk/sharing.md], so a dev build is not required for these two — only reinstall/restart the Expo Go app after `npx expo install`.
- **Prefer Expo modules:** prefer recommended Expo modules over third-party libraries and check available skills before adding dependencies [VERIFIED: AGENTS.md:41].
- **Design doc mandatory:** read `DESIGN.md` at project root before creating or changing UI components, StyleSheets, color palette, typography, or layout [VERIFIED: AGENTS.md:42] (`DESIGN.md` exists at root this session).
- **Phase/roadmap constraints inherited:** code stays `any`-free (`ROADMAP.md:38` "tetap tanpa tipe `any`" [VERIFIED: .planning/ROADMAP.md:38]); no web UI library / Tailwind [VERIFIED: .planning/ROADMAP.md:41]; UI-SPEC adds zero new colors/type sizes/weights/spacing/UI libraries [VERIFIED: .planning/phases/02-edit-transaksi-ekspor-laporan/02-UI-SPEC.md:15].

## Summary

Phase 2 adds two local-only capabilities to UangKu: editing a stored transaction through a reused `AddTransactionScreen` (route `src/app/transactions/edit.tsx`, immutable `type`) and exporting the filtered or full transaction list as a UTF-8 CSV file handed to the Android share sheet. Every required building block already exists in Phase 1 except three additions: two repository methods (`getById`, `updateTransaction`), a pure CSV formatter, and the two Expo native modules (`expo-file-system`, `expo-sharing`).

The research verified the SDK 58 APIs against versioned Expo docs and the installed package sources: `expo-file-system` must use the new `File`/`Paths` class API (legacy `writeAsStringAsync` helpers throw at runtime), `File.write()` auto-creates and overwrites the cache file, and `Sharing.shareAsync()` resolves only after the Android chooser activity returns — so the export button stays busy while the share sheet is open. The `@expo/vector-icons` `Ionicons` component, the validation helpers, theme tokens, and the Jest/`jest-expo` test harness are all already in the repo. Typed routes (`experiments.typedRoutes: true`) mean `.expo/types/router.d.ts` must be regenerated after the new edit route file is created or `npx tsc --noEmit` will reject `/transactions/edit`.

The package legitimacy gate flags both new packages as `SUS` (`too-new`) because their current SDK 58 patches were published days ago (2026-11-26 and 2026-12-12) — despite being official Expo-owned packages with millions of weekly downloads, no postinstall scripts, and `expo-file-system` already present transitively. Per the gate protocol both are kept with inline warnings and the planner must insert a `checkpoint:human-verify` task before installing.

**Primary recommendation:** Declare both SDK 58 modules via `npx expo install expo-file-system expo-sharing` behind a human-verify checkpoint; add `getById`/`updateTransaction` to `TransactionRepository` with parameterized SQL; extract a pure `formatTransactionsCsv` helper; reuse `AddTransactionScreen` with a discriminated props union (`transactionId`); add the edit route and regenerate typed routes; implement the export button in `TransactionListScreen` using `File(Paths.cache, ...)` + `Sharing.shareAsync`; and cover repository update + CSV formatting with new Jest tests while keeping Android UAT manual.

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Edit entry points (edit icon on rows) | Client (React Native UI) | — | `TransactionRow` owns the button; screens own navigation via `router.push` [VERIFIED: src/features/transactions/components/TransactionRow.tsx:63-70] [VERIFIED: .planning/phases/02-edit-transaksi-ekspor-laporan/02-UI-SPEC.md:58]. |
| Edit route param parsing & screen state (`loading` / `ready` / `not_found`) | Client (React Native UI) | — | Offline local screen; `useLocalSearchParams` supplies `id`, local state holds prefill and submit status; no server tier exists. |
| Transaction read by `id` / update persistence | Database/Storage (SQLite) | Client (React Native UI) | Repository method executes parameterized `SELECT`/`UPDATE`; screen validates and calls it. `updated_at` set in SQL layer. |
| Form validation (amount / date) | Client (React Native UI) | — | Existing pure helpers `validateAmount` and `isValidDateString` run before any DB call [VERIFIED: src/utils/validation.ts:1-23] [VERIFIED: src/utils/date.ts:9-23]. |
| Post-save refresh of Dashboard & List | Client (React Native UI) | Database/Storage (SQLite) | Existing `useFocusEffect` reloads from SQLite when the screen regains focus; no event bus needed [VERIFIED: src/features/transactions/screens/TransactionListScreen.tsx:36-40] [VERIFIED: src/features/transactions/screens/DashboardScreen.tsx:53-57]. |
| Export scope query | Database/Storage (SQLite) | Client (React Native UI) | Same `repo.list(filter)` query as the visible list; scope derived from `selectedCategory` state. |
| CSV serialization | Client (React Native UI) | — | Pure TypeScript helper (`RFC 4180` quoting, raw integer amount); independent of storage and OS. |
| Temporary CSV file write | Client (Device Storage via `expo-file-system`) | — | `new File(Paths.cache, ...)` writes an app-private cache file; no backend/CDN tier. |
| Native share sheet | Device OS (Android Intent chooser via `expo-sharing`) | Client (React Native UI) | `expo-sharing` delegates to Android `ACTION_SEND` + `FileProvider`; UI only awaits `shareAsync` and `isAvailableAsync`. |
| Export loading/error feedback | Client (React Native UI) | Device OS (native `Alert`) | Button state + `ActivityIndicator` in React Native; alerts through `Alert.alert()`. |

## Standard Stack

### Core

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| `expo-file-system` [WARNING: flagged as suspicious — verify before using.] | `~58.0.18` (SDK 58 bundled version) [VERIFIED: node_modules/expo/bundledNativeModules.json:46] | Write the temporary UTF-8 CSV into the app cache directory using the SDK 58 `File`/`Paths` class API | Expo's first-party filesystem module; included in Expo Go; the versioned SDK 58 docs document `new File(Paths.cache, ...)` + `file.write(...)` and warn that legacy top-level helpers throw at runtime [CITED: https://docs.expo.dev/versions/v58.0.0/sdk/filesystem.md]. Already present in `node_modules`/lockfile transitively at 58.0.18, but **not declared** in `package.json` (verified by reading `package.json:5-35`; no `expo-file-system` entry) [VERIFIED: package.json:5-35]. |
| `expo-sharing` [WARNING: flagged as suspicious — verify before using.] | `~58.0.24` (SDK 58 bundled version) [VERIFIED: node_modules/expo/bundledNativeModules.json:85] | Open the native Android share sheet for the local CSV file | Expo's first-party share module; included in Expo Go; SDK 58 docs document `Sharing.isAvailableAsync()` + `Sharing.shareAsync(url, options)` [CITED: https://docs.expo.dev/versions/v58.0.0/sdk/sharing.md]. Not installed yet (`node_modules/expo-sharing` absent) and not declared in `package.json` [VERIFIED: package.json:5-35]. |
| `expo-sqlite` | `~58.0.19` [VERIFIED: package.json:19] | Existing persistence layer; new `runAsync`/`getFirstAsync` queries for edit | Already wired through `SQLiteProvider` and `TransactionRepository`; no new dependency. `runAsync` returns `SQLiteRunResult` with `changes` [VERIFIED: node_modules/expo-sqlite/build/NativeStatement.d.ts:4-13]. |
| `expo-router` | `~58.1.1` [VERIFIED: package.json:17] | New `/transactions/edit` route and `useLocalSearchParams` | Already used for all navigation; `Stack` in `src/app/_layout.tsx` auto-registers every file under `src/app/` [VERIFIED: src/app/_layout.tsx:39-45]. |
| `@expo/vector-icons` (`Ionicons`) | `^15.0.2` (UI-SPEC records resolved 15.1.1) [VERIFIED: package.json:7] [VERIFIED: .planning/phases/02-edit-transaksi-ekspor-laporan/02-UI-SPEC.md:26] | `create-outline`, `share-outline`, `alert-circle-outline` icons | Existing icon library used across Phase 1 components; no new icon dependency [VERIFIED: src/features/transactions/components/TransactionRow.tsx:3]. |

### Supporting

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `jest` + `jest-expo` (existing dev/test deps) | `~30.5.2` / `~58.0.17` (`package.json` has `"jest": { "preset": "jest-expo" }`) [VERIFIED: package.json:24-25] [VERIFIED: package.json:51-53] | Unit tests for repository update/getById and CSV formatting | Always — no new test library required; baseline `npx jest --ci --runInBand` runs 1 suite / 10 tests green. |
| `react-native` `Alert`, `ActivityIndicator` | `0.88.2` [VERIFIED: package.json:28] | Export errors, zero-row alert, edit loading spinner | Zero-row alert, export failure alert, loading indicators per UI-SPEC [VERIFIED: .planning/phases/02-edit-transaksi-ekspor-laporan/02-UI-SPEC.md:68-70] [VERIFIED: .planning/phases/02-edit-transaksi-ekspor-laporan/02-UI-SPEC.md:88-90]. |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| `expo-file-system` class API (`File`/`Paths`) | `expo-file-system/legacy` top-level helpers (`writeAsStringAsync`) | Legacy helpers are deprecated in SDK 58 and "will throw in runtime" — do not use [CITED: https://docs.expo.dev/versions/v58.0.0/sdk/filesystem.md]. |
| `expo-sharing` native share sheet | `Linking.openURL` / custom Android intent module | `Linking` cannot attach a `FileProvider` URI stream; custom native code violates CNG/no-native-edit rule and `expo-sharing` already handles `ACTION_SEND` + URI grants [CITED: https://github.com/expo/expo/blob/sdk-58/packages/expo-sharing/android/src/main/java/expo/modules/sharing/SharingModule.kt]. |
| Pure TypeScript CSV formatter | Third-party CSV library (e.g., `papaparse`, `csv-stringify`) | Not needed: only 5 simple columns + RFC 4180 escaping (≈25 lines), avoids adding an unvetted dependency and keeps formatting unit-testable. `[ASSUMED]` choice of hand-writing the small RFC 4180 escaper (documented under Don't Hand-Roll exceptions). |
| Existing `AddTransactionScreen` extended for edit | A second EditTransactionScreen copy | CONTEXT.md locked decision: reuse `AddTransactionScreen` in edit mode (prefill, locked type, same shell/fields). |

**Installation:**

```bash
# Run behind a checkpoint:human-verify task (both packages rated SUS by legitimacy gate)
npx expo install expo-file-system expo-sharing
```

AGENTS.md requires `npx expo install` (not `npm install`) so versions resolve to SDK 58-compatible values; the expected resolution is `expo-file-system ~58.0.18` and `expo-sharing ~58.0.24` from `bundledNativeModules.json` [VERIFIED: node_modules/expo/bundledNativeModules.json:46] [VERIFIED: node_modules/expo/bundledNativeModules.json:85]. No `app.json` config plugin change is needed: the `expo-sharing` plugin is only for *receiving* shares (`ios.enabled`/`android.enabled` default false) [CITED: https://docs.expo.dev/versions/v58.0.0/sdk/sharing.md]; the library manifest already declares `.SharingFileProvider` for outbound sharing [CITED: https://github.com/expo/expo/blob/sdk-58/packages/expo-sharing/android/src/main/AndroidManifest.xml].

**Version verification (performed this session):**

```bash
npm view expo-file-system version time.modified       # 58.0.18 / 2026-12-18T01:46:30.337Z
npm view expo-sharing version time.modified           # 58.0.24 / 2026-12-18T01:43:50.912Z
npm view expo-file-system scripts.postinstall         # (none)
npm view expo-sharing scripts.postinstall             # (none)
```

Both packages were created in 2018-07-06 and 2019-03-07 respectively [VERIFIED: npm view time.created], are published under the `https://github.com/expo/expo.git` repository, and report ~18.8M and ~7.0M weekly downloads [VERIFIED: gsd-tools query package-legitimacy check]. Neither is tagged `[VERIFIED: npm registry]` because the legitimacy gate verdict is `SUS` (see next section).

## Package Legitimacy Audit

Gate command run this session:

```bash
node .opencode/gsd-core/bin/gsd-tools.cjs query package-legitimacy check --ecosystem npm expo-file-system expo-sharing
```

| Package | Registry | Age / First Published | Downloads | Source Repo | Verdict | Disposition |
|---------|----------|-----------------------|-----------|-------------|---------|-------------|
| `expo-file-system` | npm | created 2018-07-06; current `58.0.18` published 2026-12-12 | 18,846,121/wk | https://github.com/expo/expo.git | `[SUS]` (`too-new`) | **Flagged — planner must add `checkpoint:human-verify` before installing.** Already present transitively at 58.0.18. |
| `expo-sharing` | npm | created 2019-03-07; current `58.0.24` published 2026-11-26 | 7,002,973/wk | https://github.com/expo/expo.git | `[SUS]` (`too-new`) | **Flagged — planner must add `checkpoint:human-verify` before installing.** Not yet in `node_modules`. |

- Signals observed by the gate: `exists: true`, `deprecated: false`, `postinstall: null` for both; the only reason returned was `["too-new"]`, triggered by the recent SDK 58 patch publish dates (`publishedAt` `2026-12-12T00:44:06.117Z` for `expo-file-system@58.0.18`, `2026-11-26T16:26:56.657Z` for `expo-sharing@58.0.24`) [VERIFIED: gsd-tools query package-legitimacy check]. The `too-new` verdict reflects patch recency within the SDK 58 release train, not an unknown publisher: both are first-party Expo packages documented on `docs.expo.dev`, pinned in `node_modules/expo/bundledNativeModules.json` [VERIFIED: node_modules/expo/bundledNativeModules.json:46] [VERIFIED: node_modules/expo/bundledNativeModules.json:85], and listed as included in Expo Go [CITED: https://docs.expo.dev/versions/v58.0.0/sdk/filesystem.md] [CITED: https://docs.expo.dev/versions/v58.0.0/sdk/sharing.md].
- `npm view <pkg> scripts.postinstall` returned no postinstall script for either package [VERIFIED: npm view scripts.postinstall].
- Per protocol, because the verdict is `SUS` (not `OK`), neither package may be tagged `[VERIFIED: npm registry]`; both keep the inline `[WARNING: flagged as suspicious — verify before using.]` tag and the planner must insert a `checkpoint:human-verify` task before the `npx expo install expo-file-system expo-sharing` task.

**Packages removed due to [SLOP] verdict:** none
**Packages flagged as suspicious [SUS]:** `expo-file-system`, `expo-sharing` — planner inserts `checkpoint:human-verify` before each install (a single combined install command needs one checkpoint).

## Architecture Patterns

### System Architecture Diagram

```
ENTRY POINTS
  DashboardScreen ──(onEdit prop → RecentTransactionsList → TransactionRow)
  TransactionListScreen ──(onEdit directly on TransactionRow)
        │
        └─ edit icon press ──► router.push('/transactions/edit', { id })
                                      │
                                      ▼
                        src/app/transactions/edit.tsx
                        useLocalSearchParams → normalize id
                                      │
                                      ▼
                        AddTransactionScreen (edit mode)
                          │
                          ├── load: repo.getById(id)
                          │       ├─ null / throw ──► "Transaksi tidak ditemukan." + "Kembali"
                          │       └─ row ──► prefill amount/category/date/note
                          │                  type locked (badge Masuk/Keluar)
                          │                  CategoryChips(type categories)
                          │                  │
                          │                  └─ submit: validateAmount + isValidDateString
                          │                         ├─ invalid ──► inline error banner
                          │                         └─ valid:
                          │                              repo.updateTransaction(id, {...})
                          │                                 ├─ throw / null ──► inline banner, stay
                          │                                 └─ ok ──► router.back()
                          │                                              │
                          │                                              ▼
                          │                              useFocusEffect reload
                          │                              (Dashboard + Transaction List)
                          │
                          └─ back button / hardware back ──► router.back() (no DB write)

  TransactionListScreen ── "Ekspor Laporan" press
        │
        ▼
  if (isExporting) return  ──►  setIsExporting(true)
        │
        ▼
  repo.list(selectedCategory ? { category } : undefined)
        ├─ 0 rows ──► Alert "Tidak Ada Transaksi" (no file) ──► finally idle
        └─ rows
             ▼
  formatTransactionsCsv(rows)  (pure TS; RFC 4180 + formula-injection guard)
             ▼
  new File(Paths.cache, `uangku-transaksi-${getLocalTodayDate()}.csv`).write(csv)
             ▼
  Sharing.isAvailableAsync() ── false ──► throw ──► catch Alert "Gagal Mengekspor Laporan"
             ▼ true
  Sharing.shareAsync(file.uri, { mimeType: 'text/csv', dialogTitle: 'Bagikan Laporan CSV' })
             ▼
  Android ACTION_SEND chooser (FileProvider URI + read grant)
             ▼
  chooser returns (shared or dismissed = success) ──► finally setIsExporting(false)
```

### Recommended Project Structure

```
src/
├── app/
│   └── transactions/
│       ├── add-expense.tsx       # existing wrapper: <AddTransactionScreen type="expense" /> (unchanged)
│       ├── add-income.tsx        # existing wrapper: <AddTransactionScreen type="income" /> (unchanged)
│       ├── edit.tsx              # NEW route wrapper: read id param → <AddTransactionScreen transactionId={...} />
│       └── list.tsx              # existing wrapper rendering TransactionListScreen (unchanged)
├── features/transactions/
│   ├── components/
│   │   ├── TransactionRow.tsx          # EDIT: add onEdit, trailing vertical action column (edit then delete)
│   │   └── RecentTransactionsList.tsx  # EDIT: new onEdit prop threaded to TransactionRow
│   ├── data/
│   │   └── TransactionRepository.ts    # EDIT: add getById + updateTransaction
│   ├── screens/
│   │   ├── AddTransactionScreen.tsx    # EDIT: edit mode via transactionId, loading/not-found/save states
│   │   ├── TransactionListScreen.tsx   # EDIT: export toolbar + handleEdit + handleExport
│   │   └── DashboardScreen.tsx         # EDIT: wire onEdit → router.push('/transactions/edit')
│   └── utils/
│       ├── summary.ts                  # existing
│       └── csv.ts                      # NEW: CSV_HEADER, escapeCsvField, formatTransactionsCsv
└── __tests__/
    ├── helpers.test.ts                 # existing (10 tests)
    ├── csv.test.ts                     # NEW
    └── transactionRepository.test.ts   # NEW
```

Route files stay thin (param extraction + component render) per AGENTS.md; all logic lives outside `src/app/` [CITED: AGENTS.md].

### Pattern 1: Repository `getById` + `updateTransaction` (parameterized SQL, immutable columns, `changes` guard)

**What:** Add two methods to `TransactionRepository` mirroring existing style (`this.db.runAsync`, `this.db.getFirstAsync<Transaction>`). `updateTransaction` sets only `amount`, `category`, `note`, `date`, and `updated_at`; `id`, `type`, `created_at`, and `owner_id` are never in the `SET` clause and `type` is not even accepted in the input type.

**When to use:** Edit-screen load and save; tests mock `SQLiteDatabase`.

**Existing evidence (verbatim):**

```ts
// src/types/transaction.ts:1
export type TransactionType = 'income' | 'expense';
// src/types/transaction.ts:3-4
export const INCOME_CATEGORIES = ['gaji pokok', 'freelance', 'orang tua', 'lainnya'] as const;
export const EXPENSE_CATEGORIES = ['kebutuhan', 'self-reward', 'tagihan', 'lainnya'] as const;
// src/types/transaction.ts:10-20
export interface Transaction {
  id: string;
  amount: number;
  type: TransactionType;
  category: string;
  note: string | null;
  date: string; // YYYY-MM-DD
  created_at: number;
  updated_at: number;
  owner_id: string | null;
}
```

[VERIFIED: src/types/transaction.ts:1-20]

```sql
-- src/db/database.ts:5-16 (inside db.execAsync template literal)
PRAGMA journal_mode = WAL;
CREATE TABLE IF NOT EXISTS transactions (
  id TEXT PRIMARY KEY NOT NULL,
  amount INTEGER NOT NULL CHECK(amount > 0),
  type TEXT NOT NULL CHECK(type IN ('income', 'expense')),
  category TEXT NOT NULL,
  note TEXT,
  date TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  owner_id TEXT DEFAULT NULL
);
```

[VERIFIED: src/db/database.ts:5-16] — Note: `category` has **no** `CHECK` constraint and `category TEXT NOT NULL` [VERIFIED: src/db/database.ts:10]; indexes exist on `date DESC, created_at DESC`, `type`, `category` [VERIFIED: src/db/database.ts:17-19].

```ts
// src/features/transactions/data/TransactionRepository.ts:5-6
export class TransactionRepository {
  constructor(private db: SQLite.SQLiteDatabase) {}
// src/features/transactions/data/TransactionRepository.ts:48-54 (existing list signature/filters)
  async list(filters?: {
    type?: TransactionType;
    category?: string;
    startDate?: string;
    endDate?: string;
    limit?: number;
  }): Promise<Transaction[]> {
// src/features/transactions/data/TransactionRepository.ts:62-65
    if (filters?.category) {
      query += ' AND category = ?';
      params.push(filters.category);
    }
// src/features/transactions/data/TransactionRepository.ts:75
    query += ' ORDER BY date DESC, created_at DESC';
// src/features/transactions/data/TransactionRepository.ts:82
    const result = await this.db.getAllAsync<Transaction>(query, ...params);
// src/features/transactions/data/TransactionRepository.ts:118-120 (existing delete; there is NO getById / updateTransaction)
  async delete(id: string): Promise<void> {
    await this.db.runAsync('DELETE FROM transactions WHERE id = ?', id);
  }
```

[VERIFIED: src/features/transactions/data/TransactionRepository.ts:5-120] — the file ends at line 121; only `create`, `list`, `getSummary`, and `delete` exist; `getById` and `updateTransaction` must be added.

```ts
// node_modules/expo-sqlite/build/SQLiteDatabase.d.ts:251,255
    runAsync(source: string, params: SQLiteBindParams): Promise<SQLiteRunResult>;
    runAsync(source: string, ...params: SQLiteVariadicBindParams): Promise<SQLiteRunResult>;
// node_modules/expo-sqlite/build/SQLiteDatabase.d.ts:261,265
    getFirstAsync<T>(source: string, params: SQLiteBindParams): Promise<T | null>;
    getFirstAsync<T>(source: string, ...params: SQLiteVariadicBindParams): Promise<T | null>;
// node_modules/expo-sqlite/build/NativeStatement.d.ts:4-13
export interface SQLiteRunResult {
    lastInsertRowId: number;
    changes: number;
}
```

[VERIFIED: node_modules/expo-sqlite/build/SQLiteDatabase.d.ts:251-265] [VERIFIED: node_modules/expo-sqlite/build/NativeStatement.d.ts:4-13] — `runAsync` variadic binding is already used by `create` (`this.db.runAsync(sql, id, data.amount, ...)`) [VERIFIED: src/features/transactions/data/TransactionRepository.ts:21-33]; `getFirstAsync` is already used by `getSummary` [VERIFIED: src/features/transactions/data/TransactionRepository.ts:105].

**Recommended implementation (shape `[ASSUMED]` — method names are locked by CONTEXT/UI-SPEC, exact return shape is not):**

```ts
async getById(id: string): Promise<Transaction | null> {
  return this.db.getFirstAsync<Transaction>(
    'SELECT * FROM transactions WHERE id = ?',
    id
  );
}

async updateTransaction(
  id: string,
  data: {
    amount: number;
    category: string;
    note?: string | null;
    date: string; // YYYY-MM-DD
  }
): Promise<Transaction | null> {
  const now = Date.now();
  const note = data.note?.trim() || null;

  const result = await this.db.runAsync(
    `UPDATE transactions
     SET amount = ?, category = ?, note = ?, date = ?, updated_at = ?
     WHERE id = ?`,
    data.amount,
    data.category,
    note,
    data.date,
    now,
    id
  );

  if (result.changes === 0) {
    return null;
  }
  return this.getById(id);
}
```

- `note` normalization (`data.note?.trim() || null`) matches `create` [VERIFIED: src/features/transactions/data/TransactionRepository.ts:18].
- `null` return when `changes === 0` lets the edit screen show the failure banner if the row was deleted while the form was open; UI-SPEC has no separate "deleted mid-edit" copy, so mapping `null` to `"Gagal menyimpan perubahan ke database."` is an `[ASSUMED]` behavior (see Assumptions Log).
- No `type` parameter means the locked/immutable type cannot be overwritten even accidentally.

### Pattern 2: Shared form with discriminated edit props + load lifecycle

**What:** `AddTransactionScreen` accepts either `{ type: TransactionType }` (create, existing routes) or `{ transactionId: string }` (edit, new route). Keep create behavior byte-for-byte; add a load phase for edit.

**Existing props/state/submit (verbatim):**

```tsx
// src/features/transactions/screens/AddTransactionScreen.tsx:33-49
interface AddTransactionScreenProps {
  type: TransactionType;
}

export function AddTransactionScreen({ type }: AddTransactionScreenProps) {
  const db = useSQLiteContext();
  const repo = React.useMemo(() => new TransactionRepository(db), [db]);
  const safeAreaInsets = useSafeAreaInsets();

  const categories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const [amount, setAmount] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>(categories[0]);
  const [note, setNote] = useState('');
  const [date, setDate] = useState(getLocalTodayDate());
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
```

[VERIFIED: src/features/transactions/screens/AddTransactionScreen.tsx:33-49]

```tsx
// src/features/transactions/screens/AddTransactionScreen.tsx:54-83 (create submit path)
  const handleSubmit = async () => {
    setError(null);
    const validation = validateAmount(amount);
    if (!validation.isValid) {
      setError(validation.error || 'Jumlah tidak valid');
      return;
    }

    if (!isValidDateString(date)) {
      setError('Format tanggal tidak valid (YYYY-MM-DD)');
      return;
    }

    try {
      setIsSubmitting(true);
      await repo.create({
        amount: validation.value,
        type,
        category: selectedCategory,
        note: note.trim() ? note.trim() : null,
        date,
      });
      router.back();
    } catch (err) {
      console.error('Failed to create transaction:', err);
      setError('Gagal menyimpan transaksi ke database.');
    } finally {
      setIsSubmitting(false);
    }
  };
```

[VERIFIED: src/features/transactions/screens/AddTransactionScreen.tsx:54-83]

```tsx
// src/features/transactions/screens/AddTransactionScreen.tsx:98-116 (existing header + type badge)
          <ScreenHeader
            title={isIncome ? 'Tambah Pemasukan' : 'Tambah Pengeluaran'}
            onBack={() => router.back()}
            right={
              <View
                style={[
                  styles.typeBadge,
                  {
                    backgroundColor: isIncome
                      ? colors.incomeSurface
                      : colors.expenseSurface,
                  },
                ]}>
                <ThemedText variant="label" color={isIncome ? 'income' : 'expense'}>
                  {isIncome ? 'Masuk' : 'Keluar'}
                </ThemedText>
              </View>
            }
          />
// src/features/transactions/screens/AddTransactionScreen.tsx:186-200 (existing submit CTA)
            <Pressable
              style={({ pressed }) => [
                styles.submitButton,
                pressed && styles.submitButtonPressed,
                isSubmitting && styles.submitButtonDisabled,
              ]}
              onPress={handleSubmit}
              disabled={isSubmitting}
              accessibilityRole="button"
              accessibilityState={{ disabled: isSubmitting }}
              accessibilityLabel="Simpan transaksi">
              <ThemedText variant="subheading" color="white" style={styles.submitText}>
                {isSubmitting ? 'Menyimpan...' : 'Simpan Transaksi'}
              </ThemedText>
            </Pressable>
```

[VERIFIED: src/features/transactions/screens/AddTransactionScreen.tsx:98-116] [VERIFIED: src/features/transactions/screens/AddTransactionScreen.tsx:186-200]

**Recommended prop contract (recommended, `[ASSUMED]` shape):**

```ts
type AddTransactionScreenProps =
  | { type: TransactionType; transactionId?: undefined }
  | { transactionId: string; type?: undefined };
```

- Discriminated union keeps existing `<AddTransactionScreen type="income" />` and `<AddTransactionScreen type="expense" />` call sites compiling unchanged [VERIFIED: src/app/transactions/add-income.tsx:3-5] [VERIFIED: src/app/transactions/add-expense.tsx:3-5].
- `const isEditMode = transactionId !== undefined;`
- Edit-only state: `const [loadStatus, setLoadStatus] = useState<'loading' | 'ready' | 'not_found'>(isEditMode ? 'loading' : 'ready');` and `const [loadedType, setLoadedType] = useState<TransactionType | null>(null);`. In create mode `loadStatus` is never `'loading'`, so the existing render path is untouched.
- Effect for edit mode:

```tsx
useEffect(() => {
  if (!isEditMode || !transactionId) return;
  let cancelled = false;

  (async () => {
    try {
      const tx = await repo.getById(transactionId);
      if (cancelled) return;
      if (!tx) {
        setLoadStatus('not_found');
        return;
      }
      setLoadedType(tx.type);
      setAmount(String(tx.amount));
      setSelectedCategory(tx.category);
      setNote(tx.note ?? '');
      setDate(tx.date);
      setLoadStatus('ready');
    } catch (err) {
      console.error('Failed to load transaction:', err);
      if (!cancelled) setLoadStatus('not_found');
    }
  })();

  return () => {
    cancelled = true;
  };
}, [isEditMode, transactionId, repo]);
```

- Header title: `loadStatus === 'ready' && loadedType ? (loadedType === 'income' ? 'Edit Pemasukan' : 'Edit Pengeluaran') : isEditMode ? 'Edit Transaksi' : (type === 'income' ? 'Tambah Pemasukan' : 'Tambah Pengeluaran')`; type badge rendered only for create mode or `ready` edit mode [VERIFIED: .planning/phases/02-edit-transaksi-ekspor-laporan/02-UI-SPEC.md:60] [VERIFIED: .planning/phases/02-edit-transaksi-ekspor-laporan/02-UI-SPEC.md:68] [VERIFIED: .planning/phases/02-edit-transaksi-ekspor-laporan/02-UI-SPEC.md:69].
- Categories in edit mode come from `loadedType`: `const categories = (isEditMode ? loadedType : type) === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;` (only rendered once `ready`).
- Submit in edit mode: same validation block; `await repo.updateTransaction(transactionId, { amount: validation.value, category: selectedCategory, note: note.trim() || null, date })`; `null` or throw → `setError('Gagal menyimpan perubahan ke database.')` and stay with values; success → `router.back()` with no success alert [VERIFIED: .planning/phases/02-edit-transaksi-ekspor-laporan/02-UI-SPEC.md:70].
- UI states while loading / not found are rendered inside the existing `formCard` shell (minHeight 240 centered), replacing fields and CTA; back button remains enabled [VERIFIED: .planning/phases/02-edit-transaksi-ekspor-laporan/02-UI-SPEC.md:68-69].
- Back/cancel performs no DB write and no confirmation dialog: header `onBack` already calls `router.back()` [VERIFIED: src/features/transactions/screens/AddTransactionScreen.tsx:100] and Android hardware back pops the stack (predictive back disabled in `app.json` [VERIFIED: app.json:20]) [VERIFIED: .planning/phases/02-edit-transaksi-ekspor-laporan/02-UI-SPEC.md:71].

### Pattern 3: Edit route (`src/app/transactions/edit.tsx`) + typed-route regeneration

**What:** A thin route file reads the `id` query param via `useLocalSearchParams`, normalizes `string | string[]`, and renders `<AddTransactionScreen transactionId={...} />`. Existing `add-income`/`add-expense` routes are untouched.

**Route param hook signature (verbatim from installed `expo-router`):**

```ts
// node_modules/expo-router/build/hooks/useLocalSearchParams.d.ts:5
export declare function useLocalSearchParams<TParams extends UnknownOutputParams = UnknownOutputParams>(): TParams;
// node_modules/expo-router/build/hooks/useLocalSearchParams.d.ts:9
export declare function useLocalSearchParams<TRoute extends RoutePath>(): RouteParams<TRoute>;
// node_modules/expo-router/build/hooks/useLocalSearchParams.d.ts:33
export declare function useLocalSearchParams<TRoute extends RoutePath, TParams extends UnknownOutputParams = UnknownOutputParams>(): RouteParams<TRoute> & TParams;
```

[VERIFIED: node_modules/expo-router/build/hooks/useLocalSearchParams.d.ts:5-33]

```tsx
// src/app/transactions/edit.tsx (NEW)
import { useLocalSearchParams } from 'expo-router';

import { AddTransactionScreen } from '@/features/transactions/screens/AddTransactionScreen';

export default function EditTransactionRoute() {
  const { id } = useLocalSearchParams<{ id?: string | string[] }>();
  const transactionId = Array.isArray(id) ? id[0] : id;

  return <AddTransactionScreen transactionId={transactionId ?? ''} />;
}
```

- Missing/empty `id` resolves through `repo.getById('')` → `null` → the not-found state ("Transaksi tidak ditemukan."), so no separate error branch is required in the route (`[ASSUMED]` choice; UI-SPEC only defines loading / not-found states) [VERIFIED: .planning/phases/02-edit-transaksi-ekspor-laporan/02-UI-SPEC.md:68-69].
- Navigation call locked by UI-SPEC: `router.push({ pathname: '/transactions/edit', params: { id: transaction.id } })` [VERIFIED: .planning/phases/02-edit-transaksi-ekspor-laporan/02-UI-SPEC.md:58].
- Existing wrappers are this same thin shape [VERIFIED: src/app/transactions/add-expense.tsx:1-5].

**Typed routes pitfall (critical):** `app.json` enables `experiments.typedRoutes: true` [VERIFIED: app.json:38-41], and the generated route union currently contains only `/`, `/_sitemap`, `/transactions/add-expense`, `/transactions/add-income`, and `/transactions/list` — **no `/transactions/edit`** [VERIFIED: .expo/types/router.d.ts:8-12]. The declarations are regenerated by `@expo/cli`'s `setupTypedRoutes` → `typedRoutesModule.regenerateDeclarations(...)`; the CLI source explicitly notes typed routes can run without Metro or a server via `expo customize tsconfig.json` [VERIFIED: node_modules/@expo/cli/build/src/start/server/type-generation/routes.js:79-93]. After creating `src/app/transactions/edit.tsx`, regenerate before typechecking (either):

```bash
npx expo customize tsconfig.json   # runs startTypescriptTypeGenerationAsync → writes .expo/types/router.d.ts without a dev server
# or: npx expo start (dev server regenerates and watches)
npx tsc --noEmit
```

`[VERIFIED: node_modules/@expo/cli/build/src/start/server/type-generation/routes.js:79-93]` — verify the exact command during execution; if `expo customize` prompts or alters config, `npx expo start` until the route types generate is the fallback (Open Question OQ-3).

### Pattern 4: Pure CSV formatter (`src/features/transactions/utils/csv.ts`)

**What:** One pure, synchronous, dependency-free module with three exports:

```ts
export const CSV_HEADER = 'tanggal,tipe,kategori,nominal,catatan';

export function escapeCsvField(value: string): string {
  // OWASP CSV injection guard: neutralize cells that a spreadsheet would treat as a formula
  const sanitized = /^[=+\-@\t\r\n\uFF1D\uFF0B\uFF0D\uFF20]/.test(value) ? `'${value}` : value;
  // RFC 4180: quote fields containing comma, quote, CR or LF; double embedded quotes
  if (/[",\r\n]/.test(sanitized)) {
    return `"${sanitized.replace(/"/g, '""')}"`;
  }
  return sanitized;
}

export function formatTransactionsCsv(transactions: readonly Transaction[]): string {
  const rows = transactions.map((tx) =>
    [tx.date, tx.type, tx.category, String(tx.amount), tx.note ?? '']
      .map(escapeCsvField)
      .join(',')
  );
  return [CSV_HEADER, ...rows].join('\r\n');
}
```

- Header is locked verbatim: `tanggal,tipe,kategori,nominal,catatan` [VERIFIED: .planning/phases/02-edit-transaksi-ekspor-laporan/02-CONTEXT.md:32] and [VERIFIED: .planning/phases/02-edit-transaksi-ekspor-laporan/02-UI-SPEC.md:89].
- Row field sources: `tx.date` is local `YYYY-MM-DD` by contract [VERIFIED: src/types/transaction.ts:16]; `tx.type` is stored `'income' | 'expense'` [VERIFIED: src/types/transaction.ts:1] and `CHECK(type IN ('income', 'expense'))` enforces it in SQLite [VERIFIED: src/db/database.ts:9]; `tx.amount` is an `INTEGER` [VERIFIED: src/db/database.ts:8] formatted with `String(tx.amount)` — raw digits, no `formatIDR`, no thousand separators [VERIFIED: .planning/phases/02-edit-transaksi-ekspor-laporan/02-CONTEXT.md:32]; `tx.note` is `string | null` → empty field when `null` [VERIFIED: src/types/transaction.ts:15].
- **RFC 4180:** fields containing line breaks, double quotes, or commas must be enclosed in double quotes, and double quotes inside fields are escaped by doubling them; the MIME type `text/csv` is registered by RFC 4180 [CITED: https://www.rfc-editor.org/rfc/rfc4180]. Record separator `\r\n` and no trailing newline is the chosen convention (`[ASSUMED]` — RFC 4180 allows an optional final CRLF; tests should pin the choice) [CITED: https://www.rfc-editor.org/rfc/rfc4180].
- **CSV formula injection:** OWASP says ensure no cell begins with `=` `+` `-` `@` Tab (0x09) CR (0x0D) LF (0x0A) or full-width variants `＝` `＋` `－` `＠`; a common sanitization is prepending a single quote; wrapping alone is not enough because Excel may strip protections, and checking only the start of raw user input is insufficient because a field separator/quote can start a new cell [CITED: https://owasp.org/www-community/attacks/CSV_Injection]. The regex above covers those characters after RFC 4180 quoting is decided on the sanitized value; note that legitimate notes starting with `-` (e.g. `- makan siang`) will gain a leading `'` (`[ASSUMED]` hardening tradeoff — see Assumptions Log A3 / Open Question OQ-2).
- UTF-8: `File.write(string)` encodes UTF-8 by default (`FileWriteOptions.encoding` defaults to `UTF8`) [CITED: https://docs.expo.dev/versions/v58.0.0/sdk/filesystem.md]; **no BOM** is emitted by the pure helper. Desktop Excel sometimes needs a UTF-8 BOM, so if required it should be prepended only at write time (`await file.write('\uFEFF' + csv)`) without changing the pure formatter/test expectations (`[ASSUMED]`; see Assumptions Log A2 / Open Question OQ-1).
- `escaped header` is a constant so header assertions in tests are exact; `formatTransactionsCsv([])` returns just the header (`[ASSUMED]`; the export flow never calls it with zero rows because the zero-row check happens first) [VERIFIED: .planning/phases/02-edit-transaksi-ekspor-laporan/02-UI-SPEC.md:89].

### Pattern 5: Export flow — state guard, SDK 58 file API, native share, cleanup safety

**What:** `TransactionListScreen` gains an export toolbar and `handleExport` async handler with a re-entrancy guard and `try / catch / finally`.

**SDK 58 file API evidence (verbatim):**

```ts
// node_modules/expo-file-system/build/File.d.ts:118-127
     * Creates an instance of a file. It can be created for any path, and does not need to exist on the filesystem during creation.
     ...
     * const file = new File(Paths.cache, "subdirName", "file.txt");
     ...
    constructor(...uris: (string | File | Directory)[]);
// node_modules/expo-file-system/build/Paths.d.ts:4-8
export declare class Paths extends PathUtilities {
    /**
     * A property containing the cache directory – a place to store files that can be deleted by the system when the device runs low on storage.
     */
    static get cache(): Directory;
// node_modules/expo-file-system/build/internal/NativeFileSystem.types.d.ts:151-160
    write(content: string | Uint8Array | ArrayBuffer, options?: FileWriteOptions): Promise<void>;
    writeSync(content: string | Uint8Array | ArrayBuffer, options?: FileWriteOptions): void;
// node_modules/expo-file-system/build/internal/NativeFileSystem.types.d.ts:185-190
     * @throws Error if the containing folder doesn't exist, the application has no read access to it or the file (or directory with the same path) already exists.
     */
    create(options?: FileCreateOptions): void;
```

[VERIFIED: node_modules/expo-file-system/build/File.d.ts:118-127] [VERIFIED: node_modules/expo-file-system/build/Paths.d.ts:4-8] [VERIFIED: node_modules/expo-file-system/build/internal/NativeFileSystem.types.d.ts:151-190]

```kotlin
// node_modules/expo-file-system/android/src/main/java/expo/modules/filesystem/FileSystemFile.kt:45-61 (create)
  fun create(options: CreateOptions = CreateOptions()) {
    ...
    if (options.overwrite && exists) {
      javaFile.delete()
    }
    ...
    val created = javaFile.createNewFile()
    if (!created) {
      throw UnableToCreateException("file already exists or could not be created")
    }
// node_modules/expo-file-system/android/src/main/java/expo/modules/filesystem/FileSystemFile.kt:95-104 (write)
  fun write(content: String, append: Boolean = false) {
    validateType()
    validatePermission(FilePermissionService.Permission.WRITE)
    if (!exists) {
      create()
    }
    file.outputStream(append).use { outputStream ->
      outputStream.write(content.toByteArray())
    }
  }
```

[VERIFIED: node_modules/expo-file-system/android/src/main/java/expo/modules/filesystem/FileSystemFile.kt:45-62] [VERIFIED: node_modules/expo-file-system/android/src/main/java/expo/modules/filesystem/FileSystemFile.kt:95-104]

- **Consequences:** `File` construction never touches disk; `await file.write(csv)` auto-creates a missing file and overwrites an existing one (`append` defaults to `false`), so **do not call `file.create()`** (it throws `UnableToCreateException` when the file already exists, e.g. a second export on the same day) [VERIFIED: FileSystemFile.kt:45-62] [VERIFIED: FileSystemFile.kt:95-104]. Legacy top-level methods (`writeAsStringAsync`, etc.) are deprecated and "will throw in runtime" in SDK 58 [CITED: https://docs.expo.dev/versions/v58.0.0/sdk/filesystem.md].
- **Share API:** `Sharing.isAvailableAsync(): Promise<boolean>` and `Sharing.shareAsync(url, options?)`, with options `mimeType`, `dialogTitle`, `UTI`, `anchor`; local file URLs only (no local file sharing on web) [CITED: https://docs.expo.dev/versions/v58.0.0/sdk/sharing.md].
- **Android native behavior:** the module resolves the `file://` URL to a `File` and grants a `FileProvider` URI (`context.applicationInfo.packageName + ".SharingFileProvider"`), uses `params.mimeType ?: ... ?: "*/*"`, wraps the `ACTION_SEND` intent in `Intent.createChooser(..., params.dialogTitle)`, adds `FLAG_GRANT_READ_URI_PERMISSION`, and keeps a single `pendingPromise` (a second concurrent `shareAsync` throws `SharingInProgressException`). The promise resolves in `OnActivityResult` after the chooser returns — i.e. **`isExporting` remains `true` while the share sheet is open and resolves when it is dismissed or a target is chosen** [CITED: https://github.com/expo/expo/blob/sdk-58/packages/expo-sharing/android/src/main/java/expo/modules/sharing/SharingModule.kt].
- **Dismissal is not an error:** the native promise resolves normally on return; only a rejected write/share/unavailable check reaches `catch` [CITED: https://github.com/expo/expo/blob/sdk-58/packages/expo-sharing/android/src/main/java/expo/modules/sharing/SharingModule.kt] [VERIFIED: .planning/phases/02-edit-transaksi-ekspor-laporan/02-UI-SPEC.md:89].
- **Cleanup:** do **not** `file.delete()` in `finally`; the receiving app may still open the FileProvider URI after the chooser returns, and `Paths.cache` is explicitly OS-managed storage that may be evicted when storage runs low [VERIFIED: node_modules/expo-file-system/build/Paths.d.ts:5-8] (`[ASSUMED]` tradeoff: the cache file persists until overwritten by the next same-day export or cleared by the OS; see Assumptions Log A6).
- **Flow (UI-SPEC verbatim requirement):** guard `if (isExporting) return`; query `repo.list(selectedCategory ? { category: selectedCategory } : undefined)`; zero rows → no file + `Alert.alert('Tidak Ada Transaksi', 'Belum ada transaksi yang sesuai untuk diekspor.', [{ text: 'OK' }])`; otherwise build UTF-8 CSV, write `new File(Paths.cache, 'uangku-transaksi-{YYYY-MM-DD}.csv')` using `getLocalTodayDate()`, verify `Sharing.isAvailableAsync()`, then `Sharing.shareAsync(file.uri, { mimeType: 'text/csv', dialogTitle: 'Bagikan Laporan CSV' })`; any write/share failure (including sharing unavailable) → `Alert.alert('Gagal Mengekspor Laporan', 'Laporan CSV gagal dibuat atau dibagikan. Pastikan ruang penyimpanan cukup, lalu coba lagi.', [{ text: 'OK' }])`; reset in `finally` [VERIFIED: .planning/phases/02-edit-transaksi-ekspor-laporan/02-UI-SPEC.md:89-90].
- **Filename uniqueness:** fixed same-day name `uangku-transaksi-{YYYY-MM-DD}.csv` is overwritten on re-export (`[ASSUMED]` acceptable per UI-SPEC; avoids accumulating files).
- **No new Android permission is needed** for writing app-private cache or sharing through `FileProvider` (`[ASSUMED]` from `expo-sharing` manifest declaring `.SharingFileProvider` with `grantUriPermissions="true"` [CITED: https://github.com/expo/expo/blob/sdk-58/packages/expo-sharing/android/src/main/AndroidManifest.xml]).

### Anti-Patterns to Avoid

- **Legacy `expo-file-system` API:** using `writeAsStringAsync`/`documentDirectory`/`cacheDirectory` from the package root — deprecated and throws at runtime in SDK 58 [CITED: https://docs.expo.dev/versions/v58.0.0/sdk/filesystem.md].
- **Calling `file.create()` before `file.write()`:** throws on the second same-day export because `create()` rejects an existing file [VERIFIED: node_modules/expo-file-system/android/src/main/java/expo/modules/filesystem/FileSystemFile.kt:45-62].
- **Deleting the CSV in `finally`:** may break the receiving app's read of the FileProvider URI; cache is OS-managed [VERIFIED: node_modules/expo-file-system/build/Paths.d.ts:5-8].
- **Updating `type` (or `id`/`created_at`/`owner_id`) in SQL:** violates the locked immutable-type decision and roadmap P2-02 [VERIFIED: .planning/phases/02-edit-transaksi-ekspor-laporan/02-CONTEXT.md:27] [VERIFIED: .planning/ROADMAP.md:38].
- **String-interpolating `id` into SQL:** always bind with `?` (`getById`, `updateTransaction`) — existing repository style.
- **Using `formatIDR(tx.amount)` in CSV:** nominal must be raw integer digits with no separators [VERIFIED: .planning/phases/02-edit-transaksi-ekspor-laporan/02-CONTEXT.md:32].
- **Naive `join(',')` CSV:** breaks on commas/quotes/newlines in notes and leaves CSV formula injection open [CITED: https://www.rfc-editor.org/rfc/rfc4180] [CITED: https://owasp.org/www-community/attacks/CSV_Injection].
- **Showing a success `Alert` after edit save:** UI-SPEC requires `router.back()` with no success alert [VERIFIED: .planning/phases/02-edit-transaksi-ekspor-laporan/02-UI-SPEC.md:70].
- **Delete-style confirmation on edit:** edit navigation is immediate; only delete uses `confirmDeleteTransaction` [VERIFIED: src/features/transactions/components/confirmation.ts:3-17] [VERIFIED: .planning/phases/02-edit-transaksi-ekspor-laporan/02-UI-SPEC.md:71].
- **Skipping typed-route regeneration:** `router.push({ pathname: '/transactions/edit', ... })` fails `npx tsc --noEmit` until `.expo/types/router.d.ts` includes `/transactions/edit` [VERIFIED: .expo/types/router.d.ts:8-12].
- **Resetting `isExporting` before `shareAsync` settles:** the promise resolves only after the chooser returns; native module rejects concurrent calls with `SharingInProgressException` [CITED: https://github.com/expo/expo/blob/sdk-58/packages/expo-sharing/android/src/main/java/expo/modules/sharing/SharingModule.kt].
- **Adding a custom CSV lib, native module, or UI library:** CONTEXT and UI-SPEC lock zero new UI libs/colors and the two Expo modules only [VERIFIED: .planning/phases/02-edit-transaksi-ekspor-laporan/02-UI-SPEC.md:15] [VERIFIED: .planning/phases/02-edit-transaksi-ekspor-laporan/02-UI-SPEC.md:219-220].
- **Putting edit form logic in `src/app/`:** routes stay thin; non-route code lives outside `src/app/` [CITED: AGENTS.md].

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Writing a temporary local CSV file | Manual native FS module or `expo-file-system/legacy` helpers | SDK 58 `expo-file-system` class API: `new File(Paths.cache, name)` + `await file.write(csv)` | First-party Expo module, included in Expo Go, `write` auto-creates/overwrites, legacy API throws at runtime [CITED: https://docs.expo.dev/versions/v58.0.0/sdk/filesystem.md] [VERIFIED: node_modules/expo-file-system/android/src/main/java/expo/modules/filesystem/FileSystemFile.kt:95-104]. |
| Android share intent + FileProvider URI permission grants + chooser | Custom `ACTION_SEND` intent module or `Linking.openURL` | `expo-sharing`: `Sharing.isAvailableAsync()` + `Sharing.shareAsync(file.uri, { mimeType, dialogTitle })` | Handles `FileProvider.getUriForFile`, per-package read grants, chooser title, single pending share [CITED: https://github.com/expo/expo/blob/sdk-58/packages/expo-sharing/android/src/main/java/expo/modules/sharing/SharingModule.kt] [CITED: https://docs.expo.dev/versions/v58.0.0/sdk/sharing.md]. |
| SQLite connection/migrations/transactions query plumbing | Raw SQL driver or new DB layer | Existing `expo-sqlite` + `TransactionRepository` (`runAsync`, `getFirstAsync`, `getAllAsync`) | WAL, schema, indexes, parameterized queries already established [VERIFIED: src/db/database.ts:4-20] [VERIFIED: src/features/transactions/data/TransactionRepository.ts:5-120]. |
| Amount + date validation | New validators / regexes in the edit screen | Existing `validateAmount` (`/^\d+$/`, `Number.isSafeInteger`, `> 0`) and `isValidDateString` (local calendar check) | Exact error copy required; already unit-tested [VERIFIED: src/utils/validation.ts:1-23] [VERIFIED: src/utils/date.ts:9-23]. |
| Local "today" date string | `new Date().toISOString().slice(0, 10)` (UTC can be off by a day) | Existing `getLocalTodayDate()` | Renders local `YYYY-MM-DD` used for default date and cache filename [VERIFIED: src/utils/date.ts:1-7]. |
| CSV field escaping | Ad-hoc `fields.join(',')` / manual `.replace(',', ';')` templating | Pure `escapeCsvField` implementing RFC 4180 quoting + OWASP formula-injection prefix, unit-tested | Commas, double quotes, CR/LF, and formula-injection prefix characters in notes would corrupt the file or be exploited [CITED: https://www.rfc-editor.org/rfc/rfc4180] [CITED: https://owasp.org/www-community/attacks/CSV_Injection]. No external CSV dependency is needed. |
| Delete confirmation dialog | New alert helper | Existing `confirmDeleteTransaction` (delete only) | Phase 1 behavior must stay unchanged; edit must show no dialog [VERIFIED: src/features/transactions/components/confirmation.ts:3-17]. |
| Icons | Inline SVG/emoji | `Ionicons` from `@expo/vector-icons`: `create-outline`, `trash-outline`, `share-outline`, `alert-circle-outline`, `arrow-back` | UI-SPEC locks Ionicons only, no emoji [VERIFIED: .planning/phases/02-edit-transaksi-ekspor-laporan/02-UI-SPEC.md:26] [VERIFIED: src/features/transactions/components/TransactionRow.tsx:3]. |
| Loading/error UI and print-style toasts | New notification/toast library | React state + `ActivityIndicator` + native `Alert.alert()` | UI-SPEC specifies native alerts and inline banner with exact copy; zero new UI libraries [VERIFIED: .planning/phases/02-edit-transaksi-ekspor-laporan/02-UI-SPEC.md:15] [VERIFIED: .planning/phases/02-edit-transaksi-ekspor-laporan/02-UI-SPEC.md:88-90]. |

**Key insight:** Every hard part of Phase 2 (native file write, Android share grants, SQLite bindings, validation, tokens) already has a first-party or in-repo solution; the only new logic is two SQL statements, one small pure CSV string function, and screen state wiring.

## Common Pitfalls

### Pitfall 1: Using legacy `expo-file-system` helpers
**What goes wrong:** `writeAsStringAsync`, `readAsStringAsync`, `documentDirectory`, `cacheDirectory` (top-level exports) are deprecated in SDK 58 and throw at runtime.
**Why it happens:** Training data and older tutorials use the legacy API.
**How to avoid:** Import `{ File, Paths }` from `'expo-file-system'` and use `new File(Paths.cache, filename)` + `await file.write(csv)` [CITED: https://docs.expo.dev/versions/v58.0.0/sdk/filesystem.md].
**Warning signs:** TypeScript deprecation strikethroughs, `expo-file-system/legacy` import, runtime throw mentioning legacy API.

### Pitfall 2: Calling `file.create()` before writing (or assuming write fails on existing file)
**What goes wrong:** `create()` throws `UnableToCreateException("file already exists or could not be created")` when a same-day export file already exists; `write()` already auto-creates if missing and overwrites when `append` is false.
**Why it happens:** Docs describe `create()` as the explicit step; intuition says "create then write".
**How to avoid:** Call only `await file.write(csv)` on a fresh `new File(Paths.cache, \`uangku-transaksi-${getLocalTodayDate()}.csv\`)`; if `create()` is ever used, pass `{ overwrite: true }` [VERIFIED: node_modules/expo-file-system/android/src/main/java/expo/modules/filesystem/FileSystemFile.kt:45-62] [VERIFIED: node_modules/expo-file-system/android/src/main/java/expo/modules/filesystem/FileSystemFile.kt:95-104].
**Warning signs:** Second export on the same calendar day alerts "Gagal Mengekspor Laporan".

### Pitfall 3: Forgetting typed-route regeneration
**What goes wrong:** `router.push({ pathname: '/transactions/edit', params: { id } })` fails `npx tsc --noEmit` with a route-literal type error because `.expo/types/router.d.ts` only lists existing routes (no `/transactions/edit`) [VERIFIED: .expo/types/router.d.ts:8-12].
**Why it happens:** Typed route declarations are generated by Expo CLI, not TypeScript; `app.json` enables `experiments.typedRoutes: true` [VERIFIED: app.json:38-41].
**How to avoid:** After creating `src/app/transactions/edit.tsx`, run `npx expo customize tsconfig.json` (CLI comment: typed routes can run without Metro/server via this command) or `npx expo start` to regenerate, then `npx tsc --noEmit` [VERIFIED: node_modules/@expo/cli/build/src/start/server/type-generation/routes.js:79-93].
**Warning signs:** TS error on `/transactions/edit` pathname; `.expo/types/router.d.ts` unchanged.

### Pitfall 4: Misjudging `Sharing.shareAsync` lifetime and dismissal
**What goes wrong:** Treating share-sheet dismissal as failure, deleting the cached file too early, or allowing a second export while the sheet is open.
**Why it happens:** On Android the native module resolves `pendingPromise` only in `OnActivityResult` after the chooser activity returns; a concurrent call throws `SharingInProgressException` [CITED: https://github.com/expo/expo/blob/sdk-58/packages/expo-sharing/android/src/main/java/expo/modules/sharing/SharingModule.kt].
**How to avoid:** Keep `isExporting = true` until `shareAsync` settles; reset only in `finally`; rely on promise resolution (not rejection) for dismissal; do not delete the cache file in `finally` [VERIFIED: .planning/phases/02-edit-transaksi-ekspor-laporan/02-UI-SPEC.md:88-90].
**Warning signs:** Button re-enables while the chooser is still visible; cache file removed before share target opens it; `SharingInProgressException` in logs.

### Pitfall 5: Edit screen render order / stale state
**What goes wrong:** Accessing `loadedType` before the row resolves, rendering category chips with a default type during loading, showing the type badge before loaded, or setting state after unmount.
**Why it happens:** Create mode always has `type`; edit mode has no type until `getById` resolves.
**How to avoid:** Derive neutral header "Edit Transaksi" while `loadStatus !== 'ready'`; render type badge, fields, and CTA only in `ready`; render loading (minHeight 240 card shell, `ActivityIndicator` accent + "Memuat transaksi...") or not-found (`alert-circle-outline` 28 danger + "Transaksi tidak ditemukan." + secondary "Kembali", no CTA) otherwise; guard async load with a `cancelled` flag; reset `error` when reloading [VERIFIED: .planning/phases/02-edit-transaksi-ekspor-laporan/02-UI-SPEC.md:68-69].
**Warning signs:** Flicker of "Edit Pengeluaran"/chips with wrong categories; warning about state update on unmounted component; not-found state still renders save CTA.

### Pitfall 6: Losing validation parity or error-copy prefix
**What goes wrong:** Re-implementing validation in the edit branch, using `Number(amount)` instead of `validation.value`, or breaking the `error?.startsWith('Nominal')` rule that drives `AmountInput.hasError`.
**Why it happens:** Edit branch duplicates submit logic.
**How to avoid:** Share the existing validation block (`validateAmount` → `isValidDateString`) for both modes; keep `hasAmountError = error?.startsWith('Nominal') ?? false` [VERIFIED: src/features/transactions/screens/AddTransactionScreen.tsx:52-65]; reuse exact messages [VERIFIED: src/utils/validation.ts:3-20] and date message "Format tanggal tidak valid (YYYY-MM-DD)" [VERIFIED: src/features/transactions/screens/AddTransactionScreen.tsx:63].
**Warning signs:** Different error copy in edit; amount border not turning danger; accepting negatives/decimals.

### Pitfall 7: Edit save failures and the mid-edit delete race
**What goes wrong:** Navigating back even when the UPDATE affected 0 rows, clearing fields on failure, or updating `updated_at`/success path incorrectly.
**Why it happens:** `repo.delete` from another screen cannot happen concurrently in the same UI flow, but a stale route id or missing row returns `changes === 0`.
**How to avoid:** Treat `result.changes === 0` (return `null`) or any thrown error as failure: keep all values, show inline "Gagal menyimpan perubahan ke database.", re-enable save, do not navigate, do not change `updated_at` [VERIFIED: .planning/phases/02-edit-transaksi-ekspor-laporan/02-UI-SPEC.md:70]. Only navigate (`router.back()`) after a successful update; no success alert.
**Warning signs:** Back navigation after error alert; cleared inputs; `updated_at` changed despite failure.

### Pitfall 8: `updated_at` vs `created_at` / immutable columns in SQL
**What goes wrong:** Accidentally writing `created_at`, `id`, `owner_id`, or `type` in the `UPDATE`; forgetting `updated_at = ?`.
**Why it happens:** Copy-pasting full row objects.
**How to avoid:** `UPDATE transactions SET amount = ?, category = ?, note = ?, date = ?, updated_at = ? WHERE id = ?`; `type` absent from the update payload type; unit-test SQL params/columns and preserved fields [VERIFIED: .planning/ROADMAP.md:38].
**Warning signs:** `type` in `SET`; `updated_at` unchanged in DB after save.

### Pitfall 9: CSV corruption and formula injection
**What goes wrong:** Notes containing `,`, `"`, or newline break columns/rows; notes starting with `=`, `+`, `-`, `@`, tab/CR/LF or full-width variants are interpreted as spreadsheet formulas; amounts formatted with `formatIDR`/dots break the raw-integer contract.
**Why it happens:** Naive string interpolation; copying UI formatting into export.
**How to avoid:** Use `escapeCsvField` (formula prefix `'` first, RFC 4180 double-quote wrapping/doubling), `String(tx.amount)` raw digits, `tx.note ?? ''`, `\r\n` joins; unit-test every case [CITED: https://www.rfc-editor.org/rfc/rfc4180] [CITED: https://owasp.org/www-community/attacks/CSV_Injection] [VERIFIED: .planning/phases/02-edit-transaksi-ekspor-laporan/02-CONTEXT.md:32].
**Warning signs:** Excel columns shift; amount shows `15.000`; a note beginning with `-` executes as formula in a spreadsheet.

### Pitfall 10: CSV encoding / BOM expectations
**What goes wrong:** UTF-8 file without BOM renders mojibake in some desktop Excel versions, while adding a BOM changes the first header bytes expected by tests.
**Why it happens:** Excel desktop defaults vs RFC/UTF-8 expectations.
**How to avoid:** Keep the pure formatter BOM-free so header assertion is exact; decide BOM as an explicit, documented option at write time only (`'\uFEFF' + csv`) — see Open Question OQ-1. `File.write` encodes UTF-8 by default [CITED: https://docs.expo.dev/versions/v58.0.0/sdk/filesystem.md].
**Warning signs:** Tests failing on header mismatch after BOM added; Indonesian chars garbled in Excel.

### Pitfall 11: Row layout clipping and wrong action semantics
**What goes wrong:** Keeping `rightGroup` horizontal (amount + two 44px icon buttons) clips on 360dp Android; edit button placed after delete; edit accidentally triggers delete confirmation or vice versa.
**Why it happens:** Extending the existing horizontal group without the UI-SPEC column change.
**How to avoid:** `rightGroup` becomes vertical column (`alignItems: 'flex-end'`, gap `xs` 4): amount on line 1; action row line 2 with edit then delete, both 44×44 (`layout.touchTargetMin`), radius 12, icon 18, `hitSlop={4}`, pressed opacity 0.6 + `surfaceElevated`; edit label `Edit transaksi ${transaction.category} tanggal ${transaction.date}`; delete unchanged; `onEdit` must NOT wrap in `confirmDeleteTransaction` [VERIFIED: .planning/phases/02-edit-transaksi-ekspor-laporan/02-UI-SPEC.md:76-80].
**Warning signs:** Buttons overflow on narrow screens; edit opens confirm dialog; label mismatch.

### Pitfall 12: Dual delete-confirmation ownership between Dashboard and List
**What goes wrong:** Copying `TransactionListScreen.handleDelete` (which calls `confirmDeleteTransaction`) into `DashboardScreen` or double-confirming.
**Why it happens:** The two screens differ: `DashboardScreen.handleDelete` performs the delete directly and `RecentTransactionsList` wraps it with `confirmDeleteTransaction`; `TransactionListScreen` wraps it itself [VERIFIED: src/features/transactions/screens/DashboardScreen.tsx:59-66] [VERIFIED: src/features/transactions/components/RecentTransactionsList.tsx:22-24] [VERIFIED: src/features/transactions/screens/TransactionListScreen.tsx:42-51].
**How to avoid:** Do not change delete flows; for edit, forward `onEdit` straight through `RecentTransactionsList` and `DashboardScreen`/`TransactionListScreen` to `router.push`.
**Warning signs:** Double "Hapus Transaksi" alerts; edit requiring confirmation.

### Pitfall 13: Typed-route param types and missing `id`
**What goes wrong:** Treating `useLocalSearchParams().id` as `string` when it can be `string | string[] | undefined`; typed-routes overload mismatch; calling `getById(undefined)`.
**Why it happens:** Query params are arrays for repeated keys and absent when route opened without param.
**How to avoid:** Type as `useLocalSearchParams<{ id?: string | string[] }>()`, normalize `Array.isArray(id) ? id[0] : id`, pass `transactionId ?? ''`; not-found state handles empty [VERIFIED: node_modules/expo-router/build/hooks/useLocalSearchParams.d.ts:5-33].
**Warning signs:** TS error on `getById`; runtime crash reading `.id` of undefined; edit form stuck loading.

### Pitfall 14: Export re-entrancy and error paths
**What goes wrong:** Double taps open two exports; write failure still opens share sheet; sharing unavailable leaves button stuck busy; zero-row export writes an empty CSV.
**Why it happens:** Missing guard/finally or checking zero rows after file creation.
**How to avoid:** `if (isExporting) return;` at top; `setIsExporting(true)` then `try { rows = await repo.list(...); if (rows.length === 0) { Alert.alert('Tidak Ada Transaksi', ...); return; } ... write ... if (!(await Sharing.isAvailableAsync())) throw new Error(...); await Sharing.shareAsync(...); } catch { Alert.alert('Gagal Mengekspor Laporan', ...); } finally { setIsExporting(false); }` [VERIFIED: .planning/phases/02-edit-transaksi-ekspor-laporan/02-UI-SPEC.md:88-90]. Button `disabled={isExporting}` and `accessibilityState={{ disabled: true, busy: true }}` while exporting [VERIFIED: .planning/phases/02-edit-transaksi-ekspor-laporan/02-UI-SPEC.md:88].
**Warning signs:** Two share sheets; empty file on empty list; button stays "Mengekspor..." after failure.

### Pitfall 15: Jest cannot run native SQLite / expo-sharing is not installed yet
**What goes wrong:** Repository tests fail trying to open a real SQLite DB; importing `expo-sharing` before install breaks tests; `any` casts violate roadmap.
**Why it happens:** `jest-expo` runs in Node with native modules mocked (`ExpoSQLite` / `ExpoSharing` mocks), not a real SQLite engine.
**How to avoid:** Unit-test repository with a hand-mocked `SQLiteDatabase` object (`runAsync`, `getFirstAsync`, `getAllAsync` as `jest.fn()`) cast with `as unknown as SQLite.SQLiteDatabase` (no `any`); test CSV as a pure function; install `expo-sharing` before any test imports code that imports it. Use relative imports in tests like the existing helper test [VERIFIED: src/__tests__/helpers.test.ts:1-5].
**Warning signs:** `NativeDatabase` not found errors; TS `any` lint errors; module-not-found for `expo-sharing`.

### Pitfall 16: Environment/tooling traps on Windows
**What goes wrong:** `npx jest` prints npm notice noise to stderr (PowerShell may render `NativeCommandError`) although the exit code is 0; `adb` is not on PATH so Android UAT cannot run from this shell as-is; `npx tsc --noEmit` before route regen fails.
**Why it happens:** npm/pnpm shim output on stderr; Android platform-tools not installed/on PATH.
**How to avoid:** Check `$LASTEXITCODE` (baseline `npx jest --ci --runInBand`: 1 suite, 10 tests, exit 0; `npx tsc --noEmit` exit 0; `npx expo lint` exit 0); treat Android UAT as a manual/human verification item on a physical device/emulator or Expo Go; regenerate routes before `tsc` (Pitfall 3).
**Warning signs:** Treating red stderr as test failure; assuming UAT ran when `adb` was absent.

## Code Examples

Verified in-repo values used by the examples below (verbatim):

```ts
// src/theme/tokens.ts:3-21
export const colors = {
  background: '#0D0F1D',
  surface: '#171A2E',
  surfaceElevated: '#212542',
  border: '#2A2F4F',
  textPrimary: '#FFFFFF',
  textSecondary: '#94A3B8',
  accent: '#6366F1',
  accentPressed: '#4F46E5',
  income: '#10B981',
  expense: '#EF4444',
  danger: '#DC2626',
  incomeSurface: '#10B98120',
  expenseSurface: '#EF444420',
  accentSurface: '#6366F120',
  dangerSurface: '#DC262620',
  placeholder: '#94A3B880',
  white: '#FFFFFF',
} as const;
// src/theme/tokens.ts:25-38
export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
} as const;

export const radius = {
  card: 16,
  control: 12,
  chip: 8,
  pill: 20,
} as const;
// src/theme/tokens.ts:54-60
export const layout = {
  maxContentWidth: 800,
  touchTargetMin: 44,
  touchTargetComfortable: 48,
  screenPadding: spacing.lg,
  sectionGap: spacing.lg,
} as const;
// src/theme/tokens.ts:62-68
export const cardSurface: ViewStyle = {
  backgroundColor: colors.surface,
  borderWidth: 1,
  borderColor: colors.border,
  borderRadius: radius.card,
  elevation: 2,
};
```

[VERIFIED: src/theme/tokens.ts:3-21] [VERIFIED: src/theme/tokens.ts:25-38] [VERIFIED: src/theme/tokens.ts:54-68]

```ts
// src/utils/validation.ts:1-23
export function validateAmount(amountStr: string): { isValid: boolean; value: number; error?: string } {
  if (typeof amountStr !== 'string' || amountStr.trim().length === 0) {
    return { isValid: false, value: 0, error: 'Nominal wajib diisi' };
  }

  const trimmed = amountStr.trim();
  const regex = /^\d+$/;

  if (!regex.test(trimmed)) {
    return { isValid: false, value: 0, error: 'Nominal harus berupa angka bulat' };
  }

  const value = Number(trimmed);
  if (!Number.isSafeInteger(value)) {
    return { isValid: false, value: 0, error: 'Nominal terlalu besar' };
  }

  if (value <= 0) {
    return { isValid: false, value: 0, error: 'Nominal harus lebih dari 0' };
  }

  return { isValid: true, value };
}
// src/utils/date.ts:1-23
export function getLocalTodayDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function isValidDateString(dateStr: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
  if (!match) return false;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  const date = new Date(year, month - 1, day);
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}
```

[VERIFIED: src/utils/validation.ts:1-23] [VERIFIED: src/utils/date.ts:1-23]

```tsx
// src/components/screen-header.tsx:8-12 (header props used by edit screen)
interface ScreenHeaderProps {
  title: string;
  onBack: () => void;
  right?: React.ReactNode;
}
// src/components/screen-header.tsx:14-30
export function ScreenHeader({ title, onBack, right }: ScreenHeaderProps) {
  return (
    <View style={styles.header}>
      <Pressable
        onPress={onBack}
        style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel="Kembali">
        <Ionicons name="arrow-back" size={22} color={colors.textPrimary} />
      </Pressable>
      <ThemedText variant="heading" style={styles.title} numberOfLines={1}>
        {title}
      </ThemedText>
      {right ? <View style={styles.right}>{right}</View> : null}
    </View>
  );
}
```

[VERIFIED: src/components/screen-header.tsx:8-30]

### Example 1: `handleExport` in `TransactionListScreen`

Source: UI-SPEC export flow [VERIFIED: .planning/phases/02-edit-transaksi-ekspor-laporan/02-UI-SPEC.md:88-90], SDK 58 docs [CITED: https://docs.expo.dev/versions/v58.0.0/sdk/filesystem.md] [CITED: https://docs.expo.dev/versions/v58.0.0/sdk/sharing.md], native write behavior [VERIFIED: node_modules/expo-file-system/android/src/main/java/expo/modules/filesystem/FileSystemFile.kt:95-104].

```tsx
import { useState, useCallback } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

import { getLocalTodayDate } from '@/utils/date';
import { formatTransactionsCsv } from '../utils/csv';

// inside TransactionListScreen:
const [isExporting, setIsExporting] = useState(false);

const handleExport = async () => {
  if (isExporting) return;
  setIsExporting(true);
  try {
    const rows = await repo.list(selectedCategory ? { category: selectedCategory } : undefined);
    if (rows.length === 0) {
      Alert.alert('Tidak Ada Transaksi', 'Belum ada transaksi yang sesuai untuk diekspor.', [
        { text: 'OK' },
      ]);
      return;
    }

    const csv = formatTransactionsCsv(rows);
    const file = new File(Paths.cache, `uangku-transaksi-${getLocalTodayDate()}.csv`);
    await file.write(csv);

    if (!(await Sharing.isAvailableAsync())) {
      throw new Error('Sharing is not available on this device');
    }

    await Sharing.shareAsync(file.uri, {
      mimeType: 'text/csv',
      dialogTitle: 'Bagikan Laporan CSV',
    });
  } catch (error) {
    console.error('Failed to export transactions:', error);
    Alert.alert(
      'Gagal Mengekspor Laporan',
      'Laporan CSV gagal dibuat atau dibagikan. Pastikan ruang penyimpanan cukup, lalu coba lagi.',
      [{ text: 'OK' }]
    );
  } finally {
    setIsExporting(false);
  }
};

// Toolbar inserted between <ScreenHeader title="Daftar Transaksi" ... /> and <CategoryChips ... />
// (container gap spacing.lg already applies):
// <View style={styles.exportToolbar}>
//   <Pressable ...>...</Pressable>
//   <ThemedText ... caption />
// </View>
```

Toolbar JSX + styles (exact copy/tokens from UI-SPEC [VERIFIED: .planning/phases/02-edit-transaksi-ekspor-laporan/02-UI-SPEC.md:85-88]):

```tsx
<View style={styles.exportToolbar}>
  <Pressable
    onPress={() => {
      void handleExport();
    }}
    disabled={isExporting}
    style={({ pressed }) => [
      styles.exportButton,
      pressed && !isExporting && styles.exportButtonPressed,
      isExporting && styles.exportButtonDisabled,
    ]}
    accessibilityRole="button"
    accessibilityLabel="Ekspor laporan ke CSV"
    accessibilityState={isExporting ? { disabled: true, busy: true } : { disabled: false }}>
    {isExporting ? (
      <>
        <ActivityIndicator size="small" color={colors.accent} />
        <ThemedText variant="subheading" color="textPrimary" style={styles.exportButtonText}>
          Mengekspor...
        </ThemedText>
      </>
    ) : (
      <>
        <Ionicons name="share-outline" size={20} color={colors.accent} />
        <ThemedText variant="subheading" color="textPrimary" style={styles.exportButtonText}>
          Ekspor Laporan
        </ThemedText>
      </>
    )}
  </Pressable>
  <ThemedText
    variant="label"
    color="textSecondary"
    style={styles.exportCaption}
    numberOfLines={1}>
    {selectedCategory
      ? `Cakupan ekspor: Kategori ${selectedCategory}`
      : 'Cakupan ekspor: Semua transaksi'}
  </ThemedText>
</View>
```

```ts
// styles additions in TransactionListScreen
exportToolbar: {
  gap: spacing.xs,
},
exportButton: {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'center',
  gap: spacing.sm,
  minHeight: layout.touchTargetComfortable,
  paddingHorizontal: spacing.lg,
  borderRadius: radius.control,
  backgroundColor: colors.surfaceElevated,
  borderWidth: 1,
  borderColor: colors.border,
},
exportButtonPressed: {
  opacity: 0.75,
},
exportButtonDisabled: {
  opacity: 0.6,
},
exportButtonText: {
  fontWeight: '600',
},
exportCaption: {
  textAlign: 'center',
},
```

### Example 2: `TransactionRow` trailing action column

Source: UI-SPEC surface B [VERIFIED: .planning/phases/02-edit-transaksi-ekspor-laporan/02-UI-SPEC.md:76-80], existing row code [VERIFIED: src/features/transactions/components/TransactionRow.tsx:10-14] [VERIFIED: src/features/transactions/components/TransactionRow.tsx:53-71] [VERIFIED: src/features/transactions/components/TransactionRow.tsx:115-133].

```tsx
// props: add onEdit
interface TransactionRowProps {
  transaction: Transaction;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  showDivider?: boolean;
}

// trailing column (replaces current horizontal rightGroup)
<View style={styles.rightGroup}>
  <ThemedText
    variant="body"
    color={tone}
    numeric
    numberOfLines={1}
    style={styles.amount}>
    {isIncome ? '+' : '-'}
    {formatIDR(transaction.amount)}
  </ThemedText>
  <View style={styles.actionsRow}>
    <Pressable
      onPress={() => onEdit(transaction.id)}
      style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}
      hitSlop={4}
      accessibilityRole="button"
      accessibilityLabel={`Edit transaksi ${transaction.category} tanggal ${transaction.date}`}>
      <Ionicons name="create-outline" size={18} color={colors.textSecondary} />
    </Pressable>
    <Pressable
      onPress={() => onDelete(transaction.id)}
      style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}
      hitSlop={4}
      accessibilityRole="button"
      accessibilityLabel={`Hapus transaksi ${transaction.category} tanggal ${transaction.date}`}>
      <Ionicons name="trash-outline" size={18} color={colors.danger} />
    </Pressable>
  </View>
</View>
```

```ts
// styles: change rightGroup to column; rename/share iconButton styles
rightGroup: {
  flexDirection: 'column',
  alignItems: 'flex-end',
  gap: spacing.xs,
},
actionsRow: {
  flexDirection: 'row',
  alignItems: 'center',
  gap: spacing.xs,
},
iconButton: {
  width: layout.touchTargetMin,   // 44
  height: layout.touchTargetMin,  // 44
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: radius.control,   // 12
},
pressed: {
  opacity: 0.6,
  backgroundColor: colors.surfaceElevated,
},
```

- `showDivider` hairline border and row `minHeight: layout.touchTargetComfortable` (48), `paddingVertical: spacing.sm` stay as-is [VERIFIED: src/features/transactions/components/TransactionRow.tsx:77-87].
- Meta line already renders `date` only when `note` is null because of `{transaction.note ? \` • ${transaction.note}\` : ''}` [VERIFIED: src/features/transactions/components/TransactionRow.tsx:47-48].
- Threading: `RecentTransactionsList` adds `onEdit: (id: string) => void` to its props and passes it to `TransactionRow` (`onEdit={onEdit}`) [VERIFIED: src/features/transactions/components/RecentTransactionsList.tsx:11-15] [VERIFIED: src/features/transactions/components/RecentTransactionsList.tsx:52-59]; `DashboardScreen` adds `onEdit={(id) => router.push({ pathname: '/transactions/edit', params: { id } })}` [VERIFIED: src/features/transactions/screens/DashboardScreen.tsx:126-130]; `TransactionListScreen` adds `onEdit={handleEdit}` to `TransactionRow` [VERIFIED: src/features/transactions/screens/TransactionListScreen.tsx:115-122].

### Example 3: Edit-mode states and submit in `AddTransactionScreen`

Source: UI-SPEC surface A [VERIFIED: .planning/phases/02-edit-transaksi-ekspor-laporan/02-UI-SPEC.md:58-72]; existing create submit [VERIFIED: src/features/transactions/screens/AddTransactionScreen.tsx:54-83].

```tsx
// Union props + edit-only state (create branch keeps existing behavior)
type AddTransactionScreenProps =
  | { type: TransactionType; transactionId?: undefined }
  | { transactionId: string; type?: undefined };

export function AddTransactionScreen(props: AddTransactionScreenProps) {
  const transactionId = props.transactionId;
  const isEditMode = transactionId !== undefined;
  const createType = props.transactionId === undefined ? props.type : null;

  // ... existing db/repo/safeAreaInsets/state hooks ...
  const [loadStatus, setLoadStatus] = useState<'loading' | 'ready' | 'not_found'>(
    isEditMode ? 'loading' : 'ready'
  );
  const [loadedType, setLoadedType] = useState<TransactionType | null>(null);

  const activeType = isEditMode ? loadedType : createType;
  const isIncome = activeType === 'income';
  const categories = activeType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  useEffect(() => {
    const id = props.transactionId;
    if (id === undefined) return;
    let cancelled = false;

    (async () => {
      try {
        const tx = await repo.getById(id);
        if (cancelled) return;
        if (!tx) {
          setLoadStatus('not_found');
          return;
        }
        setLoadedType(tx.type);
        setAmount(String(tx.amount));
        setSelectedCategory(tx.category);
        setNote(tx.note ?? '');
        setDate(tx.date);
        setLoadStatus('ready');
      } catch (err) {
        console.error('Failed to load transaction:', err);
        if (!cancelled) setLoadStatus('not_found');
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [props.transactionId, repo]);

  const handleSubmit = async () => {
    setError(null);
    const validation = validateAmount(amount);
    if (!validation.isValid) {
      setError(validation.error || 'Jumlah tidak valid');
      return;
    }
    if (!isValidDateString(date)) {
      setError('Format tanggal tidak valid (YYYY-MM-DD)');
      return;
    }

    try {
      setIsSubmitting(true);
      if (isEditMode && transactionId !== undefined) {
        const updated = await repo.updateTransaction(transactionId, {
          amount: validation.value,
          category: selectedCategory,
          note: note.trim() || null,
          date,
        });
        if (!updated) {
          setError('Gagal menyimpan perubahan ke database.');
          return;
        }
      } else if (createType !== null) {
        await repo.create({
          amount: validation.value,
          type: createType,
          category: selectedCategory,
          note: note.trim() ? note.trim() : null,
          date,
        });
      }
      router.back();
    } catch (err) {
      console.error(
        isEditMode ? 'Failed to update transaction:' : 'Failed to create transaction:',
        err
      );
      setError(
        isEditMode
          ? 'Gagal menyimpan perubahan ke database.'
          : 'Gagal menyimpan transaksi ke database.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // Header title (neutral while edit loads / not found)
  const headerTitle = isEditMode
    ? loadStatus === 'ready' && loadedType
      ? loadedType === 'income'
        ? 'Edit Pemasukan'
        : 'Edit Pengeluaran'
      : 'Edit Transaksi'
    : createType === 'income'
      ? 'Tambah Pemasukan'
      : 'Tambah Pengeluaran';

  const showTypeBadge = !isEditMode || (loadStatus === 'ready' && loadedType !== null);
```

- Branching on `createType !== null` (as above) narrows `createType` to `TransactionType` with no non-null assertion and keeps `any` out (`ROADMAP.md:38`) [VERIFIED: .planning/ROADMAP.md:38]. Existing create behavior strings (`'Gagal menyimpan transaksi ke database.'`, `'Jumlah tidak valid'`, `note: note.trim() ? note.trim() : null`) stay unchanged [VERIFIED: src/features/transactions/screens/AddTransactionScreen.tsx:54-83].
- State ordering: in the existing file `const categories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;` appears **before** `useState<string>(categories[0])` [VERIFIED: src/features/transactions/screens/AddTransactionScreen.tsx:42-49]. After adding `loadedType` state, keep the initializer working for create mode (e.g. initialize `selectedCategory` from `createType === 'income' ? INCOME_CATEGORIES[0] : EXPENSE_CATEGORIES[0]`) and compute the render-time `categories` list from `activeType`; edit mode overrides `selectedCategory` with `tx.category` on load.
- Body of `formCard` for edit states (exact copy and icon sizes from UI-SPEC [VERIFIED: .planning/phases/02-edit-transaksi-ekspor-laporan/02-UI-SPEC.md:68-69]):

```tsx
{isEditMode && loadStatus === 'loading' ? (
  <View style={styles.stateContainer}>
    <ActivityIndicator color={colors.accent} />
    <ThemedText variant="body" color="textSecondary">
      Memuat transaksi...
    </ThemedText>
  </View>
) : isEditMode && loadStatus === 'not_found' ? (
  <View style={[styles.stateContainer, styles.notFoundContainer]}>
    <Ionicons name="alert-circle-outline" size={28} color={colors.danger} />
    <ThemedText variant="body" color="textSecondary">
      Transaksi tidak ditemukan.
    </ThemedText>
    <Pressable
      onPress={() => router.back()}
      style={({ pressed }) => [styles.secondaryButton, pressed && styles.secondaryButtonPressed]}
      accessibilityRole="button"
      accessibilityLabel="Kembali">
      <ThemedText variant="subheading" color="textPrimary" style={styles.secondaryButtonText}>
        Kembali
      </ThemedText>
    </Pressable>
  </View>
) : (
  <>
    {/* existing error banner, fields, and submit CTA */}
  </>
)}
```

```ts
// styles additions
stateContainer: {
  minHeight: 240,
  alignItems: 'center',
  justifyContent: 'center',
  gap: spacing.md,
},
notFoundContainer: {
  gap: spacing.sm,
},
secondaryButton: {
  minHeight: layout.touchTargetComfortable,
  alignItems: 'center',
  justifyContent: 'center',
  paddingHorizontal: spacing.lg,
  borderRadius: radius.control,
  backgroundColor: colors.surfaceElevated,
  borderWidth: 1,
  borderColor: colors.border,
},
secondaryButtonPressed: {
  opacity: 0.75,
},
secondaryButtonText: {
  fontWeight: '600',
},
```

- Edit CTA copy: idle `"Simpan Perubahan"`, submitting `"Menyimpan..."`, a11y label `"Simpan perubahan transaksi"`; create CTA stays `"Simpan Transaksi"` with a11y label `"Simpan transaksi"` [VERIFIED: .planning/phases/02-edit-transaksi-ekspor-laporan/02-UI-SPEC.md:67] [VERIFIED: src/features/transactions/screens/AddTransactionScreen.tsx:196-199].
- `CategoryChips` in both modes uses `includeAll` false (default) and is driven by `categories` [VERIFIED: src/features/transactions/components/CategoryChips.tsx:7-12] [VERIFIED: src/features/transactions/components/CategoryChips.tsx:23-28].
- Import additions in `AddTransactionScreen.tsx`: `useEffect` from `react`, `ActivityIndicator` from `react-native`, and the `Transaction` type is not needed unless typing a helper (`setLoadedType(tx.type)` infers `TransactionType`) [VERIFIED: src/features/transactions/screens/AddTransactionScreen.tsx:1-9].

### Example 4: Wave 0 unit tests

**`src/__tests__/csv.test.ts`** (pure function tests; relative imports match existing test style [VERIFIED: src/__tests__/helpers.test.ts:1-5]):

```ts
import {
  CSV_HEADER,
  escapeCsvField,
  formatTransactionsCsv,
} from '../features/transactions/utils/csv';
import { Transaction } from '../types/transaction';

function makeTransaction(overrides: Partial<Transaction>): Transaction {
  return {
    id: 'tx-1',
    amount: 1000,
    type: 'expense',
    category: 'lainnya',
    note: null,
    date: '2026-12-20',
    created_at: 1,
    updated_at: 1,
    owner_id: null,
    ...overrides,
  };
}

describe('formatTransactionsCsv', () => {
  test('emits the exact locked header for an empty list', () => {
    expect(formatTransactionsCsv([])).toBe('tanggal,tipe,kategori,nominal,catatan');
    expect(CSV_HEADER).toBe('tanggal,tipe,kategori,nominal,catatan');
  });

  test('formats raw integer nominal, stored type, and empty null note', () => {
    const csv = formatTransactionsCsv([
      makeTransaction({
        id: 'tx-1',
        amount: 1500000,
        type: 'income',
        category: 'gaji pokok',
        note: null,
        date: '2026-12-20',
      }),
      makeTransaction({
        id: 'tx-2',
        amount: 25000,
        type: 'expense',
        category: 'kebutuhan',
        note: 'makan siang',
        date: '2026-12-19',
      }),
    ]);

    expect(csv).toBe(
      [
        'tanggal,tipe,kategori,nominal,catatan',
        '2026-12-20,income,gaji pokok,1500000,',
        '2026-12-19,expense,kebutuhan,25000,makan siang',
      ].join('\r\n')
    );
  });

  test('escapes commas, quotes, and newlines per RFC 4180', () => {
    expect(escapeCsvField('makan, siang')).toBe('"makan, siang"');
    expect(escapeCsvField('kata "kutip"')).toBe('"kata ""kutip"""');
    expect(escapeCsvField('baris1\nbaris2')).toBe('"baris1\nbaris2"');
  });

  test('neutralizes formula-initiating cells with a leading single quote', () => {
    expect(escapeCsvField('=SUM(A1:A2)')).toBe("'=SUM(A1:A2)");
    expect(escapeCsvField('+1')).toBe("'+1");
    expect(escapeCsvField('- makan siang')).toBe("'- makan siang");
    expect(escapeCsvField('@cmd')).toBe("'@cmd");
    expect(escapeCsvField('\tindent')).toBe("'\tindent");
  });
});
```

**`src/__tests__/transactionRepository.test.ts`** (mock DB; no real SQLite in Jest, no `any` casts):

```ts
import * as SQLite from 'expo-sqlite';

import { TransactionRepository } from '../features/transactions/data/TransactionRepository';
import { Transaction } from '../types/transaction';

function createMockDb() {
  return {
    runAsync: jest.fn(),
    getFirstAsync: jest.fn(),
    getAllAsync: jest.fn(),
  };
}

function makeRow(overrides: Partial<Transaction> = {}): Transaction {
  return {
    id: 'tx-1',
    amount: 10000,
    type: 'expense',
    category: 'kebutuhan',
    note: null,
    date: '2026-12-20',
    created_at: 1000,
    updated_at: 1000,
    owner_id: null,
    ...overrides,
  };
}

describe('TransactionRepository edit support', () => {
  test('getById returns the row or null using a bound parameter', async () => {
    const db = createMockDb();
    const row = makeRow();
    db.getFirstAsync.mockResolvedValueOnce(row);
    const repo = new TransactionRepository(db as unknown as SQLite.SQLiteDatabase);

    await expect(repo.getById('tx-1')).resolves.toEqual(row);
    expect(db.getFirstAsync).toHaveBeenCalledWith(
      'SELECT * FROM transactions WHERE id = ?',
      'tx-1'
    );

    db.getFirstAsync.mockResolvedValueOnce(null);
    await expect(repo.getById('missing')).resolves.toBeNull();
  });

  test('updateTransaction sets editable fields + updated_at and returns refreshed row', async () => {
    const db = createMockDb();
    db.runAsync.mockResolvedValueOnce({ changes: 1, lastInsertRowId: 0 });
    const refreshed = makeRow({ amount: 20000, category: 'tagihan', note: 'listrik', updated_at: 2000 });
    db.getFirstAsync.mockResolvedValueOnce(refreshed);
    const repo = new TransactionRepository(db as unknown as SQLite.SQLiteDatabase);

    const result = await repo.updateTransaction('tx-1', {
      amount: 20000,
      category: 'tagihan',
      note: '  listrik  ',
      date: '2026-12-19',
    });

    expect(result).toEqual(refreshed);
    expect(db.runAsync).toHaveBeenCalledTimes(1);
    const [sql, ...params] = db.runAsync.mock.calls[0];
    expect(sql).toContain('UPDATE transactions');
    expect(sql).toContain('amount = ?');
    expect(sql).toContain('category = ?');
    expect(sql).toContain('note = ?');
    expect(sql).toContain('date = ?');
    expect(sql).toContain('updated_at = ?');
    expect(sql).not.toContain('type = ?');
    expect(sql).not.toContain('created_at');
    expect(sql).not.toContain('owner_id');
    expect(sql).toContain('WHERE id = ?');
    expect(params).toEqual([
      20000,
      'tagihan',
      'listrik',
      '2026-12-19',
      expect.any(Number),
      'tx-1',
    ]);
    expect(db.getFirstAsync).toHaveBeenCalledWith(
      'SELECT * FROM transactions WHERE id = ?',
      'tx-1'
    );
  });

  test('updateTransaction returns null when no row matched', async () => {
    const db = createMockDb();
    db.runAsync.mockResolvedValueOnce({ changes: 0, lastInsertRowId: 0 });
    const repo = new TransactionRepository(db as unknown as SQLite.SQLiteDatabase);

    await expect(
      repo.updateTransaction('missing', {
        amount: 20000,
        category: 'tagihan',
        note: null,
        date: '2026-12-19',
      })
    ).resolves.toBeNull();
    expect(db.getFirstAsync).not.toHaveBeenCalled();
  });
});
```

- Mock shape matches the three methods used by the repository; `db as unknown as SQLite.SQLiteDatabase` avoids `any` while satisfying strict TS (`tsconfig.json` `"strict": true` [VERIFIED: tsconfig.json:4]).
- If the update SQL is written with multiline template whitespace, assertions use `toContain` (as above) rather than exact full-string equality; if written as a single line in the implementation, exact `toHaveBeenCalledWith` is acceptable too.
- Existing helper test `makeTransaction` shape is mirrored [VERIFIED: src/__tests__/helpers.test.ts:7-20].

## Security Domain

`security_enforcement` is enabled: `.planning/config.json` is absent (verified by `Test-Path .planning/config.json` → `False`), and absent is treated as enabled.

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | no | Offline single-user app; no login/auth in Phase 2 scope (auth/sync deferred to Phase 3) [VERIFIED: .planning/phases/02-edit-transaksi-ekspor-laporan/02-CONTEXT.md:37-40]. |
| V3 Session Management | no | No sessions or tokens; app state is local SQLite. |
| V4 Access Control | no | Single local user; `owner_id` exists in schema (`TEXT DEFAULT NULL`) but is preserved untouched by update and unused in Phase 2 [VERIFIED: src/db/database.ts:15] [VERIFIED: .planning/ROADMAP.md:38]. |
| V5 Input Validation | yes | Reuse `validateAmount` (`/^\d+$/`, `Number.isSafeInteger`, `> 0`) and `isValidDateString` before DB writes; bound `?` parameters for `id` and all update fields; parameterized SQL everywhere [VERIFIED: src/utils/validation.ts:1-23] [VERIFIED: src/utils/date.ts:9-23] [VERIFIED: src/features/transactions/data/TransactionRepository.ts:21-33] [VERIFIED: src/db/database.ts:8-9]. CSV cell escaping + formula neutralization for exported notes/categories [CITED: https://owasp.org/www-community/attacks/CSV_Injection]. |
| V6 Cryptography | no (no new crypto) | No new secrets/hashing/signing; IDs are generated only on create via existing `expo-crypto` `Crypto.randomUUID()` and update preserves the existing `id` [VERIFIED: src/features/transactions/data/TransactionRepository.ts:16]. Never hand-roll crypto. |

### Known Threat Patterns for {Expo SDK 58 / React Native + SQLite + CSV share}

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| SQL injection via route `id` or edited fields (amount/category/note/date) | Tampering | Parameterized queries only: `WHERE id = ?`, `SET amount = ?, category = ?, note = ?, date = ?, updated_at = ? WHERE id = ?`; existing repo already uses `?` binds [VERIFIED: src/features/transactions/data/TransactionRepository.ts:21-33] [VERIFIED: src/features/transactions/data/TransactionRepository.ts:118-120]. |
| CSV formula injection via `category` or `note` starting with `=`, `+`, `-`, `@`, Tab/CR/LF or full-width variants, or hidden after comma/quote splitting | Tampering | Apply OWASP prefix (`'`) before RFC 4180 quoting to every cell; quote/double-quote per RFC 4180; test with malicious strings [CITED: https://owasp.org/www-community/attacks/CSV_Injection] [CITED: https://www.rfc-editor.org/rfc/rfc4180]. |
| Local export file exposure / path traversal | Information Disclosure | Cache file lives in app-private `Paths.cache` with a fixed generated name `uangku-transaksi-{YYYY-MM-DD}.csv` (no user-controlled path segments); shared through `FileProvider` URI with temporary read grant only via the system chooser; CSV contains only `tanggal,tipe,kategori,nominal,catatan` (no `id`, `owner_id`, `created_at`) [VERIFIED: src/types/transaction.ts:10-20] [VERIFIED: .planning/phases/02-edit-transaksi-ekspor-laporan/02-UI-SPEC.md:89] [CITED: https://github.com/expo/expo/blob/sdk-58/packages/expo-sharing/android/src/main/java/expo/modules/sharing/SharingModule.kt]. |
| Malformed / missing / array `id` route param | Tampering | Normalize `string \| string[] \| undefined`; bind parameterized `getById`; `null` → "Transaksi tidak ditemukan." state with no CTA; no crash [VERIFIED: node_modules/expo-router/build/hooks/useLocalSearchParams.d.ts:5-33] [VERIFIED: .planning/phases/02-edit-transaksi-ekspor-laporan/02-UI-SPEC.md:69]. |
| Concurrent share / double tap race | Denial of Service / Tampering | `isExporting` state disables the button (`accessibilityState` busy/disabled), guard `if (isExporting) return`, plus native `SharingInProgressException` for concurrent `shareAsync` [CITED: https://github.com/expo/expo/blob/sdk-58/packages/expo-sharing/android/src/main/java/expo/modules/sharing/SharingModule.kt] [VERIFIED: .planning/phases/02-edit-transaksi-ekspor-laporan/02-UI-SPEC.md:88]. |
| Overwriting immutable transaction fields during edit | Tampering | `updateTransaction` input type excludes `type`, `id`, `created_at`, `owner_id`; SQL `SET` clause updates only editable fields + `updated_at` [VERIFIED: .planning/phases/02-edit-transaksi-ekspor-laporan/02-CONTEXT.md:27] [VERIFIED: .planning/ROADMAP.md:38]. |
| Sensitive data in logs | Information Disclosure | `console.error` logs error context labels and error objects only; do not log transaction notes/amounts (good practice, `[ASSUMED]`). |

## Validation Architecture

`workflow.nyquist_validation` is not set to `false` (`.planning/config.json` absent), so validation architecture is required.

### Test Framework

| Property | Value |
|----------|-------|
| Framework | Jest `~30.5.2` with `jest-expo ~58.0.17` preset (`"jest": { "preset": "jest-expo" }`) and `@types/jest 30.0.0` [VERIFIED: package.json:8] [VERIFIED: package.json:24-25] [VERIFIED: package.json:51-53] |
| Config file | none separate — config lives in `package.json:51-53` [VERIFIED: package.json:51-53] |
| Quick run command | `npx jest src/__tests__/csv.test.ts src/__tests__/transactionRepository.test.ts --ci --runInBand` |
| Full suite command | `npx jest --ci --runInBand` (baseline: 1 suite, 10 tests, exit 0) [VERIFIED: shell baseline run] |
| Static gates | `npx tsc --noEmit` (baseline exit 0), `npx expo lint` (baseline exit 0) [VERIFIED: shell baseline run] |
| Test script | No `"test"` script in `package.json` scripts (`start`, `reset-project`, `android`, `ios`, `web`, `lint` only) [VERIFIED: package.json:42-49]; optional Wave 0 addition `"test": "jest"` (`[ASSUMED]` convenience, not required) |
| Component testing library | None installed (`@testing-library/react-native` absent from `package.json` dependencies/devDependencies [VERIFIED: package.json:5-41]); UI flows are verified via Android UAT, logic via pure-function/unit tests. |

### Phase Requirements → Test Map

| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| P2-01 | Edit entry on rows (List + Dashboard), edit form prefill, locked type/categories, amount/date validation reuse | unit (validation already covered) + manual UAT | `npx jest src/__tests__/helpers.test.ts --ci --runInBand` (existing validation/date tests) ; UI flow manual on Android | ✅ existing for validators; UI manual-only — no RN render test library installed, native `SQLiteProvider` + `expo-router` require device runtime |
| P2-02 | `getById` + `updateTransaction`: parameterized SQL, updates `amount/category/note/date/updated_at`, preserves `id/type/created_at/owner_id`, trims note, `changes === 0` → `null`, no `any` | unit (mocked `SQLiteDatabase`) | `npx jest src/__tests__/transactionRepository.test.ts --ci --runInBand` | ❌ Wave 0 |
| P2-03 | Cancel/back writes nothing; successful save refreshes Dashboard + List via `useFocusEffect` | code review + manual Android UAT | `npx tsc --noEmit` + `npx expo lint`; manual: open edit, change fields, press back, confirm row unchanged; save, confirm both screens updated on return | ❌ UI manual-only — behavior depends on stack navigation/focus lifecycle and real SQLite |
| P2-04 | CSV export content: exact header, raw integer nominal, stored `income`/`expense`, null note empty, RFC 4180 escaping (comma/quote/newline), CRLF, formula-injection prefix, row order preserved | unit (pure) | `npx jest src/__tests__/csv.test.ts --ci --runInBand` | ❌ Wave 0 |
| P2-04 / P2-05 | Export button scope query, zero-row alert, write to cache, native share sheet, dismissal not error, failure alert, loading/disabled/busy states, caption updates with filter | manual Android UAT (Expo Go or dev build) | Manual: Android device/emulator with Expo Go; tap "Ekspor Laporan" unfiltered and with category filter; verify share sheet opens CSV; verify zero-row alert; force failure (e.g. invalid cache path or unavailable sharing) → failure alert; verify disabled/busy UI | ❌ manual-only — requires Android OS share chooser and `expo-file-system`/`expo-sharing` native modules (`adb` not on PATH in this shell) |
| P2-05 | Edit loading / not-found / save-failure states and exact copy; row layout (44×44 buttons, edit before delete, no clipping at 360dp); export toolbar placement/copy/tokens | static review + manual Android UAT | `npx expo lint`; visual UAT checklist against `02-UI-SPEC.md` | ❌ manual-only — visual/a11y checks require rendered app |
| P2-06 | Typecheck, lint, unit tests, Android UAT | static + unit + manual | `npx tsc --noEmit`; `npx expo lint`; `npx jest --ci --runInBand`; manual UAT script | ✅ baseline infrastructure exists; new tests Wave 0 |

### Sampling Rate

- **Per task commit:** quick run — `npx jest src/__tests__/csv.test.ts src/__tests__/transactionRepository.test.ts --ci --runInBand` for test-relevant tasks, plus `npx tsc --noEmit` after route/repository/screen changes (remember typed-route regeneration).
- **Per wave merge:** full suite — `npx jest --ci --runInBand` + `npx tsc --noEmit` + `npx expo lint`.
- **Phase gate:** full suite green, `tsc`, `lint`, and the Android UAT checklist (edit, cancel edit, edit validation errors, save failure retention, export unfiltered, export filtered, zero rows, share sheet open + CSV open, dismiss share sheet, error alert) completed before `/gsd-verify-work`.

### Wave 0 Gaps

- [ ] `src/__tests__/csv.test.ts` — covers CSV helper for P2-04 (example provided above).
- [ ] `src/__tests__/transactionRepository.test.ts` — covers `getById` + `updateTransaction` for P2-02 (example provided above).
- [ ] No shared fixtures file needed — `makeTransaction`/`makeRow` helpers live inside each test file, mirroring `src/__tests__/helpers.test.ts:7-20`.
- [ ] No new framework install needed — Jest + `jest-expo` + `@types/jest` already installed and passing (`npx jest --ci --runInBand` → 10/10).
- [ ] Optional: add `"test": "jest"` to `package.json` scripts (not required by roadmap; commands above work without it).
- [ ] Native module install prerequisite: `npx expo install expo-file-system expo-sharing` (behind `checkpoint:human-verify` due to SUS verdict) before any test/code importing `expo-sharing` (none of the Wave 0 unit tests import it if CSV + repository stay pure, but the app build does).
- [ ] Manual UAT fixture: at least one income and one expense transaction with a comma/quote/newline note (or formula-leading note) on the Android test device; default sample data is not guaranteed.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | Expo CLI, Jest, TS | ✓ | v24.21.0 [VERIFIED: shell] | — |
| npm | Package manager | ✓ | 12.2.0 [VERIFIED: shell] | — |
| Expo CLI | `npx expo install`, `expo lint`, route regeneration | ✓ | 58.1.26 [VERIFIED: `npx expo --version`] | — |
| Jest | Unit tests | ✓ | 30.5.2 [VERIFIED: `npx jest --version`] | — |
| TypeScript | `npx tsc --noEmit` | ✓ | `~6.0.3` [VERIFIED: package.json:40] | — |
| `expo-file-system` (package) | CSV file write | ✓ in `node_modules` (transitive) — not declared | 58.0.18 (SDK 58 pin `~58.0.18` [VERIFIED: node_modules/expo/bundledNativeModules.json:46]) | Declare explicitly with `npx expo install expo-file-system` |
| `expo-sharing` (package) | Native share sheet | ✗ not installed (`Test-Path node_modules/expo-sharing` → False) | — | Install via `npx expo install expo-sharing` (behind human-verify checkpoint) |
| Android device/emulator + Expo Go | Android UAT, share sheet | ✗ from shell (`adb` not on PATH) | — | Physical device with Expo Go app + same LAN Metro (`npx expo start`), or Android Studio emulator; last resort dev build via EAS (`npx eas-cli@latest build --profile development`) |
| `adb` (Android platform-tools) | CLI-driven Android install/UAT | ✗ | — | Manual device/emulator; not required for Expo Go QR flow |
| Java | Only needed if building native/dev client | ✓ | OpenJDK 25.0.4.1 LTS [VERIFIED: shell] | — |
| `DESIGN.md` | Mandatory read before UI edits | ✓ at repo root [VERIFIED: Test-Path DESIGN.md] | — | — |
| `bun.lock` | Decides `bunx` vs `npx` | ✗ (`package-lock.json` present) | — | Use `npx` per AGENTS.md [VERIFIED: AGENTS.md:13-16] |
| `.planning/config.json` | Workflow toggles (nyquist) | ✗ absent | — | Treat nyquist validation as enabled |

**Missing dependencies with no fallback:**
- `expo-sharing` package — must be installed (`npx expo install expo-sharing`) before export code can run; the install is gated by `checkpoint:human-verify` because the legitimacy gate rated it `SUS`.
- Android device/emulator with Expo Go (or dev build) for the UAT portion (edit flow, share sheet, CSV open, alerts) — no automated substitute exists in this repo (no RN testing library, no emulator on PATH).

**Missing dependencies with fallback:**
- `adb` — fallback: run the app on a physical Android device via Expo Go QR code or start an emulator from Android Studio and launch Expo Go manually; UAT remains manual.
- Optional `"test"` npm script — fallback: invoke `npx jest` directly.

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| `expo-file-system` legacy top-level helpers (`writeAsStringAsync`, `readAsStringAsync`, `documentDirectory`, `cacheDirectory`) | `File` / `Directory` / `Paths` class API (`new File(Paths.cache, name)`, `await file.write(csv)`, `file.uri`) | SDK 54+ new API; SDK 58 docs state legacy methods are deprecated and "will throw in runtime" | Must use the class API exclusively; legacy code fails at runtime [CITED: https://docs.expo.dev/versions/v58.0.0/sdk/filesystem.md]. |
| `expo-sharing` config plugin expected for all sharing | Plugin only required for *receiving* shares (`ios.enabled`/`android.enabled` default `false`); outbound sharing needs no plugin, manifest already has `FileProvider` | SDK 58 docs | No `app.json` plugin change needed; only `npx expo install` [CITED: https://docs.expo.dev/versions/v58.0.0/sdk/sharing.md]. |
| Naive CSV string concatenation | RFC 4180 quoting/doubling + OWASP CSV-injection prefix guard | Standards unchanged; OWASP notes Excel may re-activate quoted formulas after re-save | One pure `escapeCsvField` helper, tested [CITED: https://www.rfc-editor.org/rfc/rfc4180] [CITED: https://owasp.org/www-community/attacks/CSV_Injection]. |
| Unchecked `router.push` strings | Typed routes (`experiments.typedRoutes: true`) with generated `.expo/types/router.d.ts` | Expo Router typed routes; must regenerate after adding route files | New edit route must regenerate declarations before `npx tsc --noEmit` [VERIFIED: app.json:38-41] [VERIFIED: .expo/types/router.d.ts:8-12] [VERIFIED: node_modules/@expo/cli/build/src/start/server/type-generation/routes.js:79-93]. |
| `@expo/vector-icons` resolved | Resolved version recorded in UI-SPEC: 15.1.1 (package.json declares `^15.0.2`) | Locked by approved UI-SPEC | Use `Ionicons` only; no new icon library [VERIFIED: .planning/phases/02-edit-transaksi-ekspor-laporan/02-UI-SPEC.md:26] [VERIFIED: package.json:7]. |

**Deprecated/outdated:**
- `expo-file-system` legacy root exports — throw at runtime in SDK 58 [CITED: https://docs.expo.dev/versions/v58.0.0/sdk/filesystem.md].
- Any approach that treats `type` as editable or updates `id`/`created_at`/`owner_id` — explicitly forbidden by CONTEXT/roadmap [VERIFIED: .planning/phases/02-edit-transaksi-ekspor-laporan/02-CONTEXT.md:27] [VERIFIED: .planning/ROADMAP.md:38].
- Web UI libraries / Tailwind / NativeWind — anti-pattern per DESIGN.md/UI-SPEC/roadmap [VERIFIED: .planning/phases/02-edit-transaksi-ekspor-laporan/02-UI-SPEC.md:23] [VERIFIED: .planning/ROADMAP.md:41].

## Assumptions Log

> Every claim tagged `[ASSUMED]` in this research, or implementation choice not locked by CONTEXT.md/UI-SPEC, is listed here for planner/discuss-phase confirmation.

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | `getById` is the method name and `updateTransaction` returns `Promise<Transaction \| null>` (`null` when `changes === 0`); exact return shape is not locked by CONTEXT/UI-SPEC (method name `updateTransaction` is). | Pattern 1 / Code Examples | Planner/tests mismatch if planner chooses `void`; UI cannot distinguish missing row from success without a return signal. |
| A2 | Exported CSV has **no UTF-8 BOM** and starts directly with `tanggal,tipe,kategori,nominal,catatan`; BOM only as optional write-time prefix `'\uFEFF' + csv`. | Pattern 4 / Pitfall 10 | Desktop Excel may show mojibake for Indonesian characters; adding BOM silently breaks exact-header tests. |
| A3 | CSV formula-injection defense prefixes cells starting with `= + - @ \t \r \n` or full-width `＝ ＋ － ＠` with a single quote `'` (OWASP), which also changes literal notes like `- makan siang` to `'- makan siang`. | Pattern 4 / Pitfall 9 | Legitimate notes beginning with `-`/`+` are altered in export; skipping guard leaves formula injection risk in spreadsheet apps. |
| A4 | CSV records use `\r\n` separator with **no trailing newline**; `formatTransactionsCsv([])` returns just the header. | Pattern 4 / Code Examples | Tests or consumers expecting `\n`/final CRLF mismatch; RFC 4180 allows optional final CRLF. |
| A5 | Any `getById` rejection (DB error) is mapped to the same not-found state/copy "Transaksi tidak ditemukan." because UI-SPEC defines a single load-error state with no retry. | Pattern 2 / Code Examples | Real database errors are misreported as "not found" with no retry action. |
| A6 | Cache file is not deleted after sharing; same-day filename `uangku-transaksi-{YYYY-MM-DD}.csv` is overwritten by the next export; OS may clear cache later. | Pattern 5 / Pitfall 4 | Stale CSV remains in app-private cache (OS-managed); deleting in `finally` risks breaking the share target's read. |
| A7 | `updateTransaction` returning `null` (row deleted/missing mid-edit) shows the same inline failure banner as a DB error: "Gagal menyimpan perubahan ke database." | Pattern 1 / Pitfall 7 | No dedicated "transaction no longer exists" copy; user sees a generic save-failure message. |
| A8 | A missing/empty route `id` is passed as `transactionId=""` and resolves through `getById('')` → `null` → not-found state. | Pattern 3 / Pitfall 13 | Extra no-op query; no crash/incorrect behavior. |
| A9 | `npx expo customize tsconfig.json` can regenerate `.expo/types/router.d.ts` non-interactively (CLI comment says typed routes can run without Metro/server via this command); `npx expo start` is the fallback. | Pattern 3 / Pitfall 3 / OQ-3 | Command might prompt or touch config; fallback `expo start` works. |
| A10 | `Sharing.shareAsync` promise resolves when the chooser activity returns (share sheet dismissed or target picked) and dismissal is not an error. Derived from Android native source; iOS behavior not verified this session. | Pattern 5 / Pitfall 4 | If another platform rejects on cancel, catch would show failure alert; target is Android only per CONTEXT/roadmap. |
| A11 | `file.write(csv)` auto-creates missing file and overwrites existing file on both platforms; verified in Android Kotlin source only, typed API shared across platforms. | Pattern 5 / Pitfall 2 | iOS first-write behavior unverified; not in Phase 2 Android target scope. |
| A12 | Adding `"test": "jest"` to `package.json` scripts is optional convenience, not required; validation can call `npx jest` directly. | Validation Architecture | None if omitted. |
| A13 | Logging only error labels/objects via `console.error` (no notes/amounts) is acceptable privacy practice; codebase already logs `error` objects. | Security Domain | Log leakage of non-sensitive context labels only. |
| A14 | Unknown stored `category` values outside `INCOME_CATEGORIES`/`EXPENSE_CATEGORIES` (allowed by schema `category TEXT NOT NULL` with no CHECK) are preserved; `CategoryChips` shows no selected chip until user picks one. | Open Questions / OQ-6 | User with such a row must choose a category to change selection; save sends current `selectedCategory` (original value if untouched). |

**If this table is empty:** All claims in this research were verified or cited — no user confirmation needed. *(Table is not empty — items above require confirmation where marked.)*

## Open Questions

1. **OQ-1 — UTF-8 BOM for desktop Excel compatibility?**
   - What we know: `File.write` defaults to UTF-8, CSV header must be exactly `tanggal,tipe,kategori,nominal,catatan`, and RFC 4180 does not require a BOM [CITED: https://docs.expo.dev/versions/v58.0.0/sdk/filesystem.md] [CITED: https://www.rfc-editor.org/rfc/rfc4180].
   - What's unclear: whether the target user's spreadsheet app (Excel desktop vs Google Sheets/Excel Mobile) needs BOM to display Indonesian characters correctly.
   - Recommendation: keep formatter BOM-free (A2); after UAT, if desktop Excel shows mojibake, prepend `'\uFEFF'` at write time only and adjust unit tests to test the formatter (BOM-free) separately from write.

2. **OQ-2 — Is OWASP formula-injection prefix acceptable given it alters notes starting with `-`/`+`?**
   - What we know: OWASP recommends ensuring no cell begins with `= + - @ Tab CR LF` or full-width variants; prefixing `'` is a standard mitigation [CITED: https://owasp.org/www-community/attacks/CSV_Injection].
   - What's unclear: whether the product prioritizes byte-faithful notes over spreadsheet safety for this offline personal-finance MVP.
   - Recommendation: implement the prefix guard (A3) and surface the tradeoff to the user; it only affects cells whose first character is a formula trigger.

3. **OQ-3 — Which command reliably regenerates typed routes in this environment?**
   - What we know: `.expo/types/router.d.ts` lacks `/transactions/edit`; `@expo/cli` exposes typed-route generation through `expo customize tsconfig.json` without Metro/server, and `expo start` also generates/watches [VERIFIED: node_modules/@expo/cli/build/src/start/server/type-generation/routes.js:79-93].
   - What's unclear: exact non-interactive behavior of `npx expo customize tsconfig.json` (it may report "tsconfig.json already exists" or prompt).
   - Recommendation: executor tries `npx expo customize tsconfig.json`; if `.expo/types/router.d.ts` still lacks `/transactions/edit`, run `npx expo start` briefly (or a type-generation script) before `npx tsc --noEmit`.

4. **OQ-4 — Where/when will Android UAT be performed (no `adb` on PATH)?**
   - What we know: `adb` is not on PATH; roadmap P2-06 requires UAT Android (edit, cancel edit, export, share sheet) [VERIFIED: .planning/ROADMAP.md:42].
   - What's unclear: which device/emulator is available to the executor/human reviewer and whether Expo Go or a dev build is used.
   - Recommendation: plan UAT as a manual checkpoint task; use Expo Go on a physical device/emulator (both native modules are included in Expo Go) or EAS dev build if needed.

5. **OQ-5 — Behavior when the edited row is deleted between load and save?**
   - What we know: UI-SPEC defines load not-found and save-failure banner only [VERIFIED: .planning/phases/02-edit-transaksi-ekspor-laporan/02-UI-SPEC.md:69-70].
   - What's unclear: preferred UX — generic failure banner vs navigate to not-found state.
   - Recommendation: generic failure banner (A7) with `changes === 0 → null`; low-frequency edge case for an offline single-user app.

6. **OQ-6 — Stored category not present in the current category lists?**
   - What we know: schema `category TEXT NOT NULL` has no CHECK; Phase 1 created rows only from `INCOME_CATEGORIES`/`EXPENSE_CATEGORIES` [VERIFIED: src/db/database.ts:10] [VERIFIED: src/types/transaction.ts:3-4].
   - What's unclear: whether legacy/imported values should be rejected or preserved.
   - Recommendation: preserve stored category as initial `selectedCategory` (no forced change); chips simply show none selected if it is unknown; no migration needed for MVP.

## Sources

### Primary (HIGH confidence — verified this session via Read/tool output)
- In-repo source files (all read with `Read`, cited with line ranges above): `src/types/transaction.ts`, `src/db/database.ts`, `src/features/transactions/data/TransactionRepository.ts`, `src/utils/validation.ts`, `src/utils/date.ts`, `src/features/transactions/screens/AddTransactionScreen.tsx`, `src/features/transactions/screens/TransactionListScreen.tsx`, `src/features/transactions/screens/DashboardScreen.tsx`, `src/features/transactions/components/TransactionRow.tsx`, `src/features/transactions/components/RecentTransactionsList.tsx`, `src/features/transactions/components/CategoryChips.tsx`, `src/features/transactions/components/AmountInput.tsx`, `src/features/transactions/components/confirmation.ts`, `src/features/transactions/utils/summary.ts`, `src/components/screen-header.tsx`, `src/theme/tokens.ts`, `src/app/_layout.tsx`, `src/app/transactions/add-income.tsx`, `src/app/transactions/add-expense.tsx`, `src/app/transactions/list.tsx`, `src/__tests__/helpers.test.ts`, `package.json`, `tsconfig.json`, `app.json`, `eslint.config.js`, `AGENTS.md`, `.expo/types/router.d.ts`, `02-CONTEXT.md`, `02-UI-SPEC.md`, `.planning/ROADMAP.md`.
- Installed package types/sources read this session: `node_modules/expo-file-system/build/File.d.ts`, `Paths.d.ts`, `build/internal/NativeFileSystem.types.d.ts`, `android/src/main/java/expo/modules/filesystem/FileSystemFile.kt`; `node_modules/expo-sqlite/build/SQLiteDatabase.d.ts`, `NativeStatement.d.ts`; `node_modules/expo-router/build/hooks/useLocalSearchParams.d.ts`; `node_modules/expo/bundledNativeModules.json`; `node_modules/@expo/cli/build/src/start/server/type-generation/routes.js`.
- Expo SDK 58 versioned docs: https://docs.expo.dev/versions/v58.0.0/sdk/filesystem.md (File/Directory/Paths API, legacy throw warning, UTF-8 default, Included in Expo Go, recommended `~58.0.18`) [CITED: https://docs.expo.dev/versions/v58.0.0/sdk/filesystem.md]; https://docs.expo.dev/versions/v58.0.0/sdk/sharing.md (`isAvailableAsync`, `shareAsync`, options, plugin receive-only, Included in Expo Go, recommended `~58.0.24`) [CITED: https://docs.expo.dev/versions/v58.0.0/sdk/sharing.md].
- Standards: RFC 4180 (CSV format, `text/csv` MIME, quoting/doubling, CRLF) https://www.rfc-editor.org/rfc/rfc4180 [CITED: https://www.rfc-editor.org/rfc/rfc4180]; OWASP CSV Injection https://owasp.org/www-community/attacks/CSV_Injection [CITED: https://owasp.org/www-community/attacks/CSV_Injection].
- `gsd-tools` tool outputs this session: `runtime-identity --raw` → `@opengsd/gsd-core` 1.25.0; `query init.phase-op "2"` → `commit_docs: true`, `padded_phase: "02"`, `has_context: true`; `query package-legitimacy check --ecosystem npm expo-file-system expo-sharing` → both `SUS` (`too-new`); `npm view` version/time/postinstall checks; baseline `npx tsc --noEmit`, `npx expo lint`, `npx jest --ci --runInBand` exit 0.
- `02-UI-SPEC.md` approved contract (verbatim quotes):

```md
<!-- 02-UI-SPEC.md:55 -->
### A. Edit Transaksi (route: `src/app/transactions/edit.tsx`)
<!-- 02-UI-SPEC.md:58 -->
- **Entry points:** Edit icon button on every `TransactionRow` in `TransactionListScreen` and Dashboard's `RecentTransactionsList`. Tapping calls `router.push({ pathname: '/transactions/edit', params: { id: transaction.id } })`. The new route reads `id` via `useLocalSearchParams` and renders the shared form (`AddTransactionScreen` extended with an edit-mode prop such as `transactionId: string`; existing create routes `add-income` / `add-expense` stay unchanged).
<!-- 02-UI-SPEC.md:89 -->
- **Export flow:** guard `if (isExporting) return`; query the same filtered scope as the visible list (`repo.list(selectedCategory ? { category: selectedCategory } : undefined)`, ordered `date DESC, created_at DESC`); if zero rows → no file written, `Alert.alert('Tidak Ada Transaksi', 'Belum ada transaksi yang sesuai untuk diekspor.', [{ text: 'OK' }])`; otherwise build UTF-8 CSV with header `tanggal,tipe,kategori,nominal,catatan` (nominal as raw integer digits, no separators; `tipe` uses stored `income`/`expense`; RFC 4180 quoting for commas/quotes/newlines), write to cache with SDK 58 `new File(Paths.cache, 'uangku-transaksi-{YYYY-MM-DD}.csv')` (`getLocalTodayDate()`), verify `Sharing.isAvailableAsync()`, then `Sharing.shareAsync(file.uri, { mimeType: 'text/csv', dialogTitle: 'Bagikan Laporan CSV' })`. Dismissing/cancelling the share sheet is not an error — return to idle, list unchanged.
<!-- 02-UI-SPEC.md:90 -->
- **Error state:** any write or share failure (including sharing unavailable) → `Alert.alert('Gagal Mengekspor Laporan', 'Laporan CSV gagal dibuat atau dibagikan. Pastikan ruang penyimpanan cukup, lalu coba lagi.', [{ text: 'OK' }])`; button returns to idle; no partial share intent is opened after a write failure.
```

[VERIFIED: .planning/phases/02-edit-transaksi-ekspor-laporan/02-UI-SPEC.md:55-90]

### Secondary (MEDIUM confidence — upstream source/docs fetched via web)
- `expo-sharing` Android native source (sdk-58 branch): https://github.com/expo/expo/blob/sdk-58/packages/expo-sharing/android/src/main/java/expo/modules/sharing/SharingModule.kt — `pendingPromise` + `SharingInProgressException`, `FileProvider` authority `<package>.SharingFileProvider`, `Intent.createChooser`, `FLAG_GRANT_READ_URI_PERMISSION`, `ACTION_SEND`, promise resolution in `OnActivityResult` [CITED: https://github.com/expo/expo/blob/sdk-58/packages/expo-sharing/android/src/main/java/expo/modules/sharing/SharingModule.kt].
- `expo-sharing` Android manifest (sdk-58 branch): https://github.com/expo/expo/blob/sdk-58/packages/expo-sharing/android/src/main/AndroidManifest.xml — non-exported `.SharingFileProvider` with `grantUriPermissions="true"` [CITED: https://github.com/expo/expo/blob/sdk-58/packages/expo-sharing/android/src/main/AndroidManifest.xml].
- `expo-sharing` TypeScript sources (sdk-58 branch): `Sharing.ts` (`isAvailableAsync` returns true if native module exists; `shareAsync` throws `UnavailabilityError` if missing) and `Sharing.types.ts` (`SharingOptions` fields) — fetched from GitHub; not present locally because the package is not installed yet [CITED: https://github.com/expo/expo/tree/sdk-58/packages/expo-sharing/src].
- Expo typed routes behavior from `@expo/cli` source (installed locally, read above) [VERIFIED: node_modules/@expo/cli/build/src/start/server/type-generation/routes.js:79-93].
- `jest-expo` preset mocks `expo-file-system` (new class API) and `ExpoSharing`/`ExpoSQLite` native modules (observed in installed `node_modules/jest-expo` setup/mocks) — unit tests should not expect real native behavior (`[ASSUMED]` based on preset inspection; behavior confirmed by baseline Jest run).

### Tertiary (LOW confidence — assumptions flagged for validation)
- CSV BOM / trailing newline / formula-prefix product tradeoffs (A2–A4, OQ-1, OQ-2).
- iOS parity of `file.write` auto-create/overwrite and `shareAsync` dismissal semantics (A10, A11) — Android is the Phase 2 target.
- `npx expo customize tsconfig.json` exact non-interactive behavior in this repo (A9, OQ-3).

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH for installed/types/version pins and official SDK 58 docs; MEDIUM for package trust because the legitimacy gate returned `SUS` (`too-new`) for both `expo-file-system` and `expo-sharing` — human-verify checkpoint required before install.
- Architecture: HIGH — all reused components, screens, repository, typing, and navigation were read directly; edit/export flows match the approved UI-SPEC line by line.
- CSV / security: HIGH for RFC 4180 and OWASP requirements; MEDIUM for BOM/trailing-newline/formula-prefix product choices (assumptions).
- Pitfalls: HIGH for SDK 58 file API, typed routes, and SQLite typing (verified in sources/types); MEDIUM for Android share-promise lifetime (upstream Kotlin source, not runtime-tested this session); LOW for iOS edge parity.
- Validation: HIGH — baseline Jest/tsc/lint executed and passing; manual UAT gaps clearly identified (`adb` absent).

**Research date:** 2026-12-20
**Valid until:** 2027-01-19 (30 days for repo structure/APIs); re-verify package patch versions and Expo SDK 58 docs within 7 days if `npx expo install` resolves newer patches.

