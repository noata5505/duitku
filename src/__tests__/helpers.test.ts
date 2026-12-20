import { validateAmount } from '../utils/validation';
import { getLocalTodayDate, isValidDateString } from '../utils/date';

describe('Validation Helpers', () => {
  test('validateAmount validates correct positive integers', () => {
    expect(validateAmount('15000')).toEqual({ isValid: true, value: 15000 });
    expect(validateAmount('0')).toEqual({ isValid: false, value: 0, error: 'Amount must be greater than zero' });
    expect(validateAmount('-500')).toEqual({ isValid: false, value: 0, error: 'Amount must be a valid integer' });
    expect(validateAmount('abc')).toEqual({ isValid: false, value: 0, error: 'Amount must be a valid integer' });
    expect(validateAmount('')).toEqual({ isValid: false, value: 0, error: 'Amount is required' });
  });
});

describe('Date Helpers', () => {
  test('getLocalTodayDate returns YYYY-MM-DD format', () => {
    const today = getLocalTodayDate();
    expect(today).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  test('isValidDateString validates date format correctly', () => {
    expect(isValidDateString('2026-12-20')).toBe(true);
    expect(isValidDateString('2026-13-40')).toBe(false);
    expect(isValidDateString('invalid')).toBe(false);
  });
});
