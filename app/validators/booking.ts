import vine from '@vinejs/vine'

export const bookingValidator = vine.create({
  googlePlaceId: vine.string().trim().minLength(3).maxLength(255),
  idempotencyKey: vine.string().trim().minLength(8).maxLength(255),
})