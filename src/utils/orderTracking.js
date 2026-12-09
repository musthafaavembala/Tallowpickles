import { ORDER_STATUSES } from './formatters';

export const COURIER_COMPANIES = ['DTDC', 'India Post', 'Professional', 'Other'];

const STATUSES_REQUIRING_TRACKING = ['Shipped', 'Out for Delivery', 'Delivered'];

export function validateOrderTrackingDetails(details) {
  if (!ORDER_STATUSES.includes(details.orderStatus)) {
    return 'Choose a valid order status.';
  }
  if (
    details.courierCompany &&
    !COURIER_COMPANIES.includes(details.courierCompany)
  ) {
    return 'Choose a valid courier company.';
  }
  if (
    STATUSES_REQUIRING_TRACKING.includes(details.orderStatus) &&
    (!details.courierCompany ||
      !details.trackingNumber?.trim() ||
      !details.shipmentDate)
  ) {
    return 'Courier company, tracking number, and shipment date are required for shipped orders.';
  }
  return null;
}
