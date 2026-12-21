# Roadmap: UangKu Mobile App (Fase 1, 2 & 3)

Referensi: [README.md](../../README.md), [PROJECT.md](PROJECT.md), [STATE.md](STATE.md), [DESIGN.md](../../DESIGN.md).

## Project Overview
**Name:** UangKu
**Description:** Aplikasi mobile sederhana untuk pencatatan keuangan pribadi (Fase 1: lokal dengan SQLite; Fase 2: edit transaksi & ekspor laporan CSV; Fase 3: sharing keluarga/pasangan di masa depan).
**Tech Stack:** React Native + Expo Router (feature-first structure), TypeScript (`strict: true`), SQLite lokal.

---

## Phase List

### Phase 1: Core Setup & Transaksi Lokal (MVP)
**Goal:** Membangun fondasi proyek React Native/Expo dengan TypeScript, layer SQLite lokal menggunakan repository pattern, dan implementasi fitur MVP utama pencatatan pemasukan, pengeluaran, daftar transaksi terbaru, ringkasan bulanan/harian, filter kategori, serta hapus transaksi dengan dialog konfirmasi.
**Status:** Complete (3/3 plans executed; verifikasi otomatis lulus, UAT perangkat direkomendasikan)
**Dependencies:** None
**Plans:** 3/3 plans executed
- [x] 01-01-PLAN.md — Project setup, TypeScript strict, Expo Router, SQLite schema, and TransactionRepository
- [x] 01-02-PLAN.md — Tracer bullet & Home Dashboard with today/monthly summaries and recent transactions
- [x] 01-03-PLAN.md — Transaction add forms, category filtering, all transactions view, and delete confirmation dialog
**Requirements:**
- Struktur direktori feature-first dan konfigurasi TypeScript strict (tanpa mencampur React Navigation manual dengan Expo Router).
- Lapisan database SQLite lokal dengan skema tabel transaksi (id UUID, nominal, tipe in/out, kategori, catatan opsional, tanggal, created_at, updated_at, owner_id DEFAULT NULL).
- Layanan/repository terisolasi untuk operasi create, list/filter, summary, dan delete (fitur edit dilanjutkan di Phase 2).
- Layar Utama (Dashboard): Ringkasan total pengeluaran hari ini dan bulan berjalan (kalender perangkat), serta daftar 10 transaksi terbaru diurutkan dari yang terbaru (`created_at`) dengan tombol "Lihat semua".
- Layar/Form Tambah Pemasukan: Nominal Rupiah (bilangan bulat > 0), kategori (`gaji pokok`, `freelance`, `orang tua`, `lainnya`), catatan opsional, tanggal (default hari ini).
- Layar/Form Tambah Pengeluaran: Nominal Rupiah (bilangan bulat > 0), kategori (`kebutuhan`, `self-reward`, `tagihan`, `lainnya`), catatan opsional, tanggal (default hari ini).
- Fitur Filter Kategori di daftar transaksi: Single-select + opsi "Semua", dengan subtotal kategori per tipe secara terpisah.
- Fitur Hapus Transaksi dengan konfirmasi dialog (batal tidak mengubah data).
- Non-goals Fase 1: Fitur sharing keluarga/pasangan, login, sinkronisasi cloud, multi-mata uang, ekspor laporan, fitur edit transaksi (fitur edit transaksi & ekspor laporan dilanjutkan di Phase 2).

### Phase 2: Edit Transaksi & Ekspor Laporan
**Goal:** Melengkapi fitur lokal MVP dengan kemampuan mengedit transaksi yang sudah tersimpan dan mengekspor laporan transaksi ke file CSV yang dapat dibagikan secara offline di Android.
**Status:** Complete (3/3 plans executed; verifikasi otomatis lulus, UAT perangkat direkomendasikan)
**Dependencies:** Phase 1
**Plans:** 3/3 plans executed
- [x] 02-01-PLAN.md — Repository getById/updateTransaction, test setup, native module install checkpoint, and CSV formatter utility
- [x] 02-02-PLAN.md — CSV export feature, toolbar UI, SDK 58 cache write, and native share sheet integration
- [x] 02-03-PLAN.md — Edit transaction feature, row action layout, edit route, and form prefill/validation/update state
**Requirements:**
- **Edit transaksi:** aksi edit pada baris transaksi (Daftar Transaksi dan daftar transaksi terbaru Dashboard), form edit prefill memakai kembali `AmountInput` dan `CategoryChips`, tipe transaksi tetap (`'income' | 'expense'`), validasi nominal bilangan bulat > 0 (`/^\d+$/` + `Number.isSafeInteger`) dan tanggal lokal `YYYY-MM-DD` yang valid.
- **Repository update:** operasi update transaksi berdasarkan `id` yang memperbarui `updated_at` tanpa mengubah `id`, `created_at`, dan `owner_id`, tetap tanpa tipe `any`.
- **Keamanan data edit:** membatalkan edit / kembali tidak mengubah data; setelah simpan berhasil, Dashboard dan Daftar Transaksi auto-refresh via `useFocusEffect`.
- **Ekspor laporan:** tombol "Ekspor Laporan" di layar Daftar Transaksi, generate file CSV UTF-8 (kolom `tanggal`, `tipe`, `kategori`, `nominal`, `catatan`; nominal bilangan bulat tanpa pemisah ribuan) dari SQLite lokal untuk seluruh data atau sesuai filter kategori aktif, lalu bagikan lewat share sheet native Android (`expo-file-system` + `expo-sharing`), tetap offline tanpa backend.
- **State & error UI:** tombol ekspor menampilkan loading/disabled saat proses berjalan dan error yang jelas jika gagal; seluruh UI mengikuti `DESIGN.md` (dark theme, token `src/theme/`, ikon `@expo/vector-icons`, touch target ≥44px, tanpa library UI web/Tailwind).
- **Verifikasi:** `npx tsc --noEmit`, `npx expo lint`, unit test untuk update repository dan helper format CSV, serta UAT Android (edit, batal edit, ekspor, share sheet).

### Phase 3: Cloud Sync & Sharing Keluarga/Pasangan (Placeholder)
**Goal:** Menghubungkan penyimpanan lokal SQLite dengan cloud/backend serta mengaktifkan fitur sharing pencatatan keuangan dengan keluarga atau pasangan menggunakan `owner_id`.
**Status:** Planned (Future)
**Dependencies:** Phase 1, Phase 2
