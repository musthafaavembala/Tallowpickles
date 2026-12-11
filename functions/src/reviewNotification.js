const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const REVIEW_ID_PATTERN = /^[A-Za-z0-9_-]+$/;
const REVIEW_PRODUCTS = ['Chicken Pickle', 'Beef Pickle', 'Toona Fish Pickle'];

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character]);
}

function getSubmissionDate(createdAt) {
  const date = createdAt?.toDate?.();
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    throw new Error('Review has no valid server submission timestamp.');
  }
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'Asia/Kolkata',
    timeZoneName: 'short',
  }).format(date);
}

export function buildReviewNotificationEmail({
  reviewId,
  review,
  ownerEmail,
  siteUrl,
}) {
  if (typeof reviewId !== 'string' || !REVIEW_ID_PATTERN.test(reviewId)) {
    throw new Error('Review notification has an invalid review ID.');
  }
  const recipient = typeof ownerEmail === 'string' ? ownerEmail.trim() : '';
  if (!EMAIL_PATTERN.test(recipient)) {
    throw new Error('Store supportEmail is missing or invalid.');
  }
  if (
    review?.status !== 'pending' ||
    typeof review.customerName !== 'string' ||
    !review.customerName.trim() ||
    review.customerName.length > 100 ||
    !REVIEW_PRODUCTS.includes(review.productName) ||
    !Number.isInteger(review.rating) ||
    review.rating < 1 ||
    review.rating > 5 ||
    typeof review.feedback !== 'string' ||
    !review.feedback.trim() ||
    review.feedback.length > 1500
  ) {
    throw new Error('Review details are incomplete or invalid.');
  }

  if (typeof siteUrl !== 'string') {
    throw new Error('REVIEW_SITE_URL must be an HTTPS production site origin.');
  }
  const site = new URL(siteUrl);
  if (
    site.protocol !== 'https:' ||
    site.username ||
    site.password ||
    site.pathname !== '/' ||
    site.search ||
    site.hash
  ) {
    throw new Error('REVIEW_SITE_URL must be an HTTPS production site origin.');
  }

  const dashboardUrl = new URL('/admin/reviews', site).toString();
  const submittedAt = getSubmissionDate(review.createdAt);
  const escapedName = escapeHtml(review.customerName);
  const escapedProduct = escapeHtml(review.productName);
  const escapedFeedback = escapeHtml(review.feedback);
  const escapedDashboardUrl = escapeHtml(dashboardUrl);
  const stars = `${'★'.repeat(review.rating)}${'☆'.repeat(5 - review.rating)}`;
  const messageId = `<tallow-review-${reviewId}@${site.hostname}>`;

  return {
    from: {
      name: 'TALLOW Reviews',
      address: recipient,
    },
    to: recipient,
    subject: 'New TALLOW customer review awaiting moderation',
    messageId,
    text: [
      'A new customer review has been submitted and is pending approval.',
      '',
      `Customer: ${review.customerName}`,
      `Product: ${review.productName}`,
      `Rating: ${review.rating}/5 (${stars})`,
      `Submitted: ${submittedAt}`,
      '',
      'Review:',
      review.feedback,
      '',
      `Review ID: ${reviewId}`,
      `Review dashboard: ${dashboardUrl}`,
    ].join('\n'),
    html: [
      '<h2>New TALLOW review awaiting moderation</h2>',
      '<p>A customer has submitted a review. It is still pending admin approval.</p>',
      `<p><strong>Customer:</strong> ${escapedName}<br>`,
      `<strong>Product:</strong> ${escapedProduct}<br>`,
      `<strong>Rating:</strong> ${review.rating}/5 (${stars})<br>`,
      `<strong>Submitted:</strong> ${escapeHtml(submittedAt)}</p>`,
      `<p><strong>Review:</strong></p><blockquote style="white-space:pre-wrap">${escapedFeedback}</blockquote>`,
      `<p><a href="${escapedDashboardUrl}">Review and moderate in Admin Dashboard</a></p>`,
      `<p><small>Review ID: ${escapeHtml(reviewId)}</small></p>`,
    ].join(''),
  };
}
