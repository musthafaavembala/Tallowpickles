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
      className="scroll-mt-24 py-14 sm:py-20 bg-white border-y border-[#E7DEC9]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-5 mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#A67C24]">
              TALLOW Community
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#174332] mt-1">
              Share Your Feedback
            </h2>
            <p className="text-sm text-[#46534A] mt-2">
              Share your own experience and explore feedback from TALLOW customers.
            </p>
          </div>
          {summary.count > 0 && (
            <div
              aria-label={`Average rating ${summary.average.toFixed(1)} out of 5 from ${summary.count} approved reviews`}
              className="rounded-2xl border border-[#E7DEC9] bg-[#FAF6F0] px-5 py-3"
            >
              <p className="text-xl font-bold text-[#174332]">
                {summary.average.toFixed(1)} / 5
              </p>
              <p className="text-xs text-[#46534A]">
                From {summary.count} approved {summary.count === 1 ? 'review' : 'reviews'}
              </p>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7">
            <h3 className="mb-4 font-display text-xl font-bold text-[#174332]">
              Customer Reviews
            </h3>
            {loadingReviews ? (
              <div className="flex items-center gap-2 py-8 text-sm text-[#46534A]">
                <LoaderCircle className="h-4 w-4 animate-spin" />
                Loading approved reviews…
              </div>
            ) : reviewsError ? (
              <p role="status" className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                {reviewsError}
              </p>
            ) : reviews.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#CFC5B5] bg-[#FAF6F0] p-8 text-center">
                <MessageSquareText className="mx-auto h-7 w-7 text-[#A67C24]" />
                <p className="mt-3 font-semibold text-[#174332]">
                  Be the first to review TALLOW!
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {reviews.map((review) => (
                  <article
                    key={review.id}
                    className="rounded-2xl border border-[#E7DEC9] bg-[#FAF6F0] p-5 sm:p-6"
                  >
                    <div className="flex items-start gap-3">
                      {review.customerPhotoUrl ? (
                        <img
                          src={review.customerPhotoUrl}
                          alt=""
                          referrerPolicy="no-referrer"
                          className="h-11 w-11 rounded-full object-cover border border-[#E0D4BE]"
                        />
                      ) : (
                        <span className="h-11 w-11 rounded-full bg-[#E8DECE] text-[#174332] flex items-center justify-center">
                          <UserRound className="h-5 w-5" />
                        </span>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <h3 className="font-semibold text-[#17251D]">
                            {review.customerName}
                          </h3>
                          {review.verifiedPurchase === true && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                              <BadgeCheck className="h-3.5 w-3.5" />
                              Verified Purchase
                            </span>
                          )}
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
                  </article>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-5">
            <div className="relative overflow-hidden rounded-2xl border border-[#C89B3C]/40 bg-[#174332] p-6 text-[#FAF6F0] shadow-sm sm:p-7">
              <div
                aria-hidden="true"
                className="absolute -right-10 -top-12 h-36 w-36 rounded-full border border-[#DFBA66]/20"
              />
              <div className="relative">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#C89B3C]/20 text-[#DFBA66]">
                  <MessageSquareText className="h-5 w-5" />
                </span>
                <p className="mt-4 text-sm leading-relaxed text-[#FAF6F0]/80">
                  Your honest feedback helps other customers discover the TALLOW pickle they will love.
                  Reviews are shared publicly after admin approval.
                </p>
                <button
                  type="button"
                  onClick={handleOpenReview}
                  disabled={authLoading || signingIn}
                  className="mt-5 inline-flex w-full items-center justify-center rounded-xl bg-[#C89B3C] px-5 py-3 text-sm font-bold text-[#17251D] shadow-sm transition-all hover:bg-[#DFBA66] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {signingIn ? 'Opening Google Sign-In…' : 'Your Review'}
                </button>
                {user && !isGoogleUser && !authLoading && (
                  <p className="mt-3 text-xs text-[#FAF6F0]/75">
                    Reviews require a Google sign-in, even if you use another sign-in method.
                  </p>
                )}
                {formError && !reviewFormOpen && (
                  <p
                    role="alert"
                    className="mt-3 rounded-xl border border-rose-200/30 bg-rose-950/30 p-3 text-xs text-rose-100"
                  >
                    {formError}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {reviewFormOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#17251D]/70 p-3 backdrop-blur-sm sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setReviewFormOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="review-form-title"
            className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#E7DEC9] bg-[#FAF6F0] p-5 shadow-2xl sm:p-7"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#A67C24]">
                  TALLOW Community
                </p>
                <h3
                  id="review-form-title"
                  className="mt-1 font-display text-2xl font-bold text-[#174332]"
                >
                  Share Your Feedback
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close review form"
                onClick={() => setReviewFormOpen(false)}
                className="rounded-full p-2 text-[#46534A] transition-colors hover:bg-[#EDE4D6] hover:text-[#174332] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C89B3C]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {authLoading || !user || !isGoogleUser ? (
              <div role="status" className="mt-6 flex items-center gap-2 text-sm text-[#46534A]">
                <LoaderCircle className="h-4 w-4 animate-spin" />
                {waitingForGoogleAuth
                  ? 'Finishing Google sign-in…'
                  : 'Restoring your Google sign-in…'}
              </div>
            ) : (
              <>
                <div className="mt-5 flex items-center gap-3 rounded-xl border border-[#E7DEC9] bg-white p-3">
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="h-10 w-10 rounded-full object-cover"
                    />
                  ) : (
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#E8DECE] text-[#174332]">
                      <UserRound className="h-5 w-5" />
                    </span>
                  )}
                  <span className="text-sm font-semibold text-[#17251D]">
                    {user.displayName || 'Google account'}
                  </span>
                </div>

                <form onSubmit={handleSubmitReview} className="mt-5 space-y-4">
                  <div>
                    <label
                      htmlFor="review-product"
                      className="mb-1.5 block text-xs font-semibold text-[#174332]"
                    >
                      Product *
                    </label>
                    <select
                      id="review-product"
                      required
                      value={productName}
                      onChange={(event) => setProductName(event.target.value)}
                      className="w-full rounded-xl border border-[#E0D4BE] bg-white px-3.5 py-2.5 text-sm focus:border-[#C89B3C] focus:outline-none"
                    >
                      <option value="">Select a product</option>
                      {REVIEW_PRODUCTS.map((product) => (
                        <option key={product} value={product}>
                          {product}
                        </option>
                      ))}
                    </select>
                  </div>

                  <fieldset>
                    <legend className="mb-1.5 text-xs font-semibold text-[#174332]">
                      Your rating *
                    </legend>
                    <RatingStars value={rating} interactive onChange={setRating} />
                  </fieldset>

                  <div>
                    <label
                      htmlFor="review-feedback"
                      className="mb-1.5 block text-xs font-semibold text-[#174332]"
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
                      className="w-full resize-y rounded-xl border border-[#E0D4BE] bg-white px-3.5 py-2.5 text-sm focus:border-[#C89B3C] focus:outline-none"
                    />
                    <p className="mt-1 text-right text-[11px] text-[#697168]">
                      {feedback.length}/1500
                    </p>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting || !productName || rating < 1 || !feedback.trim()}
                    className="w-full rounded-xl bg-[#174332] px-5 py-3 text-sm font-bold text-[#FAF6F0] transition-colors hover:bg-[#285A3F] disabled:cursor-not-allowed disabled:bg-[#B8B8AD]"
                  >
                    {submitting ? 'Submitting…' : 'Submit Review'}
                  </button>
                </form>

                {(formError || submissionMessage) && (
                  <p
                    role={formError ? 'alert' : 'status'}
                    className={`mt-4 rounded-xl p-3 text-xs ${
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
