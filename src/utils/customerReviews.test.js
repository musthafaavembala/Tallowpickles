import assert from 'node:assert/strict';
import test from 'node:test';
import {
  formatReviewDate,
  getReviewSummary,
  sortReviewsNewestFirst,
} from './customerReviews.js';

test('does not report a rating when there are no approved reviews', () => {
  assert.deepEqual(getReviewSummary([]), { count: 0, average: null });
});

test('calculates the average and count from supplied ratings', () => {
  assert.deepEqual(
    getReviewSummary([{ rating: 4 }, { rating: 5 }]),
    { count: 2, average: 4.5 }
  );
});

test('sorts reviews newest first using Firestore timestamps', () => {
  const older = { id: 'older', createdAt: { toMillis: () => 100 } };
  const newer = { id: 'newer', createdAt: { toMillis: () => 200 } };

  assert.deepEqual(sortReviewsNewestFirst([older, newer]), [newer, older]);
});

test('formats a review date and leaves unresolved timestamps blank', () => {
  const timestamp = { toDate: () => new Date('2025-01-02T00:00:00.000Z') };

  assert.equal(formatReviewDate(timestamp), '2 Jan 2025');
  assert.equal(formatReviewDate(null), '');
});
