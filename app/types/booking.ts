export type BookingStatus = 'pending_payment' | 'paid' | 'payment_failed' | 'cancelled'

export type PaymentStatus =
  | 'pending_provider'
  | 'requires_payment_method'
  | 'processing'
  | 'succeeded'
  | 'failed'
  | 'cancelled'

export interface ResolvedPlace {
  address: string
  latitude: number
  longitude: number
  placeId: string
}

export interface PricingBreakdownLine {
  distanceMetersInTier: number
  flatFeeAmount: number
  lineTotalAmount: number
  perKmFeeAmount: number
  tierId: number
}

export interface CalculatedPricing {
  breakdown: PricingBreakdownLine[]
  currency: string
  subtotalAmount: number
  totalAmount: number
}

export interface ProviderPaymentIntent {
  amount: number
  clientSecret: string | null
  currency: string
  id: string
  metadata: Record<string, string>
  status: PaymentStatus
}

export interface ProviderWebhookEvent {
  data: {
    amount: number
    chargeId: string | null
    currency: string
    failureReason: string | null
    id: string
    metadata: Record<string, string>
    status: PaymentStatus
  }
  id: string
  provider: 'stripe'
  type: string
}