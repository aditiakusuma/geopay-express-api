import Booking from '#models/booking'
import PricingTier from '#models/pricing_tier'
import { DateTime } from 'luxon'
import { BaseModel, belongsTo, column } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'

export default class BookingPriceBreakdown extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare bookingId: number

  @column()
  declare tierId: number | null

  @column()
  declare distanceMetersInTier: number

  @column()
  declare flatFeeAmount: number

  @column()
  declare perKmFeeAmount: number

  @column()
  declare lineTotalAmount: number

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime | null

  @belongsTo(() => Booking)
  declare booking: BelongsTo<typeof Booking>

  @belongsTo(() => PricingTier, {
    foreignKey: 'tierId',
  })
  declare tier: BelongsTo<typeof PricingTier>
}