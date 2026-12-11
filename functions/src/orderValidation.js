import { createHash } from 'node:crypto';

const ADDRESS_FIELDS = [
  'fullName',
  'phone',
  'houseBuilding',
  'houseNumber',
  'streetLocality',
  'postOffice',
  'district',
  'state',
  'pincode',
  'landmark',
];

const REQUIRED_ADDRESS_FIELDS = [
  'fullName',
  'phone',
  'houseBuilding',
  'streetLocality',
  'postOffice',
  'district',
  'state',
  'pincode',
];

const ORDER_ITEM_FIELDS = ['productId', 'weight', 'quantity'];
const CANONICAL_PRODUCT_CATEGORIES = new Map([
  ['beef pickle', 'Beef Pickle'],
  ['chicken pickle', 'Chicken Pickle'],
  ['toona fish pickle', 'Toona Fish Pickle'],
  ['fish pickle', 'Toona Fish Pickle'],
]);

export class OrderValidationError extends Error {
  constructor(message, code = 'invalid-argument') {
    super(message);
    this.name = 'OrderValidationError';
    this.code = code;
  }
}

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function validateAddress(value) {
  if (!isRecord(value)) {
    throw new OrderValidationError('A delivery address is required.');
  }
  if (Object.keys(value).some((key) => !ADDRESS_FIELDS.includes(key))) {
    throw new OrderValidationError('The delivery address contains unsupported fields.');
  }

  const address = {};
  for (const field of ADDRESS_FIELDS) {
    const fieldValue = value[field] ?? '';
    if (typeof fieldValue !== 'string') {
      throw new OrderValidationError(`The delivery address ${field} is invalid.`);
    }
    address[field] = fieldValue.trim();
  }

  for (const field of REQUIRED_ADDRESS_FIELDS) {
    if (!address[field]) {
      throw new OrderValidationError(`The delivery address ${field} is required.`);
    }
  }
  if (address.fullName.length > 100 || address.phone.length > 20) {
    throw new OrderValidationError('The delivery address contains an oversized field.');
  }
  if (!/^[6-9]\d{9}$/.test(address.phone)) {
    throw new OrderValidationError('Enter a valid 10-digit Indian mobile number.');
  }
  if (!/^[1-9]\d{5}$/.test(address.pincode)) {
    throw new OrderValidationError('Enter a valid 6-digit Indian PIN code.');
  }
  for (const field of [
    'houseBuilding',
    'houseNumber',
    'streetLocality',
    'postOffice',
    'district',
    'state',
    'landmark',
  ]) {
    if (address[field].length > 200) {
      throw new OrderValidationError(`The delivery address ${field} is too long.`);
    }
  }
  return address;
}

export function validateOrderRequest(input) {
  if (!isRecord(input)) {
    throw new OrderValidationError('The order request is invalid.');
  }
  const allowedFields = [
    'requestId',
    'customerEmail',
    'items',
    'shippingAddress',
    'expectedSubtotal',
    'expectedShippingCharge',
    'expectedTotalAmount',
  ];
  if (Object.keys(input).some((key) => !allowedFields.includes(key))) {
    throw new OrderValidationError('The order request contains unsupported fields.');
  }
  if (
    typeof input.requestId !== 'string' ||
    !/^[A-Za-z0-9_-]{16,64}$/.test(input.requestId)
  ) {
    throw new OrderValidationError('The order request identifier is invalid.');
  }
  if (
    typeof input.customerEmail !== 'string' ||
    input.customerEmail.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.customerEmail.trim())
  ) {
    throw new OrderValidationError('Enter a valid email address for order updates.');
  }
  for (const field of ['expectedSubtotal', 'expectedShippingCharge', 'expectedTotalAmount']) {
    if (!Number.isSafeInteger(input[field]) || input[field] < 0) {
      throw new OrderValidationError('The displayed order total is invalid.');
    }
  }
  if (!Array.isArray(input.items) || input.items.length === 0 || input.items.length > 50) {
    throw new OrderValidationError('The order must contain between 1 and 50 items.');
  }

  const quantities = new Map();
  for (const item of input.items) {
    if (!isRecord(item) || Object.keys(item).some((key) => !ORDER_ITEM_FIELDS.includes(key))) {
      throw new OrderValidationError('Order items may only include a product, pack size, and quantity.');
    }
    if (
      typeof item.productId !== 'string' ||
      !item.productId.trim() ||
      item.productId.length > 150 ||
      item.productId.includes('/')
    ) {
      throw new OrderValidationError('An order item has an invalid product.');
    }
    if (
      typeof item.weight !== 'string' ||
      !item.weight.trim() ||
      item.weight.length > 50
    ) {
      throw new OrderValidationError('An order item has an invalid pack size.');
    }
    if (!Number.isSafeInteger(item.quantity) || item.quantity < 1 || item.quantity > 99) {
      throw new OrderValidationError('Each item quantity must be between 1 and 99.');
    }

    const key = `${item.productId}\u0000${item.weight}`;
    const nextQuantity = (quantities.get(key)?.quantity || 0) + item.quantity;
    if (nextQuantity > 99) {
      throw new OrderValidationError('The requested quantity for an item is too large.');
    }
    quantities.set(key, {
      productId: item.productId,
      weight: item.weight,
      quantity: nextQuantity,
    });
  }

  return {
    requestId: input.requestId,
    customerEmail: input.customerEmail.trim(),
    expectedSubtotal: input.expectedSubtotal,
    expectedShippingCharge: input.expectedShippingCharge,
    expectedTotalAmount: input.expectedTotalAmount,
    items: [...quantities.values()],
    shippingAddress: validateAddress(input.shippingAddress),
  };
}

export function createOrderRequestHash(input) {
  const request = validateOrderRequest(input);
  return createHash('sha256').update(JSON.stringify(request)).digest('hex');
}

function settingAmount(settings, key, fallback) {
  const amount = Number(settings[key] ?? fallback);
  if (!Number.isSafeInteger(amount) || amount < 0) {
    throw new OrderValidationError(`Store setting ${key} is invalid.`, 'failed-precondition');
  }
  return amount;
}

export function createOrderPlan(input, products, settings = {}) {
  const request = validateOrderRequest(input);
  if (!isRecord(products)) {
    throw new OrderValidationError('Product data is unavailable.', 'failed-precondition');
  }
  if (settings.codEnabled === false) {
    throw new OrderValidationError('Cash on Delivery is currently disabled.', 'failed-precondition');
  }

  let subtotal = 0;
  const orderItems = [];
  const stockUpdates = new Map();

  for (const item of request.items) {
    const product = products[item.productId];
    if (
      !isRecord(product) ||
      product.published !== true ||
      product.available !== true
    ) {
      throw new OrderValidationError('A selected product is no longer available.', 'failed-precondition');
    }
    if (typeof product.name !== 'string' || !Array.isArray(product.weights)) {
      throw new OrderValidationError('A selected product is not configured for ordering.', 'failed-precondition');
    }
    const canonicalCategory = CANONICAL_PRODUCT_CATEGORIES.get(
      product.name.trim().toLowerCase()
    );
    const productCategory =
      typeof product.category === 'string' ? product.category.trim().toLowerCase() : '';
    if (
      !canonicalCategory ||
      (productCategory && productCategory !== canonicalCategory.toLowerCase())
    ) {
      throw new OrderValidationError(
        'A selected product is not part of the current catalog.',
        'failed-precondition'
      );
    }

    const weightIndices = product.weights
      .map((weight, index) => (weight?.weight === item.weight ? index : -1))
      .filter((index) => index >= 0);
    if (weightIndices.length !== 1) {
      throw new OrderValidationError('A selected pack size is no longer available.', 'failed-precondition');
    }

    const weightIndex = weightIndices[0];
    const selectedWeight = product.weights[weightIndex];
    const price = Number(selectedWeight.price);
    const stock = Number(selectedWeight.stock);
    if (!Number.isSafeInteger(price) || price <= 0 || !Number.isSafeInteger(stock) || stock < 0) {
      throw new OrderValidationError('A selected product has invalid price or stock data.', 'failed-precondition');
    }
    if (stock < item.quantity) {
      throw new OrderValidationError(
        `Only ${stock} unit(s) remain for ${product.name} (${item.weight}).`,
        'failed-precondition'
      );
    }

    const lineTotal = price * item.quantity;
    if (!Number.isSafeInteger(lineTotal) || !Number.isSafeInteger(subtotal + lineTotal)) {
      throw new OrderValidationError('The order total is too large.');
    }
    subtotal += lineTotal;

    const weights =
      stockUpdates.get(item.productId)?.weights ||
      product.weights.map((entry) => ({ ...entry }));
    weights[weightIndex] = { ...weights[weightIndex], stock: stock - item.quantity };
    stockUpdates.set(item.productId, { weights });

    orderItems.push({
      productId: item.productId,
      name: canonicalCategory,
      category: canonicalCategory,
      weight: item.weight,
      price,
      quantity: item.quantity,
      image:
        (typeof product.primaryImage === 'string' && product.primaryImage) ||
        (Array.isArray(product.images) && typeof product.images[0] === 'string'
          ? product.images[0]
          : ''),
    });
  }

  const shippingCharge =
    subtotal >= settingAmount(settings, 'freeShippingThreshold', 999)
      ? 0
      : settingAmount(settings, 'shippingCharge', 79);
  const codFee = settingAmount(settings, 'codFee', 0);
  const totalAmount = subtotal + shippingCharge + codFee;
  if (!Number.isSafeInteger(totalAmount)) {
    throw new OrderValidationError('The order total is too large.');
  }
  if (
    request.expectedSubtotal !== subtotal ||
    request.expectedShippingCharge !== shippingCharge + codFee ||
    request.expectedTotalAmount !== totalAmount
  ) {
    throw new OrderValidationError(
      'Product prices or delivery charges changed. Review your order before placing it again.',
      'failed-precondition'
    );
  }

  return {
    requestId: request.requestId,
    customerEmail: request.customerEmail,
    shippingAddress: request.shippingAddress,
    items: orderItems,
    subtotal,
    shippingCharge: shippingCharge + codFee,
    totalAmount,
    stockUpdates,
  };
}
