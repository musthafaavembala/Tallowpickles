import { useEffect, useMemo, useState } from 'react';
import {
  BadgeCheck,
  Check,
  Clock3,
  LoaderCircle,
  MessageSquareText,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import RatingStars from '../../components/common/RatingStars';
import { useCart } from '../../context/CartContext';
import {
  deleteReview,
  subscribeAllReviews,
  updateReviewModeration,
} from '../../services/reviewService';
import {
  formatReviewDate,
  REVIEW_STATUSES,
  sortReviewsNewestFirst,
} from '../../utils/customerReviews';

const REVIEW_FILTERS = [
  { id: 'all', label: 'All Reviews' },
  { id: 'pending', label: 'Pending' },
  { id: 'approved', label: 'Approved' },
  { id: 'rejected', label: 'Rejected' },
];

export default function AdminReviewsPage() {
  const { addToast } = useCart();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [actionError, setActionError] = useState('');
  const [filter, setFilter] = useState('all');
  const [busyReviewId, setBusyReviewId] = useState('');

  useEffect(
    () =>
      subscribeAllReviews(
        (nextReviews) => {
          setReviews(sortReviewsNewestFirst(nextReviews));
          setLoadError('');
          setLoading(false);
        },
        (error) => {
          setLoadError(error.message || 'Could not load customer reviews.');
          setLoading(false);
        }
      ),
    []
  );

  const reviewCounts = useMemo(
    () =>
      REVIEW_STATUSES.reduce(
        (counts, status) => ({
          ...counts,
          [status]: reviews.filter((review) => review.status === status).length,
        }),
        { all: reviews.length }
      ),
    [reviews]
  );
  const visibleReviews = filter === 'all'
    ? reviews
    : reviews.filter((review) => review.status === filter);

  const moderateReview = async (review, patch) => {
    setBusyReviewId(review.id);
    setActionError('');
    try {
      await updateReviewModeration(review.id, {
        status: patch.status || review.status,
        verifiedPurchase:
          patch.verifiedPurchase ?? (review.verifiedPurchase === true),
      });
      addToast('Review moderation updated.');
    } catch (error) {
      setActionError(error.message || 'Could not update this review.');
    } finally {
      setBusyReviewId('');
    }
  };

  const removeReview = async (review) => {
    if (!window.confirm(`Permanently delete the review by ${review.customerName}?`)) {
      return;
    }
    setBusyReviewId(review.id);
    setActionError('');
    try {
      await deleteReview(review.id);
      addToast('Review deleted.', 'info');
    } catch (error) {
      setActionError(error.message || 'Could not delete this review.');
    } finally {
      setBusyReviewId('');
    }
  };

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A67C24]">
          TALLOW Moderation
        </p>
        <h1 className="font-display text-3xl font-bold text-[#17251D]">
          Customer Reviews
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-[#46534A]">
          Reviews are private until approved. Mark a purchase verified only after confirming
          the customer and product against actual WhatsApp order details.
        </p>
      </header>

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Review status">
        {REVIEW_FILTERS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={filter === item.id}
            onClick={() => setFilter(item.id)}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
              filter === item.id
                ? 'bg-[#174332] text-white'
                : 'border border-[#E0D4BE] bg-white text-[#46534A] hover:bg-[#FAF6F0]'
            }`}
          >
            {item.label} ({reviewCounts[item.id] || 0})
          </button>
        ))}
      </div>

      {actionError && (
        <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          {actionError}
        </p>
      )}

      {loading ? (
        <div className="flex items-center gap-2 rounded-2xl bg-white p-8 text-sm text-[#46534A]">
          <LoaderCircle className="h-4 w-4 animate-spin" />
          Loading submitted reviews…
        </div>
      ) : loadError ? (
        <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          {loadError}
        </p>
      ) : visibleReviews.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#CFC5B5] bg-white p-10 text-center">
          <MessageSquareText className="mx-auto h-7 w-7 text-[#A67C24]" />
          <p className="mt-3 text-sm font-semibold text-[#174332]">
            No {filter === 'all' ? '' : `${filter} `}reviews to display.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {visibleReviews.map((review) => (
            <article
              key={review.id}
              className="rounded-2xl border border-[#E7DEC9] bg-white p-5 sm:p-6 shadow-sm"
            >
              <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex items-start gap-3">
                    {review.customerPhotoUrl ? (
                      <img
                        src={review.customerPhotoUrl}
                        alt=""
                        referrerPolicy="no-referrer"
                        className="h-11 w-11 rounded-full border border-[#E0D4BE] object-cover"
                      />
                    ) : (
                      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#E8DECE] text-[#174332]">
                        <Star className="h-5 w-5" />
                      </span>
                    )}
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-semibold text-[#17251D]">
                          {review.customerName}
                        </h2>
                        <span
                          className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${
                            review.status === 'approved'
                              ? 'bg-emerald-50 text-emerald-800'
                              : review.status === 'rejected'
                                ? 'bg-rose-50 text-rose-800'
                                : 'bg-amber-50 text-amber-900'
                          }`}
                        >
                          {review.status}
                        </span>
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                        <RatingStars value={review.rating} />
                        <span className="text-xs font-semibold text-[#174332]">
                          {review.productName}
                        </span>
                        {formatReviewDate(review.createdAt) && (
                          <time className="text-xs text-[#697168]">
                            {formatReviewDate(review.createdAt)}
                          </time>
                        )}
                      </div>
                    </div>
                  </div>

                  <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-[#46534A]">
                    {review.feedback}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 lg:max-w-64 lg:justify-end">
                  {review.status !== 'approved' && (
                    <button
                      type="button"
                      disabled={busyReviewId === review.id}
                      onClick={() => moderateReview(review, { status: 'approved' })}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-800 disabled:opacity-60"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Approve
                    </button>
                  )}
                  {review.status !== 'rejected' && (
                    <button
                      type="button"
                      disabled={busyReviewId === review.id}
                      onClick={() => moderateReview(review, { status: 'rejected' })}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 px-3 py-2 text-xs font-bold text-rose-800 hover:bg-rose-50 disabled:opacity-60"
                    >
                      <X className="h-3.5 w-3.5" />
                      Reject
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={busyReviewId === review.id}
                    onClick={() =>
                      moderateReview(review, {
                        verifiedPurchase: review.verifiedPurchase !== true,
                      })
                    }
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-bold disabled:opacity-60 ${
                      review.verifiedPurchase === true
                        ? 'border-emerald-200 text-emerald-800 hover:bg-emerald-50'
                        : 'border-[#E0D4BE] text-[#46534A] hover:bg-[#FAF6F0]'
                    }`}
                  >
                    {review.verifiedPurchase === true ? (
                      <BadgeCheck className="h-3.5 w-3.5" />
                    ) : (
                      <Clock3 className="h-3.5 w-3.5" />
                    )}
                    {review.verifiedPurchase === true ? 'Purchase Verified' : 'Verify Purchase'}
                  </button>
                  <button
                    type="button"
                    disabled={busyReviewId === review.id}
                    onClick={() => removeReview(review)}
                    aria-label={`Delete review by ${review.customerName}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 px-3 py-2 text-xs font-bold text-rose-800 hover:bg-rose-50 disabled:opacity-60"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
