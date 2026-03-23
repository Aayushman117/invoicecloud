import client from './client';

export function createCheckoutSession(receiptId) {
  return client.post(`/api/payments/checkout/${receiptId}`);
}
