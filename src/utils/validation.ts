export function validateAmount(amountStr: string): { isValid: boolean; value: number; error?: string } {
  if (!amountStr || typeof amountStr !== 'string') {
    return { isValid: false, value: 0, error: 'Amount is required' };
  }

  const trimmed = amountStr.trim();
  const regex = /^\d+$/;

  if (!regex.test(trimmed)) {
    return { isValid: false, value: 0, error: 'Amount must be a valid integer' };
  }

  const value = parseInt(trimmed, 10);
  if (isNaN(value) || value <= 0) {
    return { isValid: false, value: 0, error: 'Amount must be greater than zero' };
  }

  return { isValid: true, value };
}
