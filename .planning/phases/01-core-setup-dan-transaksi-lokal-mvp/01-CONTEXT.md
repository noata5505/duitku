# Phase 1 Context: Core Setup & Transaksi Lokal (MVP)

**Gathered:** 2026-12-21
**Status:** Ready for planning

<domain>
## Phase Boundary

Membangun fondasi aplikasi React Native + Expo dengan SQLite lokal dan fitur pencatatan keuangan pribadi (pemasukan, pengeluaran, ringkasan, filter, hapus). Target utama: Android mobile, offline-first. Web browser dan iOS merupakan Non-Goals untuk Fase 1.
</domain>

<decisions>
## Implementation Decisions

### 1. Desain & Alur Pemasukan / Pengeluaran (Unified Form & Route)
- **Rute Form Tambah:** Menyediakan rute baru `/transactions/add` sebagai form tunggal yang mendukung pemilihan tipe transaksi (Masuk / Keluar) secara fleksibel, sambil tetap mempertahankan rute lama (`add-income`, `add-expense`) agar kompatibel. — **Reversibility:** reversible — Rute berdampingan, tidak memecah kode lama.
- **Default Tipe:** Tidak ada default (kosong/`null`), user wajib memilih secara eksplisit di form tunggal, tombol Simpan nonaktif sampai tipe transaksi dipilih. — **Reversibility:** reversible — Validasi UI form.
- **Perilaku Ganti Tipe:** Jika user mengganti tipe (Masuk ↔ Keluar) setelah mengisi form, kategori dipertahankan jika masih valid untuk tipe baru, kalau tidak maka di-reset ke pilihan pertama kategori baru. — **Reversibility:** reversible — Logika state lokal React.
- **Tombol Dashboard:** Dashboard tetap mempertahankan dua tombol pintasan (Tambah Pemasukan / Tambah Pengeluaran), di mana masing-masing membuka form tunggal dengan tipe yang sudah terpraih (*preselected*). — **Reversibility:** reversible — Navigasi Expo Router dengan query parameter.
- **UI Pemilih Tipe:** Menggunakan *Segmented control* (Dua tombol berdampingan: Masuk | Keluar, satu aktif) yang sesuai dengan token `src/theme/` (`DESIGN.md`). — **Reversibility:** reversible — Komponen UI lokal.
- **Mode Edit:** Form tunggal juga digunakan untuk edit transaksi (`/transactions/edit`), di mana saat mode edit tipe transaksi dikunci (immutable). Navigasi kembali menggunakan `router.back()` setelah sukses menyimpan. — **Reversibility:** reversible — Reusabilitas komponen `AddTransactionScreen`.

### 2. Kategori Transaksi
- Kategori tetap menggunakan daftar tetap per tipe (`INCOME_CATEGORIES` dan `EXPENSE_CATEGORIES`), tanpa fitur input kategori custom oleh user untuk saat ini. — **Reversibility:** reversible — Keputusan desain scope MVP lokal.
</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Project Documentation
- `.planning/PROJECT.md` — Project vision and scope
- `.planning/ROADMAP.md` — Phase list and requirements
- `DESIGN.md` — UI design tokens and component specifications
</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `AmountInput`, `CategoryChips`, `TransactionRepository`, `formatIDR`.
</code_context>

<specifics>
## Specific Ideas
- User prefers a unified transaction form (`/transactions/add`) with an explicit Segmented Control for choosing Transaction Type rather than strictly isolated routes, while keeping shortcuts preselected on Dashboard.
</specifics>

<deferred>
## Deferred Ideas
- Custom category creation by user (deferred to future phases).
- Cloud sync and sharing (Phase 3).
</deferred>

---

*Phase: 01-Core Setup & Transaksi Lokal (MVP)*
*Context gathered: 2026-12-21*
