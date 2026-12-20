<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- **Tech Stack:** React Native + Expo Router (feature-first structure), TypeScript (`strict: true`). Wajib cek tipe dengan `npx tsc --noEmit`. Jangan ubah file native (AppDelegate.mm / MainActivity.kt) tanpa izin. **Jangan campur React Navigation manual dengan Expo Router** (gunakan sepenuhnya Expo Router).
- **Struktur Folder:** Rute Expo Router di `app/` pada root (`app/_layout.tsx`, `app/index.tsx`, `app/transactions/add-income.tsx`, `app/transactions/add-expense.tsx`, `app/transactions/list.tsx`), dan kode fitur/DB/types di `src/`.
- **Tipe Transaksi:** Didefinisikan secara ketat sebagai `'income' | 'expense'` (tidak ada penggunaan `'in' | 'out'`).
- **Penyimpanan & Database:** SQLite lokal menggunakan repository pattern / service layer terpisah dari komponen UI. Gunakan UUID primary key, kolom `created_at` (timestamp) dan `updated_at`, serta kunci kolom `owner_id` menjadi `NULL` (sebagai persiapan cloud sync di Fase 2). Fungsi migrasi diekspor untuk digunakan pada `SQLiteProvider onInit`.
- **Mata Uang & Nominal:** Rupiah (IDR) dalam bentuk bilangan bulat (tanpa desimal, wajib > 0). Validasi ketat menggunakan regex `/^\d+$/`, diparse dengan `Number()`, dan divalidasi dengan `Number.isSafeInteger() && value > 0`.
- **Kategori Transaksi:**
  - Masuk (`income`): `gaji pokok`, `freelance`, `orang tua`, `lainnya`
  - Keluar (`expense`): `kebutuhan`, `self-reward`, `tagihan`, `lainnya`
- **Tanggal & Format:** Helper tanggal lokal perangkat (`YYYY-MM-DD` menggunakan `getFullYear`, `getMonth`, `getDate` dengan zero-padding) untuk menghindari pergeseran zona waktu WIB. Form input tanggal default hari ini dengan input teks `YYYY-MM-DD` tervalidasi.
- **Fitur Transaksi & Tampilan:**
  - Urutkan transaksi dari tanggal dan `created_at` terbaru di atas (menjamin kepastian urutan transaksi di hari yang sama).
  - Catatan singkat bersifat opsional (`note: string | null` di DB/entity, opsional `string` saat input).
  - Tampilkan 10 item terbaru di dashboard dengan opsi "Lihat semua".
  - Tombol navigasi langsung di DashboardScreen ke form `add-income` dan `add-expense`.
  - Refresh otomatis data menggunakan `useFocusEffect` dari `expo-router` pada DashboardScreen dan TransactionListScreen.
  - Ringkasan Dashboard (dihitung dinamis dari tanggal perangkat):
    * Total pengeluaran hari ini.
    * Ringkasan bulan kalender berjalan: total pemasukan bulan ini, total pengeluaran bulan ini, dan saldo/selisih bulan ini (`pemasukan bulan ini - pengeluaran bulan ini`).
  - Hapus transaksi wajib menggunakan konfirmasi native `Alert.alert()` (tombol Batal/cancel, Hapus/destructive, `{ cancelable: true }`). Pembatalan dialog tidak mengubah data. `DeleteConfirmationDialog` berupa fungsi helper.
  - Filter kategori: single-select + opsi "Semua". Menampilkan badge penanda tipe (`Masuk` / `Keluar`) pada tiap baris transaksi (terutama untuk kategori `lainnya`). Subtotal kategori menghitung total nominal per tipe secara terpisah tanpa mencampur pemasukan dan pengeluaran.
  - **Fitur Edit Transaksi DITUNDA** (bukan bagian MVP Fase 1); layer repository cukup mendukung create, list/filter, summary, dan delete dulu (tanpa tipe `any` pada repository).
- **Target Platform & Pengujian:**
  - Target utama: HP Android, offline-first. Web dan iOS masuk Non-Goal.
  - Pengujian via Expo Go di Android. Standar pemeriksaan Android: tombol/gesture Back tidak merusak state, form input/tombol simpan tidak tertutup keyboard atau navigation bar (`SafeArea`).
  - Build mandiri `.apk` offline dilakukan setelah Fase 1 selesai diverifikasi.
- **Non-Goals (Eksplisit Ditunda):** Fitur sharing keluarga/pasangan, login, sinkronisasi cloud, multi-mata uang, ekspor laporan, fitur edit transaksi, browser/iOS target.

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
| REQ-02 | Lapisan database SQLite lokal dengan skema tabel transaksi (id UUID, nominal, tipe `income` | `expense`, kategori, catatan opsional, tanggal, created_at, updated_at, owner_id DEFAULT NULL). | `expo-sqlite` v58 async API, `expo-crypto` for UUIDs, migration helper for `SQLiteProvider onInit`. |
| REQ-03 | Layanan/repository terisolasi untuk operasi create, list/filter, summary, dan delete (fitur edit ditunda, tanpa tipe `any`). | Repository pattern separating SQLite raw queries from UI components with strict types. |
| REQ-04 | Layar Utama (Dashboard): Ringkasan hari ini & bulan berjalan (pemasukan, pengeluaran, saldo), tombol navigasi form, daftar 10 transaksi terbaru diurutkan dari yang terbaru (`created_at`) dengan "Lihat semua" dan auto-refresh `useFocusEffect`. | `SQLiteProvider` + `useSQLiteContext()`, SQL aggregation, `useFocusEffect`. |
| REQ-05 | Layar/Form Tambah Pemasukan: Validasi regex `/^\d+$/` (> 0), kategori (`gaji pokok`, `freelance`, `orang tua`, `lainnya`), catatan opsional, tanggal lokal `YYYY-MM-DD` (default hari ini). | Controlled form inputs with strict integer validation and local date helper. |
| REQ-06 | Layar/Form Tambah Pengeluaran: Validasi regex `/^\d+$/` (> 0), kategori (`kebutuhan`, `self-reward`, `tagihan`, `lainnya`), catatan opsional, tanggal lokal `YYYY-MM-DD` (default hari ini). | Controlled form inputs with strict integer validation and local date helper. |
| REQ-07 | Fitur Filter Kategori di daftar transaksi: Single-select + opsi "Semua", badge tipe (`Masuk`/`Keluar`), subtotal per tipe secara terpisah tanpa tercampur. | Dynamic WHERE clauses with parameterized SQL queries and type badges. |
| REQ-08 | Fitur Hapus Transaksi dengan konfirmasi `Alert.alert()` native (batal tidak mengubah data). | `Alert.alert()` confirmation flow guarding repository delete execution. |
</phase_requirements>

# Phase 1: Core Setup & Transaksi Lokal (MVP) - Research

**Researched:** 2026-12-20  
**Domain:** React Native, Expo Router, TypeScript Strict, SQLite Local (expo-sqlite)  
**Confidence:** HIGH  

## Summary

Phase 1 establishes the foundational architecture for the **UangKu** mobile application (Android offline-first MVP). Scaffolding uses `npx create-expo-app` with the TypeScript + Expo Router template, followed by `npx expo install expo-sqlite expo-crypto @expo/vector-icons` to lock exact peer dependencies in `package-lock.json`.

The data architecture strictly mandates `'income' | 'expense'` transaction types, `owner_id DEFAULT NULL`, UUID primary keys, and strict nominal validation (`/^\d+$/` integer > 0). The repository layer is fully isolated, and UI screens (`app/` for routes, `src/` for logic/components) utilize `useFocusEffect` for automatic refresh.

## Scaffolding Strategy & Versions
- **Command:** `npx create-expo-app@latest UangKu --template expo-template-blank-typescript` (or interactive setup, then move files or run inside project directory).
- **Add Packages:** `npx expo install expo-sqlite expo-crypto @expo/vector-icons`
- **Lock Versions:** Record actual versions from generated `package.json`.

## Architecture Patterns & File Layout
```
app/
├── _layout.tsx                  # Root layout with SQLiteProvider & onInit migration
├── index.tsx                    # Dashboard route
└── transactions/
    ├── add-income.tsx           # Add income route
    ├── add-expense.tsx          # Add expense route
    └── list.tsx                 # Full transaction list route
src/
├── types/
│   └── transaction.ts           # Domain models ('income' | 'expense', etc.)
├── db/
│   └── database.ts              # SQLite database initialization & migration export
└── features/
    └── transactions/
        ├── data/
        │   └── TransactionRepository.ts # Isolated data access (no 'any')
        ├── components/
        │   ├── SummaryCard.tsx
        │   ├── RecentTransactionsList.tsx
        │   ├── CategoryFilter.tsx
        │   └── confirmation.ts  # Delete confirmation Alert helper
        └── screens/
            ├── DashboardScreen.tsx
            ├── AddTransactionScreen.tsx
            └── TransactionListScreen.tsx
```

## Validation & Date Helpers
- **Nominal Validator:**
  ```ts
  export function validateAmount(input: string): number | null {
    if (!/^\d+$/.test(input)) return null;
    const num = Number(input);
    return Number.isSafeInteger(num) && num > 0 ? num : null;
  }
  ```
- **Local Date Helper (`YYYY-MM-DD`):**
  ```ts
  export function getLocalTodayDate(): string {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
  ```
