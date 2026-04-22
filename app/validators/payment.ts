import vine from '@vinejs/vine'

export const paymentSimulationValidator = vine.create({
  paymentIntentId: vine.string().trim().minLength(3).maxLength(255),
})