import { useEffect, useState } from 'react';
import {
  BadgeCheck,
  LoaderCircle,
  MessageSquareText,
  UserRound,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { isFirebaseConfigured } from '../../lib/firebase';
import {
  createCustomerReview,
  subscribeApprovedReviews,
} from '../../services/reviewService';
import {
  formatReviewDate,
  getReviewSummary,
  REVIEW_PRODUCTS,
  sortReviewsNewestFirst,
} from '../../utils/customerReviews';
import { getGoogleSignInErrorMessage } from '../../utils/authErrors';
import { formatProductDisplayName } from '../../utils/formatters';
import RatingStars from '../common/RatingStars';

export default function CustomerReviewsSection() {
  const { user, isGoogleUser, signInWithGoogle, authLoading } = useAuth();
  const { addToast } = useCart();
  const [reviews, setReviews] = useState([]);
  const [loadingReviews, setLoadingReviews] = useState(isFirebaseConfigured);
  const [reviewsError, setReviewsError] = useState(
    isFirebaseConfigured ? '' : 'Customer reviews require the existing Firebase configuration.'
  );
  const [signingIn, setSigningIn] = useState(false);
  const [waitingForGoogleAuth, setWaitingForGoogleAuth] = useState(false);
  const [reviewFormOpen, setReviewFormOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [productName, setProductName] = useState('');
  const [rating, setRating] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [formError, setFormError] = useState('');
  const [submissionMessage, setSubmissionMessage] = useState('');

  useEffect(() => {
    if (!isFirebaseConfigured) {
      setLoadingReviews(false);
      setReviewsError('Customer reviews require the existing Firebase configuration.');
      return undefined;
    }

    return subscribeApprovedReviews(
      (nextReviews) => {
        setReviews(sortReviewsNewestFirst(nextReviews));
        setReviewsError('');
        setLoadingReviews(false);
      },
      (error) => {
        setReviewsError(error.message || 'Could not load approved reviews.');
        setLoadingReviews(false);
      }
    );
  }, []);

  useEffect(() => {
    if (waitingForGoogleAuth && !authLoading && user && isGoogleUser) {
      setWaitingForGoogleAuth(false);
      setReviewFormOpen(true);
    }
  }, [authLoading, isGoogleUser, user, waitingForGoogleAuth]);

  useEffect(() => {
    if (!reviewFormOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setReviewFormOpen(false);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [reviewFormOpen]);

  const summary = getReviewSummary(reviews);

  const handleOpenReview = async () => {
    setFormError('');
    setSubmissionMessage('');

    if (authLoading || signingIn) return;
    if (user && isGoogleUser) {
      setReviewFormOpen(true);
      return;
    }
    if (!isFirebaseConfigured) {
      setFormError('Google review sign-in needs Firebase configuration. Please try again later.');
      return;
    }

    setWaitingForGoogleAuth(true);
    setSigningIn(true);
    try {
      await signInWithGoogle();
    } catch (error) {
      setWaitingForGoogleAuth(false);
      setFormError(getGoogleSignInErrorMessage(error));
    } finally {
      setSigningIn(false);
    }
  };

  const handleSubmitReview = async (event) => {
    event.preventDefault();
    setFormError('');
    setSubmissionMessage('');

    if (!isGoogleUser || !user) {
      setFormError('Sign in with your Google account to submit a review.');
      return;
    }
    if (!productName) {
      setFormError('Select the TALLOW product you are reviewing.');
      return;
    }
    if (rating < 1 || rating > 5) {
      setFormError('Choose a rating from 1 to 5 stars.');
      return;
    }

    setSubmitting(true);
    try {
      await createCustomerReview({ user, productName, rating, feedback });
      setProductName('');
      setRating(0);
      setFeedback('');
      setSubmissionMessage(
        'Thank you. Your review is pending admin approval and will appear publicly only after it is approved.'
      );
      addToast('Review submitted for approval.');
    } catch (error) {
      setFormError(error.message || 'Your review could not be submitted.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="customer-reviews"
      className="scroll-mt-24 py-[52px] md:py-[96px] bg-white border-y border-[#E4E4DE]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-5 mb-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#174332]">
              TALLOW Community
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-[-0.025em] text-[#1C1B18] mt-1.5">
              Share Your Feedback
            </h2>
            <p className="text-sm text-[#636159] mt-2">
              Share your own experience and explore feedback from TALLOW customers.
            </p>
          </div>
          {summary.count > 0 && (
            <div
              aria-label={`Average rating ${summary.average.toFixed(1)} out of 5 from ${summary.count} approved reviews`}
              className="rounded-lg border border-[#E4E4DE] bg-[#FAF9F5] px-5 py-3 w-fit"
            >
              <p className="text-xl font-semibold text-[#1C1B18] tabular-nums">
                {summary.average.toFixed(1)} / 5
              </p>
              <p className="text-xs text-[#636159]">
                From {summary.count} approved {summary.count === 1 ? 'review' : 'reviews'}
              </p>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7">
            <h3 className="mb-4 font-display text-lg font-semibold text-[#1C1B18]">
              Customer Reviews
            </h3>
            {loadingReviews ? (
              <div className="space-y-4">
                {[1, 2].map((idx) => (
                  <div
                    key={idx}
                    className="rounded-lg border border-[#E4E4DE] bg-[#FAF9F5] p-6 space-y-3"
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-[#EFECE6] skeleton-shimmer" />
                      <div className="space-y-2 flex-1">
                        <div className="h-3.5 w-32 rounded bg-[#EFECE6] skeleton-shimmer" />
                        <div className="h-3 w-48 rounded bg-[#EFECE6] skeleton-shimmer" />
                      </div>
                    </div>
                    <div className="h-3.5 w-full rounded bg-[#EFECE6] skeleton-shimmer" />
                    <div className="h-3.5 w-4/5 rounded bg-[#EFECE6] skeleton-shimmer" />
                  </div>
                ))}
              </div>
            ) : reviewsError ? (
              <p
                role="status"
                className="rounded-lg border border-[#E4E4DE] bg-[#FAF9F5] p-5 text-sm text-[#636159]"
              >
                {reviewsError}
              </p>
            ) : reviews.length === 0 ? (
              <div className="rounded-lg border border-dashed border-[#E4E4DE] bg-[#FAF9F5] p-8 text-center">
                <MessageSquareText className="mx-auto h-6 w-6 text-[#174332]" strokeWidth={1.5} />
                <p className="mt-3 text-sm font-medium text-[#1C1B18]">
                  Be the first to review TALLOW!
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {reviews.map((review) => (
                  <article
                    key={review.id}
                    className="rounded-lg border border-[#E4E4DE] bg-[#FAF9F5] p-5 sm:p-6"
                  >
                    <div className="flex items-start gap-3">
                      {review.customerPhotoUrl ? (
                        <img
                          src={review.customerPhotoUrl}
                          alt=""
                          referrerPolicy="no-referrer"
                          className="h-10 w-10 rounded-full object-cover border border-[#E4E4DE]"
                        />
                      ) : (
                        <span className="h-10 w-10 rounded-full bg-[#EFECE6] border border-[#E4E4DE] text-[#1C1B18] flex items-center justify-center">
                          <UserRound className="h-4 w-4" strokeWidth={1.5} />
                        </span>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <h3 className="text-sm font-semibold text-[#1C1B18]">
                            {review.customerName}
                          </h3>
                          {review.verifiedPurchase === true && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-[#E4E4DE] bg-white px-2.5 py-0.5 text-[10px] font-medium text-[#174332]">
                              <BadgeCheck className="h-3.5 w-3.5" strokeWidth={1.5} />
                              Verified Purchase
                            </span>
                          )}
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                          <RatingStars value={review.rating} />
                          <span className="text-xs font-medium text-[#174332]">
                            {formatProductDisplayName(review.productName)}
                          </span>
                          {formatReviewDate(review.createdAt) && (
                            <time className="text-xs text-[#636159]">
                              {formatReviewDate(review.createdAt)}
                            </time>
                          )}
                        </div>
                      </div>
                    </div>
                    <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-[#1C1B18]/85">
                      {review.feedback}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-lg border border-[#E4E4DE] bg-[#FAF9F5] p-6 sm:p-7">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E4E4DE] bg-white text-[#174332]">
                <MessageSquareText className="h-5 w-5" strokeWidth={1.5} />
              </span>
              <p className="mt-4 text-sm leading-relaxed text-[#636159]">
                Your honest feedback helps other customers discover the TALLOW pickle they will love.
                Reviews are shared publicly after admin approval.
              </p>
              <button
                type="button"
                onClick={handleOpenReview}
                disabled={authLoading || signingIn}
                className="mt-5 inline-flex w-full items-center justify-center rounded-md bg-[#174332] px-5 py-3 text-sm font-medium text-[#FAF9F5] transition-all hover:bg-[#113326] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70 cursor-pointer"
              >
                {signingIn ? 'Opening Google Sign-In…' : 'Your Review'}
              </button>
              {user && !isGoogleUser && !authLoading && (
                <p className="mt-3 text-xs text-[#636159]">
                  Reviews require a Google sign-in, even if you use another sign-in method.
                </p>
              )}
              {formError && !reviewFormOpen && (
                <p
                  role="alert"
                  className="mt-3 rounded-md border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800"
                >
                  {formError}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {reviewFormOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#1C1B18]/55 p-3 sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setReviewFormOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="review-form-title"
            className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-lg border border-[#E4E4DE] bg-[#FAF9F5] p-5 sm:p-7 animate-fade-up"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#174332]">
                  TALLOW Community
                </p>
                <h3
                  id="review-form-title"
                  className="mt-1 font-display text-2xl font-semibold text-[#1C1B18]"
                >
                  Share Your Feedback
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close review form"
                onClick={() => setReviewFormOpen(false)}
                className="rounded-full border border-[#E4E4DE] bg-white p-2 text-[#1C1B18] transition-colors hover:bg-[#EFECE6]"
              >
                <X className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>

            {authLoading || !user || !isGoogleUser ? (
              <div role="status" className="mt-6 flex items-center gap-2 text-sm text-[#636159]">
                <LoaderCircle className="h-4 w-4 animate-spin" strokeWidth={1.5} />
                {waitingForGoogleAuth
                  ? 'Finishing Google sign-in…'
                  : 'Restoring your Google sign-in…'}
              </div>
            ) : (
              <>
                <div className="mt-5 flex items-center gap-3 rounded-md border border-[#E4E4DE] bg-white p-3">
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="h-9 w-9 rounded-full object-cover border border-[#E4E4DE]"
                    />
                  ) : (
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#EFECE6] text-[#1C1B18]">
                      <UserRound className="h-4 w-4" strokeWidth={1.5} />
                    </span>
                  )}
                  <span className="text-sm font-medium text-[#1C1B18]">
                    {user.displayName || 'Google account'}
                  </span>
                </div>

                <form onSubmit={handleSubmitReview} className="mt-5 space-y-4">
                  <div>
                    <label
                      htmlFor="review-product"
                      className="mb-1.5 block text-xs font-semibold text-[#1C1B18]"
                    >
                      Product *
                    </label>
                    <select
                      id="review-product"
                      required
                      value={productName}
                      onChange={(event) => setProductName(event.target.value)}
                      className="w-full rounded-md border border-[#E4E4DE] bg-white px-3.5 py-2.5 text-sm focus:border-[#174332] focus:outline-none"
                    >
                      <option value="">Select a product</option>
                      {REVIEW_PRODUCTS.map((product) => (
                        <option key={product} value={product}>
                          {formatProductDisplayName(product)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <fieldset>
                    <legend className="mb-1.5 text-xs font-semibold text-[#1C1B18]">
                      Your rating *
                    </legend>
                    <RatingStars value={rating} interactive onChange={setRating} />
                  </fieldset>

                  <div>
                    <label
                      htmlFor="review-feedback"
                      className="mb-1.5 block text-xs font-semibold text-[#1C1B18]"
                    >
                      Your feedback *
                    </label>
                    <textarea
                      id="review-feedback"
                      required
                      maxLength={1500}
                      rows={4}
                      value={feedback}
                      onChange={(event) => setFeedback(event.target.value)}
                      placeholder="Share your own experience with this product."
                      className="w-full resize-y rounded-md border border-[#E4E4DE] bg-white px-3.5 py-2.5 text-sm focus:border-[#174332] focus:outline-none"
                    />
                    <p className="mt-1 text-right text-[11px] text-[#636159]">
                      {feedback.length}/1500
                    </p>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting || !productName || rating < 1 || !feedback.trim()}
                    className="w-full rounded-md bg-[#174332] px-5 py-3 text-sm font-medium text-[#FAF9F5] transition-all hover:bg-[#113326] active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-[#E4E4DE] disabled:text-[#636159] cursor-pointer"
                  >
                    {submitting ? 'Submitting…' : 'Submit Review'}
                  </button>
                </form>

                {(formError || submissionMessage) && (
                  <p
                    role={formError ? 'alert' : 'status'}
                    className={`mt-4 rounded-md p-3 text-xs ${
                      formError
                        ? 'border border-rose-200 bg-rose-50 text-rose-800'
                        : 'border border-emerald-200 bg-emerald-50 text-emerald-900'
                    }`}
                  >
                    {formError || submissionMessage}
                  </p>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
