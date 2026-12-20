import { TransactionRepository } from '../features/transactions/data/TransactionRepository';
import { SQLiteDatabase } from 'expo-sqlite';

describe('TransactionRepository (Unit Tests with Mocked DB)', () => {
  let mockDb: jest.Mocked<SQLiteDatabase>;
  let repo: TransactionRepository;

  beforeEach(() => {
    mockDb = {
      runAsync: jest.fn().mockResolvedValue({ changes: 1, lastInsertRowId: 1 }),
      getAllAsync: jest.fn().mockResolvedValue([]),
      getFirstAsync: jest.fn().mockResolvedValue(null),
    } as unknown as jest.Mocked<SQLiteDatabase>;

    repo = new TransactionRepository(mockDb);
  });

  test('getById returns transaction when found', async () => {
    const mockTx = {
      id: 'tx-1',
      amount: 10000,
      type: 'income' as const,
      category: 'gaji pokok',
      note: 'test',
      date: '2026-06-01',
      created_at: 1000,
      updated_at: 1000,
      owner_id: null,
    };
    mockDb.getFirstAsync.mockResolvedValueOnce(mockTx);

    const result = await repo.getById('tx-1');
    expect(mockDb.getFirstAsync).toHaveBeenCalledWith(
      'SELECT * FROM transactions WHERE id = ?',
      'tx-1'
    );
    expect(result).toEqual(mockTx);
  });

  test('getById returns null when not found', async () => {
    mockDb.getFirstAsync.mockResolvedValueOnce(null);

    const result = await repo.getById('non-existent');
    expect(result).toBeNull();
  });

  test('updateTransaction updates fields and updated_at without touching id, created_at, owner_id', async () => {
    mockDb.runAsync.mockResolvedValueOnce({ changes: 1, lastInsertRowId: 1 });

    await repo.updateTransaction('tx-1', {
      amount: 25000,
      category: 'kebutuhan',
      note: 'updated note',
      date: '2026-06-02',
    });

    expect(mockDb.runAsync).toHaveBeenCalledTimes(1);
    const [query, ...params] = mockDb.runAsync.mock.calls[0];
    expect(query).toContain('UPDATE transactions');
    expect(query).toContain('SET amount = ?, category = ?, note = ?, date = ?, updated_at = ?');
    expect(query).toContain('WHERE id = ?');
    expect(params[0]).toBe(25000);
    expect(params[1]).toBe('kebutuhan');
    expect(params[2]).toBe('updated note');
    expect(params[3]).toBe('2026-06-02');
    expect(typeof params[4]).toBe('number'); // updated_at timestamp
    expect(params[5]).toBe('tx-1');
  });

  test('updateTransaction throws error when record not found (changes === 0)', async () => {
    mockDb.runAsync.mockResolvedValueOnce({ changes: 0, lastInsertRowId: 0 });

    await expect(
      repo.updateTransaction('missing-id', {
        amount: 1000,
        category: 'lainnya',
        note: null,
        date: '2026-06-01',
      })
    ).rejects.toThrow('Transaction with id missing-id not found');
  });
});
