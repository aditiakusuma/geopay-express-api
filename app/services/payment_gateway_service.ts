import { normalizeProviderStatus } from '#services/booking_status_service'
import type { ProviderPaymentIntent, ProviderWebhookEvent } from '#types/booking'
import env from '#start/env'
import Stripe from 'stripe'

const ZERO_DECIMAL_CURRENCIES = new Set([
  'BIF',
  'CLP',
  'DJF',
  'GNF',
  'JPY',
  'KMF',
  'KRW',
  'MGA',
  'PYG',
  'RWF',
  'UGX',
  'VND',
  'VUV',
  'XAF',
  'XOF',
  'XPF',
])

function createMockPaymentIntentId() {
  return `pi_mock_${crypto.randomUUID().replaceAll('-', '')}`
}

export default class PaymentGatewayService {
  private stripeClient: Stripe | null = env.get('STRIPE_SECRET_KEY')
    ? new Stripe(env.get('STRIPE_SECRET_KEY')!)
    : null

  get providerMode() {
    const configuredMode = env.get('PAYMENT_PROVIDER_MODE')

    if (configuredMode === 'mock') {
      return 'mock' as const
    }

    if (configuredMode === 'stripe') {
      return 'stripe' as const
    }

    return this.stripeClient ? ('stripe' as const) : ('mock' as const)
  }

  async createPaymentIntent(input: {
    amount: number
    currency: string
    idempotencyKey: string
    metadata: Record<string, string>
  }): Promise<ProviderPaymentIntent> {
    if (this.providerMode === 'mock') {
      const id = createMockPaymentIntentId()
      return {
        amount: input.amount,
        clientSecret: `${id}_secret_mock`,
        currency: input.currency.toLowerCase(),
        id,
        metadata: input.metadata,
        status: 'requires_payment_method',
      }
    }

    const stripeCurrency = input.currency.toLowerCase()
    const providerAmount = this.toProviderAmount(input.amount, input.currency)

    const paymentIntent = await this.stripeClient!.paymentIntents.create(
      {
        amount: providerAmount,
        currency: stripeCurrency,
        metadata: input.metadata,
      },
      {
        idempotencyKey: input.idempotencyKey,
      }
    )

    return {
      amount: this.toInternalAmount(paymentIntent.amount, paymentIntent.currency),
      clientSecret: paymentIntent.client_secret,
      currency: paymentIntent.currency,
      id: paymentIntent.id,
      metadata: Object.fromEntries(
        Object.entries(paymentIntent.metadata).map(([key, value]) => [key, String(value)])
      ),
      status: normalizeProviderStatus(paymentIntent.status),
    }
  }

  parseWebhookEvent(rawBody: string, signature: string | undefined): ProviderWebhookEvent {
    if (this.providerMode === 'stripe' && signature && env.get('STRIPE_WEBHOOK_SECRET')) {
      const event = this.stripeClient!.webhooks.constructEvent(
        rawBody,
        signature,
        env.get('STRIPE_WEBHOOK_SECRET')!
      )

      return this.normalizeStripeEvent(event as Stripe.Event)
    }

    return this.normalizePlainEvent(JSON.parse(rawBody) as ProviderWebhookEvent)
  }

  buildSimulationEvent(
    paymentIntentId: string,
    eventType: 'payment_intent.succeeded' | 'payment_intent.payment_failed',
    metadata: Record<string, string>,
    amount: number,
    currency: string
  ): ProviderWebhookEvent {
    return {
      id: `evt_mock_${crypto.randomUUID().replaceAll('-', '')}`,
      provider: 'stripe',
      type: eventType,
      data: {
        amount,
        chargeId:
          eventType === 'payment_intent.succeeded'
            ? `ch_mock_${crypto.randomUUID().replaceAll('-', '')}`
            : null,
        currency,
        failureReason:
          eventType === 'payment_intent.payment_failed' ? 'Simulated payment failure' : null,
        id: paymentIntentId,
        metadata,
        status: eventType === 'payment_intent.succeeded' ? 'succeeded' : 'failed',
      },
    }
  }

  private normalizeStripeEvent(event: Stripe.Event): ProviderWebhookEvent {
    const paymentIntent = event.data.object as Stripe.PaymentIntent

    return {
      id: event.id,
      provider: 'stripe',
      type: event.type,
      data: {
        amount: this.toInternalAmount(paymentIntent.amount, paymentIntent.currency),
        chargeId:
          typeof paymentIntent.latest_charge === 'string' ? paymentIntent.latest_charge : null,
        currency: paymentIntent.currency.toUpperCase(),
        failureReason: paymentIntent.last_payment_error?.message ?? null,
        id: paymentIntent.id,
        metadata: Object.fromEntries(
          Object.entries(paymentIntent.metadata).map(([key, value]) => [key, String(value)])
        ),
        status:
          event.type === 'payment_intent.payment_failed'
            ? 'failed'
            : normalizeProviderStatus(paymentIntent.status),
      },
    }
  }

  private toProviderAmount(internalAmount: number, currency: string): number {
    const exponent = this.currencyMinorUnitExponent(currency)
    return Math.round(internalAmount * 10 ** exponent)
  }

  private toInternalAmount(providerAmount: number, currency: string): number {
    const exponent = this.currencyMinorUnitExponent(currency)
    return providerAmount / 10 ** exponent
  }

  private currencyMinorUnitExponent(currency: string): number {
    return ZERO_DECIMAL_CURRENCIES.has(currency.toUpperCase()) ? 0 : 2
  }

  private normalizePlainEvent(event: ProviderWebhookEvent): ProviderWebhookEvent {
    return {
      ...event,
      provider: 'stripe',
      data: {
        ...event.data,
        currency: event.data.currency.toUpperCase(),
        status: normalizeProviderStatus(event.data.status),
      },
    }
  }
}
