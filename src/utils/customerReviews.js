export const REVIEW_PRODUCTS = Object.freeze([
  'Chicken Pickle',
  'Beef Pickle',
  'Toona Fish Pickle',
]);

export const REVIEW_STATUSES = Object.freeze([
  'pending',
  'approved',
  'rejected',
]);

export function getReviewSummary(reviews) {
  const count = Array.isArray(reviews) ? reviews.length : 0;
  if (count === 0) return { count: 0, average: null };

  const total = reviews.reduce((sum, review) => sum + review.rating, 0);
  return { count, average: total / count };
}

export function sortReviewsNewestFirst(reviews) {
  return [...reviews].sort((a, b) => {
    const timeA = a.createdAt?.toMillis?.() ?? 0;
    const timeB = b.createdAt?.toMillis?.() ?? 0;
    return timeB - timeA;
  });
}

export function formatReviewDate(createdAt) {
  const date = createdAt?.toDate?.();
  if (!date || Number.isNaN(date.getTime())) return '';

  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}
