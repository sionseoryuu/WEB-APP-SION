import { n } from './common.js';

// Product/stock domain.
// ---------- Produk & stok ----------
export const stockValue = (products) => products.filter((p) => p.track !== false).reduce((s, p) => s + n(p.stock) * n(p.cost), 0);
export const lowStock = (products) => products.filter((p) => p.track !== false && p.active !== false && n(p.stock) <= n(p.minStock));
export const buyWeightedCost = (p, qty, unitCost) => {
  const total = n(p.stock) + n(qty);
  if (total <= 0) return n(unitCost);
  return Math.round(((n(p.stock) * n(p.cost)) + n(qty) * n(unitCost)) / total);
};

