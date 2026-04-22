import type { BookingStatus, PaymentStatus } from '#types/booking'

export const defaultBookingStatus: BookingStatus = 'pending_payment'
export const defaultPaymentStatus: PaymentStatus = 'pending_provider'

export function mapPaymentStatusToBookingStatus(paymentStatus: PaymentStatus): BookingStatus {
  switch (paymentStatus) {
    case 'succeeded':
      return 'paid'
    case 'failed':
      return 'payment_failed'
    case 'cancelled':
      return 'cancelled'
    default:
      return 'pending_payment'
  }
}

export function normalizeProviderStatus(status: string): PaymentStatus {
  switch (status) {
    case 'requires_payment_method':
      return 'requires_payment_method'
    case 'processing':
      return 'processing'
    case 'succeeded':
      return 'succeeded'
    case 'canceled':
    case 'cancelled':
      return 'cancelled'
    case 'payment_failed':
    case 'failed':
      return 'failed'
    case 'pending_provider':
      return 'pending_provider'
    default:
      return 'processing'
  }
}