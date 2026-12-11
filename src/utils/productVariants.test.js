import assert from 'node:assert/strict';
import test from 'node:test';
import { getProductVariant, getProductVariants, normalizeProductName } from './productVariants.js';

test('exposes exactly the six requested product and weight prices', () => {
  const expected = {
    'Chicken Pickle': { '250g': 190, '500g': 380 },
    'Beef Pickle': { '250g': 270, '500g': 540 },
    'Toona Fish Pickle': { '250g': 260, '500g': 520 },
  };

  for (const [productName, weights] of Object.entries(expected)) {
    assert.deepEqual(
      Object.fromEntries(getProductVariants(productName).map(({ weight, price }) => [weight, price])),
      weights
    );
    for (const [weight, price] of Object.entries(weights)) {
      assert.equal(getProductVariant(productName, weight)?.price, price);
    }
  }
});

test('normalizes the legacy Fish Pickle record name to Toona Fish Pickle', () => {
  assert.equal(normalizeProductName('Fish Pickle'), 'Toona Fish Pickle');
});
