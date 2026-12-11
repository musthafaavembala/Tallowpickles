export const PRODUCT_VARIANTS = Object.freeze({
  'Beef Pickle': Object.freeze([
    Object.freeze({ weight: '250g', price: 270 }),
    Object.freeze({ weight: '500g', price: 540 }),
  ]),
  'Chicken Pickle': Object.freeze([
    Object.freeze({ weight: '250g', price: 190 }),
    Object.freeze({ weight: '500g', price: 380 }),
  ]),
  'Toona Fish Pickle': Object.freeze([
    Object.freeze({ weight: '250g', price: 260 }),
    Object.freeze({ weight: '500g', price: 520 }),
  ]),
});

export function normalizeProductName(name) {
  const normalized = String(name || '').trim().toLowerCase();
  if (normalized === 'fish pickle') return 'Toona Fish Pickle';
  return Object.keys(PRODUCT_VARIANTS).find((productName) => productName.toLowerCase() === normalized) || '';
}

export function getProductVariants(name) {
  return PRODUCT_VARIANTS[normalizeProductName(name)] || [];
}

export function getProductVariant(name, weight) {
  return getProductVariants(name).find((variant) => variant.weight === weight) || null;
}
