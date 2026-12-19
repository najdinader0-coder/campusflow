import {
  deductInventory,
  initialInventory,
  restoreInventory,
  stockForProduct,
  validateInventory,
} from '../services/inventory';
import { loadInventory, saveInventory } from '../services/storage';

describe('shared inventory', () => {
  it('deducts purchased stock exactly once across multiple items', () => {
    const inventory = initialInventory();
    const next = deductInventory(inventory, [
      { productId: 'chips', quantity: 2, selectedOptionIds: [] },
      { productId: 'notebook', quantity: 1, selectedOptionIds: [] },
    ]);
    expect(stockForProduct(next, 'chips')).toBe(18);
    expect(stockForProduct(next, 'notebook')).toBe(6);
    expect(stockForProduct(inventory, 'chips')).toBe(20);
  });
  it('rejects insufficient and sold-out quantities without partial deductions', () => {
    const inventory = { ...initialInventory(), chips: 0, notebook: 1 };
    const items = [
      { productId: 'chips', quantity: 1, selectedOptionIds: [] },
      { productId: 'notebook', quantity: 1, selectedOptionIds: [] },
    ];
    expect(validateInventory(inventory, items)).toContain('Sea Salt Chips');
    expect(() => deductInventory(inventory, items)).toThrow('Sea Salt Chips');
    expect(inventory.notebook).toBe(1);
  });
  it('restores cancelled order stock once without exceeding its seed level', () => {
    const deducted = deductInventory(initialInventory(), [
      { productId: 'chips', quantity: 2, selectedOptionIds: [] },
    ]);
    const restored = restoreInventory(deducted, [{ productId: 'chips', quantity: 2, selectedOptionIds: [] }]);
    expect(restored.chips).toBe(20);
    expect(
      restoreInventory(restored, [{ productId: 'chips', quantity: 2, selectedOptionIds: [] }]).chips,
    ).toBe(20);
  });
  it('does not consume stock for printing services', () => {
    const inventory = initialInventory();
    expect(
      deductInventory(inventory, [{ productId: 'print-job', quantity: 1, selectedOptionIds: [] }]),
    ).toEqual(inventory);
  });
  it('persists the same shared ledger for any account reload', async () => {
    const next = { ...initialInventory(), chips: 18 };
    await saveInventory(next);
    expect((await loadInventory())?.chips).toBe(18);
  });
  it('can reset to sample stock', () => {
    expect(initialInventory().chips).toBe(20);
  });
});
