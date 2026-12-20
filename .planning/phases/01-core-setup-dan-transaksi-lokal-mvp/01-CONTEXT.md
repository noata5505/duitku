# Phase 1 Context: Core Setup & Transaksi Lokal (MVP)

## Domain
Membangun fondasi aplikasi React Native + Expo dengan SQLite lokal dan fitur pencatatan keuangan pribadi (pemasukan, pengeluaran, ringkasan, filter, hapus). Target utama: Android mobile, offline-first. Web browser dan iOS merupakan Non-Goals untuk Fase 1.

## Locked Decisions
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

## Acceptance Criteria (Fase 1)
1. Validasi nominal wajib berupa bilangan bulat positif (> 0) tanpa desimal, huruf, atau tanda minus.
2. Data transaksi tersimpan persis di SQLite lokal dan tetap utuh setelah aplikasi ditutup/restart.
3. Pembatalan pada dialog konfirmasi hapus transaksi (`Alert.alert`) memastikan data tidak terhapus.
4. Perintah `npx tsc --noEmit` lulus tanpa error TypeScript (`strict: true`, tanpa tipe `any`).
5. Unit test / skrip verifikasi node berhasil menguji validator nominal, helper tanggal lokal, serta perhitungan subtotal/saldo.

## Canonical Refs
- `.planning/PROJECT.md` — Project vision and scope
- `.planning/ROADMAP.md` — Phase list and requirements

## Code Context
- Proyek belum memiliki kode Expo (folder proyek masih kosong dari skema React Native/Expo). Scaffolding akan dilakukan di Fase 1 menggunakan `npx create-expo-app` dengan TypeScript + Expo Router.
