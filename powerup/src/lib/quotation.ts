// Totals for an installer's final quotation. The installer enters the prices; this only adds them up.
export function calcTotals(lines: { quantity: number; unitPrice: number }[], discount: number, taxPercent: number) {
  const subtotal = lines.reduce((s, l) => s + l.quantity * l.unitPrice, 0);
  const afterDiscount = Math.max(subtotal - discount, 0);
  const taxAmount = Math.round((afterDiscount * taxPercent) / 100);
  return { subtotal, afterDiscount, taxAmount, total: afterDiscount + taxAmount };
}