export function validateAmount(amountStr: string): { isValid: boolean; value: number; error?: string } {
  if (typeof amountStr !== 'string' || amountStr.trim().length === 0) {
    return { isValid: false, value: 0, error: 'Nominal wajib diisi' };
  }

  const trimmed = amountStr.trim();
  const regex = /^\d+$/;

  if (!regex.test(trimmed)) {
    return { isValid: false, value: 0, error: 'Nominal harus berupa angka bulat' };
  }

  const value = Number(trimmed);
  if (!Number.isSafeInteger(value)) {
    return { isValid: false, value: 0, error: 'Nominal terlalu besar' };
  }

  if (value <= 0) {
    return { isValid: false, value: 0, error: 'Nominal harus lebih dari 0' };
  }

  return { isValid: true, value };
}
