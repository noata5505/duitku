# Phase 1 & 2: Kategori Custom untuk "Lainnya" - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-12-21
**Phase:** 01-core-setup-dan-transaksi-lokal-mvp (applies to Fase 1 & Fase 2)
**Areas discussed:** Penyimpanan kategori custom, Tampilan input teks, Validasi nama kategori, Kategori custom di filter

---

## Penyimpanan kategori custom

| Option | Description | Selected |
|--------|-------------|----------|
| Simpan permanen | Kategori custom disimpan ke daftar master, muncul di chip lain waktu | |
| Hanya satu kali pakai | Kategori custom hanya untuk transaksi yang sedang dibuat/diedit | ✓ |

**User's choice:** Hanya satu kali pakai
**Notes:** Kategori custom tidak disimpan permanen, tidak ada daftar master kategori custom.

---

## Tampilan input teks

| Option | Description | Selected |
|--------|-------------|----------|
| Di bawah chip | Input teks muncul di bawah chip kategori saat `lainnya` dipilih | ✓ |
| Gantikan chip | Input teks menggantikan chip kategori sepenuhnya | |

**User's choice:** Muncul di bawah chip kategori
**Notes:** Kondisional rendering di AddTransactionScreen.

---

## Validasi nama kategori

| Area | Selected | Description |
|------|----------|-------------|
| Panjang karakter | ✓ | Minimal 1, maksimal 30 karakter |
| Larangan duplikat | ✓ | Tidak boleh duplikat dengan kategori tetap, case sensitive |
| Karakter terlarang | ✓ | `|`, `,`, `;`, `<`, `>`, `"`, `'`, `\n` |

**User's choice:** Semua validasi di atas diterapkan
**Notes:** Pesan error ditampilkan di bawah input teks jika validasi gagal.

---

## Kategori custom di filter

| Option | Description | Selected |
|--------|-------------|----------|
| Ya | Kategori custom muncul di daftar filter kategori di Daftar Transaksi | ✓ |
| Tidak | Kategori custom tidak muncul di filter | |

**User's choice:** Ya
**Notes:** Daftar filter diambil dari distinct category dari data transaksi yang ada.

---

## the agent's Discretion

- none

## Deferred Ideas

- Simpan kategori custom ke daftar master permanen.
- Kategori custom dengan warna / ikon custom.
- Edit / hapus kategori custom yang sudah tersimpan.
- Sinkronisasi kategori custom ke cloud (Fase 3).
