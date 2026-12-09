import { auth } from '../lib/firebase';

const orderShippedNotificationUrl = import.meta.env
  .VITE_ORDER_SHIPPED_NOTIFICATION_URL?.trim();

export async function sendOrderShippedNotification(orderId, trackingDetails) {
  if (!orderShippedNotificationUrl) return false;
  const endpoint = new URL(orderShippedNotificationUrl);
  if (endpoint.protocol !== 'https:' && endpoint.hostname !== 'localhost') {
    throw new Error('Shipment notification endpoint must use HTTPS.');
  }
  if (!auth?.currentUser) {
    throw new Error('Sign in with Firebase before sending a shipment notification.');
  }

  const token = await auth.currentUser.getIdToken();
  const response = await fetch(orderShippedNotificationUrl, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      'Idempotency-Key': `${orderId}:${trackingDetails.trackingNumber.trim()}`,
    },
    body: JSON.stringify({
      event: 'order_shipped',
      orderId,
      courierCompany: trackingDetails.courierCompany,
      trackingNumber: trackingDetails.trackingNumber.trim(),
      shipmentDate: trackingDetails.shipmentDate,
    }),
  });

  if (!response.ok) {
    throw new Error(`Notification service returned HTTP ${response.status}.`);
  }
  return true;
}
