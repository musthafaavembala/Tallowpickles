import { initializeApp, getApps } from 'firebase-admin/app';
import { FieldValue, Timestamp, getFirestore } from 'firebase-admin/firestore';
import { onDocumentCreated } from 'firebase-functions/v2/firestore';
import { HttpsError, onCall } from 'firebase-functions/v2/https';
import { defineSecret, defineString } from 'firebase-functions/params';
import { logger } from 'firebase-functions';
import nodemailer from 'nodemailer';
import { buildReviewNotificationEmail } from './reviewNotification.js';
import { DEFAULT_SUPPORT_EMAIL } from './businessConfig.js';

if (getApps().length === 0) {
  initializeApp();
}

const db = getFirestore();
const reviewEmailAppPassword = defineSecret('REVIEW_EMAIL_APP_PASSWORD');
const reviewSiteUrl = defineString('REVIEW_SITE_URL');
const NOTIFICATION_LEASE_MS = 90_000;

export const placeOrder = onCall({ region: 'us-central1' }, () => {
  throw new HttpsError(
    'failed-precondition',
    'Orders must be submitted through WhatsApp. No Firebase order was created.'
  );
});

async function claimReviewNotification(deliveryRef) {
  let result = 'claimed';

  await db.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(deliveryRef);
    const delivery = snapshot.data();
    if (delivery?.status === 'sent') {
      result = 'sent';
      return;
    }

    const leaseExpiresAt = delivery?.leaseExpiresAt?.toMillis?.() || 0;
    if (delivery?.status === 'sending' && leaseExpiresAt > Date.now()) {
      result = 'busy';
      return;
    }

    transaction.set(
      deliveryRef,
      {
        status: 'sending',
        attemptCount: FieldValue.increment(1),
        leaseExpiresAt: Timestamp.fromMillis(Date.now() + NOTIFICATION_LEASE_MS),
        updatedAt: FieldValue.serverTimestamp(),
      },
      { merge: true }
    );
  });

  return result;
}

export const notifyOwnerOfNewReview = onDocumentCreated(
  {
    document: 'reviews/{reviewId}',
    region: 'us-central1',
    retry: true,
    secrets: [reviewEmailAppPassword],
  },
  async (event) => {
    const reviewSnapshot = event.data;
    if (!reviewSnapshot) {
      throw new Error('Review creation event did not include a document snapshot.');
    }

    const review = reviewSnapshot.data();
    if (review.status !== 'pending') {
      logger.warn('Skipping review notification for a non-pending review.', {
        reviewId: event.params.reviewId,
      });
      return;
    }

    const settingsSnapshot = await db.collection('settings').doc('store').get();
    const configuredEmail = settingsSnapshot.get('supportEmail');
    const ownerEmail =
      typeof configuredEmail === 'string' && configuredEmail.trim()
        ? configuredEmail
        : DEFAULT_SUPPORT_EMAIL;
    const email = buildReviewNotificationEmail({
      reviewId: event.params.reviewId,
      review,
      ownerEmail,
      siteUrl: reviewSiteUrl.value(),
    });
    const deliveryRef = db
      .collection('reviewNotificationDeliveries')
      .doc(event.params.reviewId);
    const claimResult = await claimReviewNotification(deliveryRef);

    if (claimResult === 'sent') {
      return;
    }
    if (claimResult === 'busy') {
      throw new Error('Review notification delivery is already being processed.');
    }

    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: {
        user: ownerEmail.trim(),
        pass: reviewEmailAppPassword.value(),
      },
      connectionTimeout: 15_000,
      greetingTimeout: 15_000,
      socketTimeout: 30_000,
    });

    try {
      await transporter.sendMail(email);
    } catch (error) {
      await deliveryRef.set(
        {
          status: 'failed',
          leaseExpiresAt: FieldValue.delete(),
          updatedAt: FieldValue.serverTimestamp(),
        },
        { merge: true }
      );
      logger.error('Failed to send owner notification for a new customer review.', {
        reviewId: event.params.reviewId,
        code: error.code || 'EMAIL_SEND_FAILED',
      });
      throw error;
    } finally {
      transporter.close();
    }

    await deliveryRef.set(
      {
        status: 'sent',
        sentAt: FieldValue.serverTimestamp(),
        leaseExpiresAt: FieldValue.delete(),
        updatedAt: FieldValue.serverTimestamp(),
      },
      { merge: true }
    );
    logger.info('Sent owner notification for a new customer review.', {
      reviewId: event.params.reviewId,
    });
  }
);
