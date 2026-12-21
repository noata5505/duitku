# DESIGN.md — UangKu UI & Design System

Dokumen ini berisi spesifikasi desain konkret untuk aplikasi **UangKu** (React Native + Expo Router, Android offline-first). Seluruh komponen UI wajib mematuhi palet warna, tipografi, spacing, dan aturan aksesibilitas di bawah ini.

## 1. Palet Warna (Hex & Peran)
Berdasarkan referensi tema gelap (dark fintech UI), berikut palet warna resmi UangKu:
- **`background`**: `#0D0F1D` (Latar belakang utama aplikasi / layar)
- **`surface`**: `#171A2E` (Warna kartu, container, dan panel card)
- **`surfaceElevated`**: `#212542` (Warna elemen interaktif aktif / modal / header card)
- **`border`**: `#2A2F4F` (Garis pembatas tipis antar elemen / border kartu)
- **`textPrimary`**: `#FFFFFF` (Judul, angka nominal utama, teks penting)
- **`textSecondary`**: `#94A3B8` (Label, tanggal, catatan kecil, subtitle)
- **`accent`**: `#6366F1` / `#4F46E5` (Warna tombol utama / primary CTA / active state)
- **`income`**: `#10B981` (Warna indikator pemasukan / teks nominal masuk / tren positif)
- **`expense`**: `#EF4444` (Warna indikator pengeluaran / teks nominal keluar)
- **`danger`**: `#DC2626` (Warna tombol hapus / konfirmasi destruktif)

## 2. Tipografi & Angka
- **Font Family**: Menggunakan font bawaan sistem React Native (`System` / Roboto untuk Android).
- **Skala Ukuran**:
  - `displayLarge`: 32px, Bold (Nominal besar di form/summary)
  - `heading`: 20px, SemiBold (Judul section / header halaman)
  - `subheading`: 16px, Medium (Sub-judul kartu)
  - `body`: 14px, Regular (Teks umum / catatan)
  - `label`: 12px, Medium (Label kategori / keterangan kecil / badge)
- **Aturan Angka Rupiah**: 
  - Wajib menggunakan properti `fontVariant: ['tabular-nums']` pada gaya teks angka/nominal agar digit sejajar rapi secara vertikal saat ditampilkan dalam daftar transaksi.

## 3. Spacing, Radius, & Elevation
- **Spacing Scale**:
  - `xs`: 4px
  - `sm`: 8px
  - `md`: 12px
  - `lg`: 16px (Padding standar container / margin antar card)
  - `xl`: 24px (Padding luar layar utama / section header)
- **Border Radius**:
  - Kartu (`surface`): 16px
  - Tombol / Input Field: 12px
  - Chip Kategori / Badge: 8px / 20px (pill)
- **Android Elevation & Border**:
  - Kartu standar: `borderWidth: 1`, `borderColor: '#2A2F4F'`, tanpa shadow berat, atau elevation tipis `elevation: 2`.

## 4. Aturan Komponen Inti
- **`SummaryCard`**:
  - Latar `surface`, border `border`, padding `lg`, radius 16px.
  - Menampilkan angka nominal dengan `tabular-nums`, membedakan warna teks pemasukan (`income`) dan pengeluaran (`expense`).
- **`TransactionRow`**:
  - Layout horizontal (flex row, space-between).
  - Wajib menampilkan ikon dari `@expo/vector-icons` (Ionicons / MaterialCommunityIcons), kategori, tanggal, catatan opsional, dan badge tipe (`Masuk` / `Keluar`).
  - Badge `Masuk`: background `#10B98120`, teks `#10B981`. Badge `Keluar`: background `#EF444420`, teks `#EF4444`.
  - Menyediakan tombol aksi edit (`pencil-outline` / `create-outline`) dan hapus (`trash-outline`) dari `@expo/vector-icons`; masing-masing touch target minimal 44×44px dengan `accessibilityLabel` yang jelas. Ikon edit memakai `textSecondary` atau `accent`, ikon hapus memakai `danger`.
- **`CategoryChips`**:
  - Tampilan mendatar (scrollable / wrap) untuk memilih kategori tunggal (single-select). Chip aktif menggunakan background `accent` dengan teks putih (`#FFFFFF`), chip tidak aktif menggunakan background `surfaceElevated` dengan teks `textSecondary`.
- **`AmountInput`**:
  - Input teks angka dengan keyboard tipe `numeric` / `number-pad`.
  - Ukuran font besar (`displayLarge`), rata tengah atau kiri dengan format mata uang "Rp" di sebelah kiri.
  - Tampilan nominal menggunakan pemisah ribuan titik (contoh: `5.000`) agar mudah dibaca saat mengetik. State internal tetap menyimpan angka mentah (tanpa titik) untuk validasi dan penyimpanan database.
- **Segmented Control Tipe Transaksi**:
  - Dua tombol berdampingan: "Pemasukan" | "Keluar", satu aktif.
  - Chip aktif menggunakan background `incomeSurface`/`expenseSurface` dengan border `income`/`expense` dan teks warna sesuai tipe.
  - Chip tidak aktif menggunakan background `surfaceElevated` dengan border `border` dan teks `textSecondary`.
  - Tipe wajib dipilih sebelum tombol Simpan aktif.
- **Input Kategori Custom ("Lainnya")**:
  - Saat chip `lainnya` dipilih, input teks muncul di bawah chip kategori.
  - Input teks memakai `textInput` dengan `maxLength={30}`, placeholder contoh nama kategori.
  - Error validasi ditampilkan di bawah input dengan warna `danger`.
  - Validasi: panjang 1-30 karakter, tidak duplikat dengan kategori tetap (case sensitive), tidak ada karakter terlarang (`| , ; < > " ' newline`).
- **Form Edit Transaksi (Fase 2)**:
  - Menggunakan kembali komponen dan token form tambah transaksi: `AmountInput`, `CategoryChips`, kartu form `surface` dengan border `border` dan radius 16px, serta `KeyboardAvoidingView` (`behavior="padding"`).
  - Judul header memakai `heading` 20 SemiBold ("Edit Pemasukan" / "Edit Pengeluaran").
  - Tipe transaksi ditampilkan sebagai badge (`Masuk` / `Keluar`) dan tidak dapat diubah saat edit; pilihan kategori mengikuti tipe transaksi asal.
  - Tombol simpan memakai CTA utama `accent` (`#6366F1`, pressed `#4F46E5`) dengan tinggi minimal 48px; tombol kembali minimal 44×44px.
- **Ekspor Laporan (Fase 2)**:
  - Tombol "Ekspor Laporan" ditempatkan di layar Daftar Transaksi, memakai ikon `@expo/vector-icons` (misalnya `share-outline` / `download-outline`), tinggi minimal 44–48px, radius 12px, dengan gaya `accent` atau `surfaceElevated` ber-border `border`.
  - Saat proses ekspor berjalan, tombol disabled dan menampilkan indikator loading berwarna `accent`/`textSecondary`; kegagalan ditampilkan lewat dialog native `Alert.alert()` dengan pesan jelas.
  - File CSV mengikuti aturan angka Rupiah: nominal ditulis sebagai bilangan bulat tanpa pemisah ribuan agar mudah dibuka di aplikasi spreadsheet.

## 5. Anti-Patterns (DILARANG)
- ❌ **Gradasi mencolok** (dilarang menggunakan gradient warna neon/rainbow yang berlebihan pada background atau card).
- ❌ **Emoji sebagai ikon** (dilarang memakai emoji seperti 💰, 📉, 🏠 untuk ikon UI; wajib menggunakan pustaka `@expo/vector-icons`).
- ❌ **Shadow berlebihan** (dilarang menggunakan shadow tebal ala iOS `shadowOffset`/`shadowRadius` yang tidak optimal di Android).
- ❌ **Library UI web / Tailwind** (dilarang menggunakan NativeWind, Tailwind CSS, atau web UI framework; wajib murni menggunakan `StyleSheet.create` React Native dan design tokens lokal di `src/theme/`).

## 6. Aksesibilitas & Ergonomi Android
- **Touch Target**: Tinggi minimal tombol, chip, dan baris daftar transaksi adalah **44px - 48px** agar mudah dijangkau dan disentuh dengan satu tangan.
- **SafeArea & Viewport**:
  - Seluruh layar utama wajib dibungkus dengan `SafeAreaView` (atau `useSafeAreaInsets`) agar aman dari notch, cutout, system navigation bar, dan gesture bar bawah Android.
  - Form input wajib menggunakan `KeyboardAvoidingView` (`behavior="padding"`) agar tombol simpan dan input tidak tertutup oleh virtual keyboard Android.
