# Phase 1 Context: Core Setup & Transaksi Lokal (MVP)

## Domain
Membangun fondasi aplikasi React Native + Expo dengan SQLite lokal dan fitur pencatatan keuangan pribadi (pemasukan, pengeluaran, ringkasan, filter, hapus).

## Locked Decisions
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

## Acceptance Criteria (Fase 1)
1. Validasi nominal wajib berupa bilangan bulat positif (> 0).
2. Data transaksi tersimpan persis di SQLite lokal dan tetap utuh setelah aplikasi ditutup/restart.
3. Pembatalan pada dialog konfirmasi hapus transaksi memastikan data tidak terhapus.
4. Perintah `npx tsc --noEmit` lulus tanpa error TypeScript.

## Canonical Refs
- `.planning/PROJECT.md` — Project vision and scope
- `.planning/ROADMAP.md` — Phase list and requirements

## Code Context
- Proyek belum memiliki kode Expo (folder proyek masih kosong dari skema React Native/Expo). Scaffolding akan dilakukan di Fase 1.
