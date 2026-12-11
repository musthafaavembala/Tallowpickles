import { HttpsError, onCall } from 'firebase-functions/v2/https';
export const placeOrder = onCall({ region: 'us-central1' }, () => {
  throw new HttpsError(
    'failed-precondition',
    'Orders must be submitted through WhatsApp. No Firebase order was created.'
  );
});
