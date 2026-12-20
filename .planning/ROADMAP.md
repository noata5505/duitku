# Roadmap: UangKu Mobile App (Fase 1 & 2)

## Project Overview
**Name:** UangKu
**Description:** Aplikasi mobile sederhana untuk pencatatan keuangan pribadi (Fase 1: lokal dengan SQLite, siap dikembangkan untuk sharing keluarga/pasangan di masa depan).
**Tech Stack:** React Native + Expo Router (feature-first structure), TypeScript (`strict: true`), SQLite lokal.

---

## Phase List

### Phase 1: Core Setup & Transaksi Lokal (MVP)
**Goal:** Membangun fondasi proyek React Native/Expo dengan TypeScript, layer SQLite lokal menggunakan repository pattern, dan implementasi fitur MVP utama pencatatan pemasukan, pengeluaran, daftar transaksi terbaru, ringkasan bulanan/harian, filter kategori, serta hapus transaksi dengan dialog konfirmasi.
**Status:** Planned
**Dependencies:** None
**Plans:** 1/3 plans executed
- [x] 01-01-PLAN.md — Project setup, TypeScript strict, Expo Router, SQLite schema, and TransactionRepository
- [ ] 01-02-PLAN.md — Tracer bullet & Home Dashboard with today/monthly summaries and recent transactions
- [ ] 01-03-PLAN.md — Transaction add forms, category filtering, all transactions view, and delete confirmation dialog
**Requirements:**
- Struktur direktori feature-first dan konfigurasi TypeScript strict (tanpa mencampur React Navigation manual dengan Expo Router).
- Lapisan database SQLite lokal dengan skema tabel transaksi (id UUID, nominal, tipe in/out, kategori, catatan opsional, tanggal, created_at, updated_at, owner_id DEFAULT NULL).
- Layanan/repository terisolasi untuk operasi create, list/filter, summary, dan delete (fitur edit ditunda).
- Layar Utama (Dashboard): Ringkasan total pengeluaran hari ini dan bulan berjalan (kalender perangkat), serta daftar 10 transaksi terbaru diurutkan dari yang terbaru (`created_at`) dengan tombol "Lihat semua".
- Layar/Form Tambah Pemasukan: Nominal Rupiah (bilangan bulat > 0), kategori (`gaji pokok`, `freelance`, `orang tua`, `lainnya`), catatan opsional, tanggal (default hari ini).
- Layar/Form Tambah Pengeluaran: Nominal Rupiah (bilangan bulat > 0), kategori (`kebutuhan`, `self-reward`, `tagihan`, `lainnya`), catatan opsional, tanggal (default hari ini).
- Fitur Filter Kategori di daftar transaksi: Single-select + opsi "Semua", dengan subtotal kategori per tipe secara terpisah.
- Fitur Hapus Transaksi dengan konfirmasi dialog (batal tidak mengubah data).
- Non-goals Fase 1: Fitur sharing keluarga/pasangan, login, sinkronisasi cloud, multi-mata uang, ekspor laporan, fitur edit transaksi.

### Phase 2: Cloud Sync & Sharing Keluarga/Pasangan (Placeholder)
**Goal:** Menghubungkan penyimpanan lokal SQLite dengan cloud/backend serta mengaktifkan fitur sharing pencatatan keuangan dengan keluarga atau pasangan menggunakan `owner_id`.
**Status:** Planned (Future)
**Dependencies:** Phase 1
