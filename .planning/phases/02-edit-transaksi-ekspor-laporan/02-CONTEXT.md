# Context: Phase 2 — Edit Transaksi & Ekspor Laporan

<domain>
Melengkapi aplikasi UangKu (offline-first React Native + SQLite) dengan kemampuan mengedit transaksi yang sudah tersimpan (nominal, kategori, catatan, tanggal) dan mengekspor seluruh atau sebagian laporan transaksi ke format CSV UTF-8 melalui share sheet native Android.
</domain>

<canonical_refs>
- `DESIGN.md`: Pedoman desain UI, token warna dark fintech, spesifikasi form dan row transaksi.
- `.planning/PROJECT.md`: Persyaratan proyek dan ruang lingkup Fase 2.
- `.planning/ROADMAP.md`: Roadmap proyek UangKu (Fase 1, 2, & 3).
- `src/features/transactions/data/TransactionRepository.ts`: Repository SQLite untuk transaksi.
- `src/features/transactions/screens/AddTransactionScreen.tsx`: Form tambah transaksi yang akan direuse/diperluas untuk edit.
- `src/features/transactions/screens/TransactionListScreen.tsx`: Layar daftar transaksi dan filter kategori.
</canonical_refs>

<codebase_context>
- **Reusable assets:** `AmountInput` (validasi nominal integer), `CategoryChips` (pilihan kategori per tipe), `TransactionRepository` (akses SQLite dengan query parameterized), `formatIDR` (pemformatan mata uang).
- **Established patterns:** StyleSheet + `src/theme/tokens.ts`, `useFocusEffect` untuk refresh data, `Alert.alert` untuk konfirmasi, TypeScript strict tanpa `any`.
- **Integration points:** `TransactionRow` (menambahkan tombol edit & hapus), `TransactionListScreen` (menambahkan tombol ekspor laporan), `AddTransactionScreen` (mendukung mode edit jika diberikan parameter ID atau transaksi).
</codebase_context>

<decisions>
### 1. Desain & Alur Edit Transaksi
- **Akses Edit:** Tombol ikon edit pada setiap baris transaksi di `TransactionRow` (Daftar Transaksi dan transaksi terbaru di Dashboard).
- **Form Edit:** Menggunakan kembali `AddTransactionScreen` dalam mode edit (menerima ID transaksi, prefill data lama, tipe transaksi terkunci / immutable).
- **Validasi & Tanggal:** Validasi nominal integer > 0 dan tanggal lokal `YYYY-MM-DD` sama seperti form tambah. Batal edit/kembali tidak mengubah data.
- **Repository & Refresh:** `TransactionRepository.updateTransaction` memperbarui data dan `updated_at` (menjaga `id`, `created_at`, `owner_id`). Setelah simpan sukses, layar otomatis refresh via `useFocusEffect`.

### 2. Ekspor Laporan CSV
- **Pemicu:** Tombol "Ekspor Laporan" di header/toolbar layar Daftar Transaksi.
- **Cakupan Data:** Mengekspor seluruh data transaksi atau hanya transaksi yang sesuai dengan filter kategori aktif saat ini.
- **Format File:** File CSV UTF-8 dengan kolom: `tanggal,tipe,kategori,nominal,catatan`. Nominal menggunakan bilangan bulat tanpa pemisah ribuan.
- **Mekanisme Sharing:** Menggunakan `expo-file-system` untuk menulis file lokal sementara dan `expo-sharing` untuk membuka share sheet native Android.
- **State & Error:** Menampilkan indikator loading/disabled saat proses ekspor berlangsung dan pesan error via `Alert.alert()` jika gagal.
</decisions>

<deferred>
- Ekspor laporan ke format PDF atau Excel (ditunda untuk kesederhanaan MVP lokal).
- Cloud sync dan sharing data keluarga/pasangan (dijadwalkan untuk Phase 3).
</deferred>
