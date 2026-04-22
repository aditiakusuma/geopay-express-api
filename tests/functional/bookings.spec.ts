import Booking from '#models/booking'
import PaymentTransaction from '#models/payment_transaction'
import PaymentWebhookEvent from '#models/payment_webhook_event'
import User from '#models/user'
import testUtils from '@adonisjs/core/services/test_utils'
import { test } from '@japa/runner'

interface BookingResponseBody {
  data: {
    booking: {
      id: number
      priceBreakdowns: Array<{ lineTotalAmount: number }>
    }
    paymentIntent: {
      id: string
    }
  }
}

test.group('Bookings', (group) => {
  group.each.setup(async () => {
    const cleanup = await testUtils.db().truncate()
    await testUtils.db().seed()
    return cleanup
  })

  test('creates a booking with tier breakdown and payment intent', async ({ client, assert }) => {
    const user = await User.findByOrFail('email', 'demo@geopay.test')

    const response = await client
      .post('/api/v1/bookings')
      .loginAs(user)
      .json({
        googlePlaceId: 'mock:central-jakarta',
        idempotencyKey: 'test-booking-create-001',
      })

    response.assertStatus(201)
    response.assertBodyContains({
      data: {
        booking: {
          currency: 'IDR',
          distanceMeters: 0,
          googlePlaceId: 'mock:central-jakarta',
          paymentStatus: 'requires_payment_method',
          status: 'pending_payment',
          subtotalAmount: 12000,
          totalAmount: 12000,
        },
      },
    })

    const payload = (response.body() as BookingResponseBody).data
    assert.exists(payload.paymentIntent.id)
    assert.equal(payload.booking.priceBreakdowns.length, 1)
    assert.equal(payload.booking.priceBreakdowns[0].lineTotalAmount, 12000)

    const booking = await Booking.findByOrFail('idempotency_key', 'test-booking-create-001')
  assert.exists(booking.branchId)
  assert.equal(payload.booking.priceBreakdowns[0].lineTotalAmount, 12000)

    const paymentTransaction = await PaymentTransaction.findByOrFail('booking_id', booking.id)
    assert.equal(paymentTransaction.status, 'requires_payment_method')
    assert.equal(paymentTransaction.amount, 12000)
  })

  test('returns the same booking for a repeated idempotency key', async ({ client, assert }) => {
    const user = await User.findByOrFail('email', 'demo@geopay.test')

    const firstResponse = await client
      .post('/api/v1/bookings')
      .loginAs(user)
      .json({
        googlePlaceId: 'mock:south-jakarta',
        idempotencyKey: 'test-booking-idempotent-001',
      })

    const secondResponse = await client
      .post('/api/v1/bookings')
      .loginAs(user)
      .json({
        googlePlaceId: 'mock:south-jakarta',
        idempotencyKey: 'test-booking-idempotent-001',
      })

    firstResponse.assertStatus(201)
    secondResponse.assertStatus(200)

    const firstPayload = firstResponse.body() as BookingResponseBody
    const secondPayload = secondResponse.body() as BookingResponseBody

    assert.equal(firstPayload.data.booking.id, secondPayload.data.booking.id)

    const bookings = await Booking.query().where('idempotency_key', 'test-booking-idempotent-001')
    assert.lengthOf(bookings, 1)
  })

  test('marks booking and payment transaction as succeeded after payment simulation', async ({
    client,
    assert,
  }) => {
    const user = await User.findByOrFail('email', 'demo@geopay.test')

    const bookingResponse = await client
      .post('/api/v1/bookings')
      .loginAs(user)
      .json({
        googlePlaceId: 'mock:tangerang',
        idempotencyKey: 'test-booking-payment-success-001',
      })

    bookingResponse.assertStatus(201)

    const bookingPayload = bookingResponse.body() as BookingResponseBody
    const paymentIntentId = bookingPayload.data.paymentIntent.id
    const bookingId = bookingPayload.data.booking.id

    const simulationResponse = await client
      .post('/api/v1/test/simulate-payment-success')
      .loginAs(user)
      .json({ paymentIntentId })

    simulationResponse.assertStatus(200)
    simulationResponse.assertBodyContains({ duplicated: false, simulated: true })

    const booking = await Booking.findOrFail(bookingId)
    assert.equal(booking.status, 'paid')
    assert.equal(booking.paymentStatus, 'succeeded')

    const paymentTransaction = await PaymentTransaction.findByOrFail('booking_id', booking.id)
    assert.equal(paymentTransaction.status, 'succeeded')
    assert.isNotNull(paymentTransaction.lastProviderEventId)

    const webhookEvent = await PaymentWebhookEvent.findByOrFail(
      'event_id',
      paymentTransaction.lastProviderEventId
    )
    assert.equal(webhookEvent.processingStatus, 'processed')
    assert.isNotNull(webhookEvent.processedAt)
  })
})