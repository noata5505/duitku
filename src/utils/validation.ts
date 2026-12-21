/**
 * Validasi nama kategori custom saat user memilih 'lainnya'.
 * Aturan:
 * - Panjang 1-30 karakter
 * - Tidak duplikat dengan kategori yang sudah ada (case sensitive)
 * - Tidak boleh mengandung karakter terlarang: | , ; < > " ' \n
 */
export function validateCustomCategory(
  name: string,
  existingCategories: readonly string[]
): { isValid: boolean; value: string; error?: string } {
  const trimmed = name.trim();

  if (trimmed.length === 0) {
    return { isValid: false, value: '', error: 'Nama kategori wajib diisi' };
  }

  if (trimmed.length > 30) {
    return { isValid: false, value: '', error: 'Nama kategori maksimal 30 karakter' };
  }

  if (existingCategories.includes(trimmed)) {
    return { isValid: false, value: '', error: 'Kategori sudah ada' };
  }

  const forbiddenChars = /[|,;<>"'\n]/;
  if (forbiddenChars.test(trimmed)) {
    return { isValid: false, value: '', error: 'Karakter tidak diizinkan: | , ; < > " \' newline' };
  }

  return { isValid: true, value: trimmed };
}

export function validateAmount(amountStr: string): { isValid: boolean; value: number; error?: string } {
  if (typeof amountStr !== 'string' || amountStr.trim().length === 0) {
    return { isValid: false, value: 0, error: 'Nominal wajib diisi' };
  }

  const trimmed = amountStr.trim();
  const invalidInteger = { isValid: false as const, value: 0, error: 'Nominal harus berupa angka bulat' };

  // Angka mentah dari AmountInput, atau string dengan pemisah ribuan titik yang valid.
  if (/^\d+$/.test(trimmed)) {
    // sudah berupa digit
  } else if (/^\d{1,3}(?:\.\d{3})+$/.test(trimmed)) {
    // format ribuan id-ID, titik dibuang sebelum validasi
  } else {
    return invalidInteger;
  }

  const value = Number(trimmed.replace(/\./g, ''));
  if (!Number.isSafeInteger(value)) {
    return { isValid: false, value: 0, error: 'Nominal terlalu besar' };
  }

  if (value <= 0) {
    return { isValid: false, value: 0, error: 'Nominal harus lebih dari 0' };
  }

  return { isValid: true, value };
}
