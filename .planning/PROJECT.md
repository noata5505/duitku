# Project: UangKu

## Vision & Scope
UangKu adalah aplikasi mobile pencatatan keuangan pribadi yang dirancang agar mudah digunakan sehari-hari. Fase 1 sudah menyediakan pencatatan lokal offline-first (pemasukan, pengeluaran, ringkasan, filter, hapus). Fase 2 melengkapi fitur lokal dengan **Edit Transaksi** dan **Ekspor Laporan**, dengan arsitektur data yang tetap siap dikembangkan ke fitur sharing keluarga/pasangan di fase berikutnya.

## Status
Fase 1: Complete; Fase 2: Complete; Fase 3: Planned (Future).

## Core Requirements (Fase 1 MVP)
1. **Tech Stack:** React Native, Expo Router, TypeScript strict, SQLite lokal. Jangan campur React Navigation manual dengan Expo Router; gunakan sepenuhnya routing bawaan Expo Router.
2. **Architecture:** Repository pattern / service layer untuk akses database (UUID primary key, `created_at`, `updated_at`, dan `owner_id` diset `NULL` untuk data lokal).
3. **Pemasukan & Pengeluaran:** Nominal IDR (bilangan bulat > 0), kategori sesuai jenis transaksi, **catatan singkat bersifat opsional**, tanggal (default hari ini).
4. **Dashboard & Ringkasan:** Ringkasan total pengeluaran hari ini dan bulan kalender berjalan, serta 10 transaksi terbaru (diurutkan berdasarkan tanggal & `created_at` terbaru di atas) dengan opsi "Lihat semua".
5. **Filter & Hapus:** Filter kategori (single-select + "Semua", memisahkan subtotal pemasukan dan pengeluaran) dan hapus transaksi dengan dialog konfirmasi (pembatalan tidak mengubah data).
6. **Non-Goals Fase 1 (Eksplisit Ditunda / Tidak Dikerjakan di Fase 1):**
   - Fitur sharing keluarga / pasangan
   - Login / Autentikasi
   - Sinkronisasi cloud / backend
   - Multi-mata uang

## Planned Requirements (Fase 2)

### 1. Edit Transaksi
- Pengguna dapat mengubah transaksi yang sudah tersimpan: nominal, kategori, catatan opsional, dan tanggal.
- Nominal tetap wajib bilangan bulat Rupiah > 0 dengan validasi yang sama seperti form tambah (`/^\d+$/` + `Number.isSafeInteger`); tanggal wajib format lokal `YYYY-MM-DD` yang valid.
- Tipe transaksi (`'income' | 'expense'`) tidak diubah saat edit; pilihan kategori mengikuti tipe transaksi asal.
- Aksi edit tersedia dari baris transaksi di Daftar Transaksi dan daftar transaksi terbaru di Dashboard, berupa tombol ikon `@expo/vector-icons` yang aksesibel dengan touch target minimal 44×44 px.
- Form edit menggunakan kembali komponen form yang sama (`AmountInput`, `CategoryChips`, input tanggal, input catatan) dan terisi (prefill) dengan data transaksi lama.
- Membatalkan edit / menekan tombol kembali tidak mengubah data di database.
- Repository menyediakan operasi update berdasarkan `id` dan memperbarui `updated_at`; `id`, `created_at`, dan `owner_id` tidak berubah.
- Setelah simpan berhasil, Dashboard dan Daftar Transaksi menampilkan data terbaru melalui refresh on-focus (`useFocusEffect`).

### 2. Ekspor Laporan
- Pengguna dapat mengekspor laporan transaksi dari database SQLite lokal ke file **CSV** (UTF-8) yang dapat dibagikan secara offline.
- Kolom CSV: `tanggal`, `tipe`, `kategori`, `nominal`, `catatan`; nominal ditulis sebagai bilangan bulat tanpa pemisah ribuan.
- Ekspor mencakup seluruh transaksi atau mengikuti filter kategori yang sedang aktif di layar Daftar Transaksi.
- Tombol "Ekspor Laporan" tersedia di layar Daftar Transaksi; saat proses berjalan tombol menampilkan state loading/disabled, dan kegagalan menampilkan pesan error yang jelas.
- File dibuat di penyimpanan lokal aplikasi lalu dibagikan melalui share sheet native Android (misalnya `expo-file-system` + `expo-sharing`); tidak memerlukan backend/cloud.
- Format selain CSV (PDF/Excel) dan ekspor otomatis terjadwal ditunda untuk fase berikutnya.

## Deferred / Non-Goals
- Fitur sharing keluarga / pasangan (rencana fase Cloud Sync & Sharing)
- Login / Autentikasi
- Sinkronisasi cloud / backend
- Multi-mata uang
- Format ekspor selain CSV (PDF/Excel)
