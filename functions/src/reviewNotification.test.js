import assert from 'node:assert/strict';
import test from 'node:test';
import { buildReviewNotificationEmail } from './reviewNotification.js';

const review = {
  customerName: 'A customer',
  productName: 'Chicken Pickle',
  rating: 4,
  feedback: 'Tastes great.',
  status: 'pending',
  createdAt: {
    toDate: () => new Date('2026-12-11T14:43:37.000Z'),
  },
};

test('builds a pending-review email for the configured support address', () => {
  const email = buildReviewNotificationEmail({
    reviewId: 'review_123',
    review,
    ownerEmail: 'owner@example.com',
    siteUrl: 'https://tallow.example',
  });

  assert.equal(email.to, 'owner@example.com');
  assert.equal(email.from.address, 'owner@example.com');
  assert.equal(email.messageId, '<tallow-review-review_123@tallow.example>');
  assert.match(email.subject, /awaiting moderation/);
  assert.match(email.text, /Chicken Pickle/);
  assert.match(email.text, /4\/5/);
  assert.match(email.text, /Tastes great\./);
  assert.match(email.text, /Submitted: .+ IST/);
  assert.match(email.text, /https:\/\/tallow\.example\/admin\/reviews/);
  assert.match(email.html, /href="https:\/\/tallow\.example\/admin\/reviews"/);
});

test('escapes review-provided HTML before including it in the email', () => {
  const email = buildReviewNotificationEmail({
    reviewId: 'review-456',
    review: {
      ...review,
      customerName: '<script>alert(1)</script>',
      feedback: '<img src=x onerror=alert(1)>',
    },
    ownerEmail: 'owner@example.com',
    siteUrl: 'https://tallow.example',
  });

  assert.ok(!email.html.includes('<script>'));
  assert.ok(!email.html.includes('<img'));
  assert.match(email.html, /&lt;script&gt;/);
  assert.match(email.html, /&lt;img/);
});

test('rejects invalid recipients, site URLs, review states, and products', () => {
  const build = (overrides = {}) =>
    buildReviewNotificationEmail({
      reviewId: 'review-789',
      review,
      ownerEmail: 'owner@example.com',
      siteUrl: 'https://tallow.example',
      ...overrides,
    });

  assert.throws(() => build({ ownerEmail: '' }), /supportEmail/);
  assert.throws(() => build({ siteUrl: 'http://tallow.example' }), /HTTPS/);
  assert.throws(
    () => build({ review: { ...review, status: 'approved' } }),
    /incomplete or invalid/
  );
  assert.throws(
    () => build({ review: { ...review, productName: 'Other Product' } }),
    /incomplete or invalid/
  );
});
