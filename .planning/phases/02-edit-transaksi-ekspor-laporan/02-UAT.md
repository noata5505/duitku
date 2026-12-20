---
phase: "02"
slug: "edit-transaksi-ekspor-laporan"
status: passed
created: "2026-12-20"
last_tested: "2026-12-20"
---

# Phase 02 — User Acceptance Testing (UAT)

> Conversational verification of Phase 02: Edit Transaksi & Ekspor Laporan.

## Test Sessions

| ID | Date | Focus | Result | Notes |
|----|------|-------|--------|-------|
| S1 | 2026-12-20 | Edit Flow & CSV Export | ✅ passed | 9/9 tes lulus; 1 bug console (duplicate key) ditemukan & diperbaiki |

---

## Test Cases

### 1. Edit Transaksi (P2-01, P2-03, P2-05)
- [x] **Akses Edit:** Buka "Daftar Transaksi", cari satu transaksi. Apakah tombol ikon pensil (edit) muncul di sebelah tombol hapus?
- [x] **Prefill Form:** Tap tombol edit tersebut. Apakah aplikasi berpindah ke layar "Edit Pemasukan/Pengeluaran" dengan nominal, kategori, tanggal, dan catatan yang sudah terisi benar?
- [x] **Immutable Type:** Di layar edit, apakah tipe (Masuk/Keluar) muncul sebagai badge dan tidak bisa diubah?
- [x] **Batal Edit:** Ubah nominal atau catatan, lalu tekan tombol "Kembali" di header atau tombol back Android. Kembali ke daftar, apakah data transaksi tersebut **TIDAK** berubah?
- [x] **Simpan Perubahan:** Buka edit lagi, ubah kategori dan nominal (misal ke 50000). Tap "Simpan Perubahan". Apakah layar tertutup dan nominal di daftar sudah terupdate otomatis?

### 2. Ekspor Laporan CSV (P2-04, P2-05)
- [x] **Tombol Ekspor:** Di layar "Daftar Transaksi", apakah ada tombol "Ekspor Laporan" di bawah header?
- [x] **Cakupan Filter:** Set filter kategori ke salah satu (misal "Gaji"). Apakah teks di bawah tombol berubah menjadi "Cakupan ekspor: Kategori Gaji"?
- [x] **Proses Ekspor:** Tap "Ekspor Laporan". Apakah muncul loading "Mengekspor..." sebentar, lalu muncul Share Sheet Android?
- [x] **Isi CSV:** Bagikan ke aplikasi file viewer atau email. Buka file CSV-nya. Apakah kolomnya benar (`tanggal,tipe,kategori,nominal,catatan`) dan data sesuai dengan filter yang aktif?
- [x] **Zero Data:** Hapus filter, cari kategori yang tidak ada transaksinya. Tap "Ekspor Laporan". Apakah muncul Alert "Tidak Ada Transaksi"?

---

## Findings & Fixes

| # | Finding | Severity | Root cause | Fix | Status |
|---|---------|----------|------------|-----|--------|
| F1 | Console error: `Encountered two children with the same key, .$lainnya` | Low (dev warning, potensi duplikasi/omisi child) | `TransactionListScreen.tsx` menggabungkan `[...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES]`; kategori `lainnya` ada di kedua list. `CategoryChips` memakai `key={option.value}` sehingga key duplikat. | `TransactionListScreen.tsx`: dedupe via `Array.from(new Set(...))`. `CategoryChips.tsx`: key unik `key={\`${option.value ?? 'all'}-${index}\`}` sebagai pertahanan tambahan. | ✅ fixed |

Verifikasi setelah fix: `npx tsc --noEmit` exit 0, `npx expo lint` exit 0, `npx jest --ci --runInBand` 18/18 lulus.
