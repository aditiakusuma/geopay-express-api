import Booking from '#models/booking'
import BookingPriceBreakdown from '#models/booking_price_breakdown'
import PaymentTransaction from '#models/payment_transaction'
import BranchAssignmentService from '#services/branch_assignment_service'
import {
  defaultBookingStatus,
  defaultPaymentStatus,
  mapPaymentStatusToBookingStatus,
} from '#services/booking_status_service'
import PaymentGatewayService from '#services/payment_gateway_service'
import PlaceResolutionService from '#services/place_resolution_service'
import PricingService from '#services/pricing_service'
import db from '@adonisjs/lucid/services/db'

export default class BookingService {
  constructor(
    private placeResolutionService = new PlaceResolutionService(),
    private branchAssignmentService = new BranchAssignmentService(),
    private pricingService = new PricingService(),
    private paymentGatewayService = new PaymentGatewayService()
  ) {}

  async createBooking(userId: number, input: { googlePlaceId: string; idempotencyKey: string }) {
    const existingBooking = await Booking.query()
      .where('idempotency_key', input.idempotencyKey)
      .preload('branch')
      .preload('priceBreakdowns')
      .preload('paymentTransactions')
      .first()

    if (existingBooking) {
      return {
        booking: existingBooking,
        created: false,
        paymentIntent: existingBooking.paymentTransactions[0]
          ? {
              clientSecret: null,
              currency: existingBooking.currency.toLowerCase(),
              id: existingBooking.paymentTransactions[0].providerPaymentIntentId,
              metadata: { bookingId: String(existingBooking.id) },
              status: existingBooking.paymentTransactions[0].status,
            }
          : null,
      }
    }

    const destination = await this.placeResolutionService.resolve(input.googlePlaceId)
    const assignment = await this.branchAssignmentService.assign(
      destination.latitude,
      destination.longitude
    )
    const pricing = await this.pricingService.calculate(
      assignment.branch.pricingProfileId,
      assignment.distanceMeters
    )

    const bookingCode = `BKG-${Date.now()}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`
    const paymentTransactionIdempotencyKey = `${input.idempotencyKey}:payment`

    const booking = await db.transaction(async (trx) => {
      const createdBooking = await Booking.create(
        {
          bookingCode,
          branchId: assignment.branch.id,
          currency: pricing.currency,
          destinationAddress: destination.address,
          destinationLatitude: destination.latitude,
          destinationLongitude: destination.longitude,
          distanceMeters: assignment.distanceMeters,
          googlePlaceId: destination.placeId,
          idempotencyKey: input.idempotencyKey,
          paymentStatus: defaultPaymentStatus,
          pricingProfileId: assignment.branch.pricingProfileId,
          status: defaultBookingStatus,
          stripePaymentIntentId: null,
          subtotalAmount: pricing.subtotalAmount,
          totalAmount: pricing.totalAmount,
          userId,
        },
        { client: trx }
      )

      await BookingPriceBreakdown.createMany(
        pricing.breakdown.map((line) => ({
          bookingId: createdBooking.id,
          distanceMetersInTier: line.distanceMetersInTier,
          flatFeeAmount: line.flatFeeAmount,
          lineTotalAmount: line.lineTotalAmount,
          perKmFeeAmount: line.perKmFeeAmount,
          tierId: line.tierId,
        })),
        { client: trx }
      )

      await PaymentTransaction.create(
        {
          amount: pricing.totalAmount,
          bookingId: createdBooking.id,
          currency: pricing.currency,
          failureReason: null,
          idempotencyKey: paymentTransactionIdempotencyKey,
          lastProviderEventId: null,
          provider: 'stripe',
          providerChargeId: null,
          providerPaymentIntentId: null,
          status: defaultPaymentStatus,
        },
        { client: trx }
      )

      return createdBooking
    })

    try {
      const paymentIntent = await this.paymentGatewayService.createPaymentIntent({
        amount: pricing.totalAmount,
        currency: pricing.currency,
        idempotencyKey: paymentTransactionIdempotencyKey,
        metadata: {
          bookingCode,
          bookingId: String(booking.id),
          userId: String(userId),
        },
      })

      await db.transaction(async (trx) => {
        const persistedBooking = await Booking.findOrFail(booking.id, { client: trx })
        const paymentTransaction = await PaymentTransaction.query({ client: trx })
          .where('booking_id', booking.id)
          .orderBy('id', 'asc')
          .firstOrFail()

        paymentTransaction.merge({
          providerPaymentIntentId: paymentIntent.id,
          status: paymentIntent.status,
        })
        paymentTransaction.useTransaction(trx)
        await paymentTransaction.save()

        persistedBooking.merge({
          paymentStatus: paymentIntent.status,
          status: mapPaymentStatusToBookingStatus(paymentIntent.status),
          stripePaymentIntentId: paymentIntent.id,
        })
        persistedBooking.useTransaction(trx)
        await persistedBooking.save()
      })

      const hydratedBooking = await Booking.query()
        .where('id', booking.id)
        .preload('branch')
        .preload('priceBreakdowns', (query) => query.orderBy('id', 'asc'))
        .preload('paymentTransactions')
        .firstOrFail()

      return {
        booking: hydratedBooking,
        created: true,
        paymentIntent,
      }
    } catch (error) {
      await db.transaction(async (trx) => {
        const failedBooking = await Booking.findOrFail(booking.id, { client: trx })
        const paymentTransaction = await PaymentTransaction.query({ client: trx })
          .where('booking_id', booking.id)
          .orderBy('id', 'asc')
          .firstOrFail()

        paymentTransaction.merge({
          failureReason:
            error instanceof Error ? error.message : 'Failed to create provider payment intent',
          status: 'failed',
        })
        paymentTransaction.useTransaction(trx)
        await paymentTransaction.save()

        failedBooking.merge({
          paymentStatus: 'failed',
          status: 'payment_failed',
        })
        failedBooking.useTransaction(trx)
        await failedBooking.save()
      })

      throw error
    }
  }
}