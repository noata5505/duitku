# Phase 1 & 2 Context: Kategori Custom untuk "Lainnya"

**Gathered:** 2026-12-21
**Status:** Ready for planning
**Applies to:** Fase 1 (Core Setup & Transaksi Lokal MVP) dan Fase 2 (Edit Transaksi & Ekspor Laporan)

<domain>
## Domain Boundary

Menambahkan kemampuan user memasukkan kategori manual (custom) ketika memilih kategori `lainnya` pada form pemasukan atau pengeluaran. Kategori custom hanya berlaku untuk transaksi yang sedang dibuat/diedit, tidak disimpan permanen ke daftar kategori. Tampilan input teks muncul di bawah chip kategori saat `lainnya` dipilih. Kategori custom juga muncul di daftar filter kategori di layar Daftar Transaksi.
</domain>

<decisions>
## Implementation Decisions

### 1. Kategori Custom Input
- **Pemicu:** Saat user memilih chip `lainnya` (baik di INCOME_CATEGORIES maupun EXPENSE_CATEGORIES), input teks muncul di bawah chip kategori untuk memasukkan nama kategori manual. — **Reversibility:** reversible — Kondisional rendering di AddTransactionScreen.
- **Penyimpanan:** Kategori custom hanya digunakan untuk transaksi yang sedang dibuat atau diedit. Tidak disimpan permanen ke daftar kategori tetap (`INCOME_CATEGORIES` / `EXPENSE_CATEGORIES`). Tidak ada daftar master kategori custom yang diakumulasi. — **Reversibility:** reversible — Tidak ada skema database baru.
- **Validasi nama kategori:**
  - Panjang karakter minimal 1 dan maksimal 30 karakter.
  - Tidak boleh duplikat dengan kategori yang sudah ada dalam daftar tetap (case sensitive).
  - Karakter terlarang: `|`, `,`, `;`, `<`, `>`, `"`, `'`, `\n` (karakter yang bisa mengganggu CSV dan tampilan).
  - Jika validasi gagal, tampilkan pesan error di bawah input teks. — **Reversibility:** reversible — Logika validasi lokal.
- **Nilai yang disimpan:** Jika user memilih `lainnya` dan mengetik kategori custom, `category` yang disimpan ke database adalah teks custom tersebut (bukan string `lainnya`). Jika user memilih `lainnya` tanpa mengetik, `category` tetap disimpan sebagai `lainnya`. — **Reversibility:** reversible — String disimpan di kolom `category`.

### 2. Tampilan di Form Tambah dan Edit
- **Form tambah (`/transactions/add`, `add-income`, `add-expense`):** Saat `lainnya` dipilih, input teks muncul di bawah chip kategori. Kategori custom mengikuti tipe transaksi yang dipilih (income/expense). — **Reversibility:** reversible — Komponen UI lokal.
- **Form edit (`/transactions/edit`):** Tipe transaksi terkunci (immutable). Jika transaksi asli menggunakan kategori custom, input teks terprefill dengan nilai kategori tersebut dan user dapat mengubahnya. — **Reversibility:** reversible — Reuse AddTransactionScreen mode edit.

### 3. Filter Kategori di Daftar Transaksi
- Kategori custom yang digunakan dalam transaksi muncul sebagai opsi filter di daftar kategori (single-select + "Semua") di layar Daftar Transaksi dan `TransactionListScreen`. — **Reversibility:** reversible — Daftar filter diambil dari data transaksi yang ada (distinct category).

### 4. Ekspor CSV (Fase 2)
- Kategori custom diekspor sebagai teks asli di kolom `kategori` tanpa pemisah ribuan atau encoding khusus. Tidak ada perubahan format CSV. — **Reversibility:** reversible — Tidak ada skema baru.
</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

- `.planning/PROJECT.md` — Project vision and scope
- `.planning/ROADMAP.md` — Phase list and requirements
- `DESIGN.md` — UI design tokens and component specifications
- `.planning/phases/01-core-setup-dan-transaksi-lokal-mvp/01-CONTEXT.md` — Phase 1 context (categories, unified form)
- `.planning/phases/02-edit-transaksi-ekspor-laporan/02-CONTEXT.md` — Phase 2 context (edit, CSV export)
- `src/types/transaction.ts` — INCOME_CATEGORIES, EXPENSE_CATEGORIES, Transaction type
- `src/features/transactions/screens/AddTransactionScreen.tsx` — Form tambah/edit transaksi
- `src/features/transactions/components/CategoryChips.tsx` — Komponen chip kategori
- `src/features/transactions/screens/TransactionListScreen.tsx` — Daftar transaksi dan filter kategori
- `src/utils/validation.ts` — validateAmount (untuk pola validasi yang dapat direuse)
</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `CategoryChips` — chip kategori per tipe, bisa direuse untuk custom category input.
- `AmountInput` — pola input validasi nominal yang dapat direuse.
- `TransactionRepository` — create, update, list/filter dengan parameterized queries.
- `validateAmount` — pola validasi string di `src/utils/validation.ts`.

### Established Patterns
- StyleSheet + `src/theme/tokens.ts` (dark fintech design).
- TypeScript strict tanpa `any`.
- `useFocusEffect` untuk refresh data otomatis.
- `Alert.alert` untuk konfirmasi dan error.
- Form tunggal `AddTransactionScreen` dengan mode edit (tipe immutable).
</code_context>

<specifics>
## Specific Ideas
- Kategori custom hanya untuk transaksi yang sedang dibuat/diedit (tidak diakumulasi ke daftar master).
- Input teks muncul di bawah chip kategori saat `lainnya` dipilih.
- Validasi: panjang 1-30 karakter, no duplicate (case sensitive), no forbidden chars (`| , ; < > " ' \n`).
- Kategori custom muncul di filter kategori di Daftar Transaksi.
</specifics>

<deferred>
## Deferred Ideas
- Simpan kategori custom ke daftar master permanen (master data kategori).
- Kategori custom dengan warna / ikon custom.
- Edit / hapus kategori custom yang sudah tersimpan.
- Sinkronisasi kategori custom ke cloud (Fase 3).
</deferred>

---

*Phase: 01-Core Setup & Transaksi Lokal (MVP) + Fase 2 Edit Transaksi & Ekspor Laporan*
*Context gathered: 2026-12-21*