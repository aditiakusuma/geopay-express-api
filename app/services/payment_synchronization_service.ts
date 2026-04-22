import Booking from '#models/booking'
import PaymentTransaction from '#models/payment_transaction'
import PaymentWebhookEvent from '#models/payment_webhook_event'
import { mapPaymentStatusToBookingStatus } from '#services/booking_status_service'
import type { ProviderWebhookEvent } from '#types/booking'
import db from '@adonisjs/lucid/services/db'
import { DateTime } from 'luxon'

export default class PaymentSynchronizationService {
  async processEvent(event: ProviderWebhookEvent) {
    const existingEvent = await PaymentWebhookEvent.findBy('eventId', event.id)
    if (existingEvent?.processedAt) {
      return { duplicated: true }
    }

    await db.transaction(async (trx) => {
      const webhookEvent =
        existingEvent ??
        (await PaymentWebhookEvent.create(
          {
            eventId: event.id,
            eventType: event.type,
            payloadJson: JSON.stringify(event),
            processingStatus: 'processing',
            provider: event.provider,
          },
          { client: trx }
        ))

      const bookingId = Number(event.data.metadata.bookingId)
      const paymentTransaction = await PaymentTransaction.query({ client: trx })
        .where((query) => {
          query.where('provider_payment_intent_id', event.data.id)
          if (!Number.isNaN(bookingId)) {
            query.orWhere('booking_id', bookingId)
          }
        })
        .first()

      if (!paymentTransaction) {
        throw new Error('Payment transaction not found for incoming provider event')
      }

      const booking = await Booking.find(paymentTransaction.bookingId, { client: trx })
      if (!booking) {
        throw new Error('Booking not found for incoming provider event')
      }

      paymentTransaction.merge({
        amount: event.data.amount,
        currency: event.data.currency,
        failureReason: event.data.failureReason,
        lastProviderEventId: event.id,
        providerChargeId: event.data.chargeId,
        providerPaymentIntentId: event.data.id,
        status: event.data.status,
      })
      paymentTransaction.useTransaction(trx)
      await paymentTransaction.save()

      booking.merge({
        paymentStatus: event.data.status,
        status: mapPaymentStatusToBookingStatus(event.data.status),
        stripePaymentIntentId: event.data.id,
      })
      booking.useTransaction(trx)
      await booking.save()

      webhookEvent.merge({
        payloadJson: JSON.stringify(event),
        processedAt: DateTime.utc(),
        processingStatus: 'processed',
      })
      webhookEvent.useTransaction(trx)
      await webhookEvent.save()
    })

    return { duplicated: false }
  }
}