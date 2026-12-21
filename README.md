# UangKu

Aplikasi mobile pencatatan keuangan pribadi **offline-first** untuk Android, dibangun dengan React Native, Expo Router, TypeScript strict, dan SQLite lokal.

Status: Fase 1 dan Fase 2 selesai; Fase 3 (Cloud Sync & Sharing) masih placeholder.

## Fitur

### Sudah tersedia (Fase 1)
- Dashboard dengan ringkasan pengeluaran hari ini, pemasukan/pengeluaran/saldo bulan berjalan, dan 10 transaksi terbaru.
- Form tambah pemasukan dan pengeluaran: validasi nominal Rupiah bilangan bulat > 0, kategori sesuai tipe transaksi, catatan opsional, dan tanggal lokal (`YYYY-MM-DD`, default hari ini).
- Daftar transaksi dengan filter kategori single-select (+ "Semua"), badge tipe `Masuk`/`Keluar`, dan subtotal pemasukan/pengeluaran terpisah.
- Hapus transaksi dengan dialog konfirmasi native `Alert.alert()`.
- UI dark fintech sesuai `DESIGN.md` dengan design tokens lokal di `src/theme/`.

### Sudah tersedia (Fase 2)
- **Edit transaksi:** mengubah nominal, kategori, catatan, dan tanggal transaksi yang sudah tersimpan (tipe transaksi tetap), tersedia dari baris transaksi di Daftar Transaksi dan transaksi terbaru Dashboard.
- **Ekspor laporan:** mengekspor laporan transaksi ke file CSV (UTF-8) dari SQLite lokal sesuai filter kategori aktif atau seluruh data, lalu membagikannya melalui share sheet native Android.

### Rencana lanjutan (Fase 3 — placeholder)
- Cloud Sync & Sharing Keluarga/Pasangan menggunakan kolom `owner_id` yang sudah disiapkan.

## Teknologi
- Expo SDK 58 / React Native
- Expo Router (routing di `src/app/`)
- TypeScript strict
- `expo-sqlite` (database lokal `uangku.db`, WAL mode)
- `@expo/vector-icons` (Ionicons)

## Menjalankan Proyek
```bash
npm install
npx expo start
```

Pemeriksaan:
```bash
npx tsc --noEmit
npx expo lint
npx jest
```

## Struktur Folder
- `src/app/` — rute Expo Router (`index`, `transactions/add-income`, `transactions/add-expense`, `transactions/edit`, `transactions/list`).
- `src/features/transactions/` — fitur transaksi: `screens/`, `components/`, `data/TransactionRepository.ts`, `utils/`.
- `src/theme/` — design tokens resmi (`tokens.ts`).
- `src/db/database.ts` — migrasi dan inisialisasi SQLite.
- `src/utils/` — helper validasi nominal, tanggal lokal, format Rupiah.
- `src/__tests__/` — unit test Jest.

## Dokumentasi
- [DESIGN.md](DESIGN.md) — palet warna, tipografi, spacing, komponen inti, dan aturan aksesibilitas Android.
- [.planning/PROJECT.md](.planning/PROJECT.md) — visi, requirement Fase 1, dan planned requirements Fase 2 (Edit Transaksi & Ekspor Laporan).
- [.planning/ROADMAP.md](.planning/ROADMAP.md) — daftar fase dan requirement per fase.
- [.planning/STATE.md](.planning/STATE.md) — status pengerjaan proyek saat ini.
- [AGENTS.md](AGENTS.md) — panduan pengembangan proyek untuk kontributor/agent.
