import PaymentTransaction from '#models/payment_transaction'
import PaymentGatewayService from '#services/payment_gateway_service'
import PaymentSynchronizationService from '#services/payment_synchronization_service'
import { paymentSimulationValidator } from '#validators/payment'
import type { HttpContext } from '@adonisjs/core/http'

export default class TestPaymentsController {
  private paymentGatewayService = new PaymentGatewayService()
  private paymentSynchronizationService = new PaymentSynchronizationService()

  async simulateSuccess({ request, response }: HttpContext) {
    return this.simulate('payment_intent.succeeded', request, response)
  }

  async simulateFailed({ request, response }: HttpContext) {
    return this.simulate('payment_intent.payment_failed', request, response)
  }

  private async simulate(
    eventType: 'payment_intent.succeeded' | 'payment_intent.payment_failed',
    request: HttpContext['request'],
    response: HttpContext['response']
  ) {
    const { paymentIntentId } = await request.validateUsing(paymentSimulationValidator)

    const paymentTransaction = await PaymentTransaction.query()
      .where('provider_payment_intent_id', paymentIntentId)
      .first()

    if (!paymentTransaction) {
      return response.notFound({
        errors: [{ message: 'Payment intent not found' }],
      })
    }

    const event = this.paymentGatewayService.buildSimulationEvent(
      paymentIntentId,
      eventType,
      {
        bookingId: String(paymentTransaction.bookingId),
      },
      paymentTransaction.amount,
      paymentTransaction.currency
    )

    const result = await this.paymentSynchronizationService.processEvent(event)
    return response.ok({ duplicated: result.duplicated, simulated: true })
  }
}