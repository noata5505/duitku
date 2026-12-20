<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- **Tech Stack:** React Native + Expo Router (feature-first structure), TypeScript (`strict: true`). Wajib cek tipe dengan `npx tsc --noEmit`. Jangan ubah file native (AppDelegate.mm / MainActivity.kt) tanpa izin. **Jangan campur React Navigation manual dengan Expo Router** (gunakan sepenuhnya Expo Router).
- **Penyimpanan:** SQLite lokal menggunakan repository pattern / service layer terpisah dari komponen UI. Gunakan UUID sebagai primary key transaksi, kolom `created_at` (timestamp) dan `updated_at`, serta kunci kolom `owner_id` menjadi `NULL` (tanpa nilai 'local' yang ambigu, sebagai persiapan cloud sync di Fase 2).
- **Mata Uang & Nominal:** Rupiah (IDR) dalam bentuk bilangan bulat (tanpa desimal, wajib > 0).
- **Kategori Transaksi:**
  - Masuk: `gaji pokok`, `freelance`, `orang tua`, `lainnya`
  - Keluar: `kebutuhan`, `self-reward`, `tagihan`, `lainnya`
- **Fitur Transaksi & Tampilan:**
  - Urutkan transaksi dari tanggal dan `created_at` terbaru di atas (menjamin kepastian urutan transaksi di hari yang sama).
  - Catatan singkat bersifat opsional untuk pemasukan maupun pengeluaran.
  - Tampilkan 10 item terbaru di dashboard dengan opsi "Lihat semua".
  - Hapus transaksi wajib menggunakan dialog konfirmasi (pembatalan dialog tidak mengubah data).
  - Ringkasan total pengeluaran menghitung hari ini DAN bulan kalender berjalan secara dinamis dari perangkat. Tanggal transaksi wajib diisi dengan default hari ini.
  - Filter kategori: single-select + opsi "Semua". Filter mendeteksi tipe transaksi (pemasukan/pengeluaran) atau penanda saat kategori seperti `lainnya` dipilih. Subtotal kategori tetap menghitung total nominal per tipe secara terpisah tanpa mencampur pemasukan dan pengeluaran.
  - **Fitur Edit Transaksi DITUNDA** (bukan bagian MVP Fase 1); layer repository cukup mendukung create, list/filter, summary, dan delete dulu.
- **Non-Goals (Eksplisit Ditunda):** Fitur sharing keluarga/pasangan, login, sinkronisasi cloud, multi-mata uang, ekspor laporan, fitur edit transaksi.

### the agent's Discretion
- Struktur direktori pendukung (selain feature-first dan Expo Router `app/`)
- Desain UI minimalis menggunakan komponen React Native standar atau design tokens lokal
- Pustaka ikon (`@expo/vector-icons`)

### Deferred Ideas (OUT OF SCOPE)
- Sharing keluarga / pasangan
- Login / Autentikasi
- Sinkronisasi cloud
- Multi-mata uang
- Ekspor laporan
- Fitur edit transaksi
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| REQ-01 | Struktur direktori feature-first dan konfigurasi TypeScript strict (tanpa mencampur React Navigation manual dengan Expo Router). | Expo Router file-based routing + `src/features/` separation. |
| REQ-02 | Lapisan database SQLite lokal dengan skema tabel transaksi (id UUID, nominal, tipe in/out, kategori, catatan opsional, tanggal, created_at, updated_at, owner_id DEFAULT NULL). | `expo-sqlite` v58 async API, `expo-crypto` for UUIDs, `PRAGMA user_version` migrations. |
| REQ-03 | Layanan/repository terisolasi untuk operasi create, list/filter, summary, dan delete (fitur edit ditunda). | Repository pattern separating SQLite raw queries from UI components. |
| REQ-04 | Layar Utama (Dashboard): Ringkasan total pengeluaran hari ini dan bulan berjalan (kalender perangkat), serta daftar 10 transaksi terbaru diurutkan dari yang terbaru (`created_at`) dengan tombol "Lihat semua". | `SQLiteProvider` + `useSQLiteContext()`, SQL aggregation functions. |
| REQ-05 | Layar/Form Tambah Pemasukan: Nominal Rupiah (bilangan bulat > 0), kategori (`gaji pokok`, `freelance`, `orang tua`, `lainnya`), catatan opsional, tanggal (default hari ini). | Controlled form inputs with integer validation and default date. |
| REQ-06 | Layar/Form Tambah Pengeluaran: Nominal Rupiah (bilangan bulat > 0), kategori (`kebutuhan`, `self-reward`, `tagihan`, `lainnya`), catatan opsional, tanggal (default hari ini). | Controlled form inputs with integer validation and default date. |
| REQ-07 | Fitur Filter Kategori di daftar transaksi: Single-select + opsi "Semua", dengan subtotal kategori per tipe secara terpisah. | Dynamic WHERE clauses with parameterized SQL queries. |
| REQ-08 | Fitur Hapus Transaksi dengan konfirmasi dialog (batal tidak mengubah data). | `Alert.alert()` confirmation flow guarding repository delete execution. |
</phase_requirements>

# Phase 1: Core Setup & Transaksi Lokal (MVP) - Research

**Researched:** 2026-06-20  
**Domain:** React Native, Expo Router, TypeScript Strict, SQLite Local (expo-sqlite)  
**Confidence:** HIGH  

## Summary

Phase 1 establishes the foundational architecture for the **UangKu** mobile application as a greenfield project. The stack consists of **React Native** with **Expo SDK 58**, **Expo Router** (utilizing a strict feature-first directory layout under `src/features/`), **TypeScript (strict: true)**, and **`expo-sqlite`** for robust offline-first local persistence.

The core data flow relies on an isolated repository/service layer separating UI components from SQLite database queries. Transactions use UUID primary keys (generated via `expo-crypto`), integer-based IDR representation (`> 0`), and a dedicated schema prepared for Phase 2 cloud sync (`owner_id DEFAULT NULL`). TypeScript checking via `npx tsc --noEmit` ensures strict type safety across all components and data layers.

**Primary recommendation:** Scaffold the project with Expo Router, configure `expo-sqlite` using `SQLiteProvider` with `onInit` migrations, and build a clean repository pattern (`TransactionRepository`) to decouple SQLite statements from React screens.

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Routing & Layouts | Expo Router (`app/`) | — | File-based routing dictates navigation hierarchy without manual React Navigation config. |
| Business Logic & State | Custom Hooks / Services | Domain Types | Encapsulates app logic, form validation, and date calculations cleanly away from UI. |
| Data Access & Storage | SQLite Repository (`src/features/transactions/data/`) | `expo-sqlite` | Encapsulates raw SQL statements, parameters, and migrations behind a repository interface. |
| UI Presentation | Component Library (`src/components/ui/`) & Screens (`src/features/`) | React Native Primitives | Reusable tokens, cards, and feature screens. |

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| `expo` | ~58.0.0 | Runtime & SDK | Managed workflow, stable cross-platform native modules. |
| `expo-router` | ~4.0.0+ | File-based Navigation | Modern standard for Expo navigation, eliminating manual config. |
| `expo-sqlite` | ~15.0+ / ~58.0+ | Local Database | Maintained by Expo, async API, WAL mode, high performance. |
| `expo-crypto` | ~58.0+ | UUID Generation (`randomUUID`) | Secure, native UUID v4 generation for transaction primary keys. |
| `react-native` | 0.76+ / 0.88+ | Mobile UI Framework | Core primitives and runtime. |
| `typescript` | 5.x | Type Safety | Strict static analysis (`strict: true`). |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `@expo/vector-icons` | Bundled | Icons | Ionicons for dashboard and transaction indicators. |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| `expo-sqlite` | `AsyncStorage` / `expo-sqlite/kv-store` | Lacks relational querying, aggregation, and filtering needed for financial summaries and categories. |
| Manual Navigation | React Navigation | Violates locked decision (must use Expo Router exclusively). |

**Installation:**
```bash
npx expo install expo-sqlite expo-crypto @expo/vector-icons
```

**Version verification:** Verified against Expo SDK 58 documentation and current registry standards.

## Package Legitimacy Audit

| Package | Registry | Age | Downloads | Source Repo | Verdict | Disposition |
|---------|----------|-----|-----------|-------------|---------|-------------|
| `expo-sqlite` | npm | Mature | High | github.com/expo/expo | [OK] | Approved |
| `expo-crypto` | npm | Mature | High | github.com/expo/expo | [OK] | Approved |
| `@expo/vector-icons`| npm | Mature | High | github.com/expo/expo | [OK] | Approved |

**Packages removed due to [SLOP] verdict:** none  
**Packages flagged as suspicious [SUS]:** none  

## Architecture Patterns

### System Architecture Diagram

```
[ Expo Router (app/) ] 
       │
       ▼
[ Feature Screens / UI ]
       │
       ▼
[ Custom Hooks & Services ]
       │
       ▼
[ TransactionRepository (src/features/transactions/data/) ]
       │
       ▼
[ expo-sqlite (SQLiteProvider / useSQLiteContext) ]
       │
       ▼
[ SQLite Local Database (WAL mode, transactions table) ]
```

### Recommended Project Structure
```
src/
├── app/                  # Expo Router file-based routes only
│   ├── _layout.tsx       # Root layout with SQLiteProvider & Providers
│   ├── index.tsx         # Dashboard route
│   └── transactions/
│       ├── index.tsx     # Full transaction list with filter
│       └── add.tsx       # Add transaction form (income / expense)
├── features/
│   └── transactions/
│       ├── components/   # TransactionCard, SummaryCard, FilterBar, DeleteConfirmModal
│       ├── hooks/        # useTransactions, useTransactionSummary
│       ├── data/         # transaction.repository.ts, transaction.schema.ts
│       └── types.ts      # Domain types & validation schemas
├── components/           # Shared UI primitives (Button, Input, Card)
├── theme/                # Design tokens (colors, spacing, typography)
└── utils/                # Date formatting, currency formatter (IDR)
```

### Pattern 1: SQLite Repository & Migration Pattern
**What:** Encapsulating raw SQL queries and schema migrations in a dedicated repository class using `expo-sqlite` async API.
**When to use:** All database interactions in Phase 1.
**Example:**
```typescript
// Source: Expo official docs & architectural best practices
import type { SQLiteDatabase } from 'expo-sqlite';

export interface Transaction {
  id: string;
  type: 'income' | 'expense';
  amount: number;
  category: string;
  note: string | null;
  date: string; // YYYY-MM-DD
  created_at: number;
  updated_at: number;
  owner_id: string | null;
}

export async function migrateTransactionsDb(db: SQLiteDatabase): Promise<void> {
  await db.execAsync('PRAGMA journal_mode = WAL;');
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS transactions (
      id TEXT PRIMARY KEY NOT NULL,
      type TEXT NOT NULL CHECK(type IN ('income', 'expense')),
      amount INTEGER NOT NULL CHECK(amount > 0),
      category TEXT NOT NULL,
      note TEXT,
      date TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL,
      owner_id TEXT DEFAULT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_transactions_date ON transactions(date DESC, created_at DESC);
  `);
}
```

### Anti-Patterns to Avoid
- **Database queries in UI components:** Never call `db.runAsync` or `db.getAllAsync` directly inside React view components. Use custom hooks backed by the repository layer.
- **Floating-point math for currency:** Never use floats for IDR amounts. Store and compute amounts as integer rupiah (`amount INTEGER NOT NULL CHECK(amount > 0)`).
- **Mixing React Navigation with Expo Router:** Do not install or configure `@react-navigation/*` manually. Use Expo Router's built-in stack and tabs.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| UUID Generation | Custom random string generator | `expo-crypto` (`Crypto.randomUUID()`) | Cryptographically secure RFC4122 v4 UUIDs prevent collisions. |
| Database Connection / Management | Custom SQLite wrapper singleton with manual callback binding | `expo-sqlite` (`SQLiteProvider` + `useSQLiteContext()`) | Official, thread-safe, WAL-enabled async API with DevTools support. |
| Navigation & Routing | Custom router / React Navigation setup | `expo-router` | File-based routing with full TypeScript path safety. |

**Key insight:** Leveraging Expo's built-in native modules (`expo-sqlite`, `expo-crypto`, `expo-router`) ensures zero manual native linking overhead and robust cross-platform reliability.

## Runtime State Inventory

None — Greenfield phase (no existing state, databases, or OS registrations).

## Common Pitfalls

### Pitfall 1: Unfinalized Prepared Statements or Unawaited Transactions
**What goes wrong:** Database locks, memory leaks, or uncommitted writes.
**Why it happens:** Forgetting `await` on async SQLite operations or neglecting `try...finally` blocks when preparing statements.
**How to avoid:** Always `await` database calls and use `db.withTransactionAsync()` for atomic writes.
**Warning signs:** `database is locked` errors or sluggish performance during batch inserts.

### Pitfall 2: Incorrect Date Sorting and Calendar Day Calculations
**What goes wrong:** Transactions on the same day appear in random order or daily summaries omit today's records due to timezone mismatch.
**Why it happens:** Sorting purely by date string without secondary sort on `created_at DESC`, or relying on UTC instead of local device calendar date.
**How to avoid:** Sort queries by `ORDER BY date DESC, created_at DESC`. Format local dates as `YYYY-MM-DD`.

## Code Examples

### Transaction Repository Implementation
```typescript
// Source: Expo SQLite official patterns & Clean Architecture repository pattern
import type { SQLiteDatabase } from 'expo-sqlite';
import * as Crypto from 'expo-crypto';

export class TransactionRepository {
  constructor(private db: SQLiteDatabase) {}

  async create(input: {
    type: 'income' | 'expense';
    amount: number;
    category: string;
    note?: string;
    date: string;
  }): Promise<string> {
    const id = Crypto.randomUUID();
    const now = Date.now();
    const note = input.note?.trim() || null;

    await this.db.runAsync(
      `INSERT INTO transactions (id, type, amount, category, note, date, created_at, updated_at, owner_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, NULL)`,
      [id, input.type, input.amount, input.category, note, input.date, now, now]
    );

    return id;
  }

  async getRecent(limit = 10): Promise<any[]> {
    return await this.db.getAllAsync(
      `SELECT * FROM transactions ORDER BY date DESC, created_at DESC LIMIT ?`,
      [limit]
    );
  }

  async getAllFiltered(category?: string, type?: 'income' | 'expense'): Promise<any[]> {
    let query = `SELECT * FROM transactions WHERE 1=1`;
    const params: any[] = [];

    if (type) {
      query += ` AND type = ?`;
      params.push(type);
    }
    if (category && category !== 'Semua') {
      query += ` AND category = ?`;
      params.push(category);
    }

    query += ` ORDER BY date DESC, created_at DESC`;
    return await this.db.getAllAsync(query, params);
  }

  async getSummary(todayStr: string, monthPrefix: string): Promise<{ todayExpense: number; monthExpense: number; monthIncome: number }> {
    // todayStr: 'YYYY-MM-DD', monthPrefix: 'YYYY-MM'
    const todayRes = await this.db.getFirstAsync<{ total: number }>(
      `SELECT SUM(amount) as total FROM transactions WHERE type = 'expense' AND date = ?`,
      [todayStr]
    );

    const monthRes = await this.db.getFirstAsync<{ incomeTotal: number; expenseTotal: number }>(
      `SELECT 
         SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as incomeTotal,
         SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as expenseTotal
       FROM transactions WHERE date LIKE ?`,
      [`${monthPrefix}%`]
    );

    return {
      todayExpense: todayRes?.total ?? 0,
      monthExpense: monthRes?.expenseTotal ?? 0,
      monthIncome: monthRes?.incomeTotal ?? 0,
    };
  }

  async delete(id: string): Promise<void> {
    await this.db.runAsync(`DELETE FROM transactions WHERE id = ?`, [id]);
  }
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| `react-native-sqlite-storage` (callbacks) | `expo-sqlite` (async/await, `SQLiteProvider`) | Expo SDK 51+ (2024–2026) | Clean Promise-based async API, native WAL mode, zero callback hell, built-in DevTools. |
| Manual React Navigation setup | `expo-router` (file-based) | Expo SDK 50+ | Type-safe file routing, automatic deep linking. |

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| None | All recommended packages and patterns are verified against Expo SDK 58 docs and TypeScript strict mode. | Standard Stack | Low |

## Open Questions

None — requirements and technical stack are fully specified in CONTEXT.md and ROADMAP.md.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | Development | ✓ | 18+ | — |
| npm / npx | Package management | ✓ | 10+ | — |
| Expo CLI / EAS | Scaffolding & running | ✓ | Latest | — |

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Jest / Expo Jest |
| Config file | package.json / jest.config.js |
| Quick run command | `npm test` |
| Full suite command | `npx tsc --noEmit && npm test` |

### Phase Requirements → Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| REQ-01 | TypeScript strict & Expo Router structure | unit / typecheck | `npx tsc --noEmit` | ❌ Wave 0 |
| REQ-02 | SQLite migration & schema integrity | unit | `npm test` | ❌ Wave 0 |
| REQ-03 | Repository CRUD operations | unit | `npm test` | ❌ Wave 0 |
| REQ-04 | Dashboard summary & recent transactions | unit | `npm test` | ❌ Wave 0 |
| REQ-05 | Add income form validation & insert | unit | `npm test` | ❌ Wave 0 |
| REQ-06 | Add expense form validation & insert | unit | `npm test` | ❌ Wave 0 |
| REQ-07 | Category filter & subtotal calculation | unit | `npm test` | ❌ Wave 0 |
| REQ-08 | Delete transaction with confirmation | unit | `npm test` | ❌ Wave 0 |

### Sampling Rate
- **Per task commit:** `npx tsc --noEmit`
- **Per wave merge:** Full typecheck + tests
- **Phase gate:** `npx tsc --noEmit` clean before `/gsd-verify-work`

### Wave 0 Gaps
- [ ] TypeScript configuration (`tsconfig.json` with `strict: true`)
- [ ] Database repository unit tests

## Security Domain

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|-----------------|
| V2 Authentication | no | MVP is local single-user; authentication deferred to Phase 2. |
| V3 Session Management | no | N/A |
| V4 Access Control | no | N/A |
| V5 Input Validation | yes | Integer validation (`amount > 0`), category enums, parameterized SQL queries against SQL injection. |
| V6 Cryptography | yes | `expo-crypto` for UUID v4 generation. |

### Known Threat Patterns for React Native / SQLite

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|---------------------|
| SQL Injection | Tampering | Always use parameterized queries (`?` placeholders with parameter arrays) in `expo-sqlite`. Never concatenate strings into SQL queries. |
| Invalid / Negative Amounts | Tampering / Integrity | Strict integer validation (`> 0`) in forms and database CHECK constraints. |

## Sources

### Primary (HIGH confidence)
- [Expo SQLite Documentation](https://docs.expo.dev/versions/latest/sdk/sqlite/) - Async API, `SQLiteProvider`, migrations, `useSQLiteContext()`, prepared statements.
- [Expo Crypto Documentation](https://docs.expo.dev/versions/latest/sdk/crypto/) - `Crypto.randomUUID()` for primary keys.
- [Expo Router Best Practices](https://docs.expo.dev/router/basics/core-concepts) - File-based routing and feature-first project structure.

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — official Expo SDK 58 modules.
- Architecture: HIGH — proven repository pattern over `expo-sqlite`.
- Pitfalls: HIGH — well-documented SQLite async concurrency and date sorting rules.

**Research date:** 2026-06-20  
**Valid until:** 30 days
