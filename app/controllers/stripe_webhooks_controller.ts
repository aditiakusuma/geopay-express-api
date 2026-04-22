import PaymentGatewayService from '#services/payment_gateway_service'
import PaymentSynchronizationService from '#services/payment_synchronization_service'
import type { HttpContext } from '@adonisjs/core/http'

export default class StripeWebhooksController {
  private paymentGatewayService = new PaymentGatewayService()
  private paymentSynchronizationService = new PaymentSynchronizationService()

  async handle({ request, response }: HttpContext) {
    try {
      const rawBody = request.raw() ?? JSON.stringify(request.all())
      const event = this.paymentGatewayService.parseWebhookEvent(
        typeof rawBody === 'string' ? rawBody : JSON.stringify(rawBody),
        request.header('stripe-signature')
      )

      const result = await this.paymentSynchronizationService.processEvent(event)
      return response.ok({ duplicated: result.duplicated, received: true })
    } catch (error) {
      return response.badRequest({
        errors: [{ message: error instanceof Error ? error.message : 'Invalid webhook payload' }],
      })
    }
  }
}