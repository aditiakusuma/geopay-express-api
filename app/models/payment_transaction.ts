import Booking from '#models/booking'
import { DateTime } from 'luxon'
import { BaseModel, belongsTo, column } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'

export default class PaymentTransaction extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare bookingId: number

  @column()
  declare provider: string

  @column()
  declare providerPaymentIntentId: string | null

  @column()
  declare providerChargeId: string | null

  @column()
  declare status: string

  @column()
  declare amount: number

  @column()
  declare currency: string

  @column()
  declare idempotencyKey: string

  @column()
  declare lastProviderEventId: string | null

  @column()
  declare failureReason: string | null

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime | null

  @belongsTo(() => Booking)
  declare booking: BelongsTo<typeof Booking>
}