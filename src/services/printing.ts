import type { PrintJobConfig } from '../types/models';
export type PrintConfig = PrintJobConfig;
export function validatePrint(config: PrintConfig): string | undefined {
  if (!config.documentName.trim()) return 'Enter a document name.';
  if (!Number.isInteger(config.pages) || config.pages < 1) return 'Enter at least one page.';
  if (!Number.isInteger(config.copies) || config.copies < 1) return 'Enter at least one copy.';
  if (config.pages * config.copies > 200) return 'Printing is limited to 200 total pages per order.';
}
export function printingPrice(config: PrintConfig): number {
  const sideFactor = config.doubleSided ? 0.8 : 1;
  const pageCost = config.color ? 25 : 8;
  const binding = config.binding === 'spiral' ? 150 : config.binding === 'staple' ? 25 : 0;
  return Math.round(config.pages * config.copies * pageCost * sideFactor) + binding;
}
