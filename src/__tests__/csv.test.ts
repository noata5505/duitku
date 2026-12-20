import { formatTransactionsCsv, escapeCsvField } from '../features/transactions/utils/csv';
import { Transaction } from '../types/transaction';

describe('CSV Utility', () => {
  const sampleTransaction: Transaction = {
    id: '1',
    amount: 50000,
    type: 'income',
    category: 'gaji pokok',
    note: 'Gaji bulanan',
    date: '2026-06-01',
    created_at: 1000,
    updated_at: 1000,
    owner_id: null,
  };

  test('escapes fields per RFC 4180', () => {
    expect(escapeCsvField('hello,world')).toBe('"hello,world"');
    expect(escapeCsvField('say "hello"')).toBe('"say ""hello"""');
    expect(escapeCsvField('line\nbreak')).toBe('"line\nbreak"');
  });

  test('neutralizes formula injection with comma', () => {
    const escaped = escapeCsvField('=SUM(1,2)');
    expect(escaped).toBe(`"'=SUM(1,2)"`);
  });

  test('formats empty transactions array to header only', () => {
    expect(formatTransactionsCsv([])).toBe('tanggal,tipe,kategori,nominal,catatan');
  });

  test('formats transactions correctly with CRLF separators', () => {
    const txs: Transaction[] = [
      sampleTransaction,
      {
        id: '2',
        amount: 15000,
        type: 'expense',
        category: 'kebutuhan',
        note: 'Makan "siang", enak',
        date: '2026-06-02',
        created_at: 2000,
        updated_at: 2000,
        owner_id: null,
      },
    ];
    const csv = formatTransactionsCsv(txs);
    const lines = csv.split('\r\n');
    expect(lines.length).toBe(3);
    expect(lines[0]).toBe('tanggal,tipe,kategori,nominal,catatan');
    expect(lines[1]).toBe('2026-06-01,income,gaji pokok,50000,Gaji bulanan');
    expect(lines[2]).toBe('2026-06-02,expense,kebutuhan,15000,"Makan ""siang"", enak"');
  });
});
