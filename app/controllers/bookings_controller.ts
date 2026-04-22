import BookingService from '#services/booking_service'
import { bookingValidator } from '#validators/booking'
import type { HttpContext } from '@adonisjs/core/http'

export default class BookingsController {
  private bookingService = new BookingService()

  async store({ auth, request, response, serialize }: HttpContext) {
    const payload = await request.validateUsing(bookingValidator)

    try {
      const result = await this.bookingService.createBooking(auth.user!.id, payload)
      response.status(result.created ? 201 : 200)
      return serialize({
        booking: result.booking,
        paymentIntent: result.paymentIntent,
      })
    } catch (error) {
      return response.badRequest({
        errors: [{ message: error instanceof Error ? error.message : 'Unable to create booking' }],
      })
    }
  }
}