export function formatCurrency(amount) {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
}

export function formatProductDisplayName(text) {
  return String(text || '').replace(/toona/gi, (match) => {
    if (match === match.toUpperCase()) return 'TUNA';
    if (match[0] === 'T') return 'Tuna';
    return 'tuna';
  });
}

export function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
}

export function formatDate(isoOrTimestamp) {
  if (!isoOrTimestamp) return '—';
  const date =
    typeof isoOrTimestamp?.toDate === 'function'
      ? isoOrTimestamp.toDate()
      : new Date(isoOrTimestamp);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatDateTime(isoOrTimestamp) {
  if (!isoOrTimestamp) return '—';
  const date =
    typeof isoOrTimestamp?.toDate === 'function'
      ? isoOrTimestamp.toDate()
      : new Date(isoOrTimestamp);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function getTotalStock(product) {
  const configuredWeights = product?.weights?.filter(
    (weight) =>
      weight.stock !== undefined &&
      weight.stock !== null &&
      weight.stock !== '' &&
      Number.isFinite(Number(weight.stock))
  ) || [];
  if (configuredWeights.length === 0) return null;
  return configuredWeights.reduce((sum, weight) => sum + Number(weight.stock), 0);
}

export function getStartingPrice(product) {
  if (!product?.weights?.length) return 0;
  return Math.min(...product.weights.map((w) => Number(w.price) || 0));
}

export const ORDER_STATUSES = [
  'Order Placed',
  'Confirmed',
  'Processing',
  'Packed',
  'Shipped',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
];

export const ORDER_STATUS_COLORS = {
  'Order Placed': 'bg-amber-50 text-amber-800 border-amber-200',
  Confirmed: 'bg-blue-50 text-blue-800 border-blue-200',
  Processing: 'bg-purple-50 text-purple-800 border-purple-200',
  Packed: 'bg-fuchsia-50 text-fuchsia-800 border-fuchsia-200',
  Shipped: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  'Out for Delivery': 'bg-orange-50 text-orange-800 border-orange-200',
  Delivered: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Cancelled: 'bg-rose-50 text-rose-800 border-rose-200',
};
