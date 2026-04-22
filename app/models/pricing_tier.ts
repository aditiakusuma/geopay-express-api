import BookingPriceBreakdown from '#models/booking_price_breakdown'
import PricingProfile from '#models/pricing_profile'
import { DateTime } from 'luxon'
import { BaseModel, belongsTo, column, hasMany } from '@adonisjs/lucid/orm'
import type { BelongsTo, HasMany } from '@adonisjs/lucid/types/relations'

export default class PricingTier extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare pricingProfileId: number

  @column()
  declare sequence: number

  @column()
  declare startDistanceMeters: number

  @column()
  declare endDistanceMeters: number | null

  @column()
  declare flatFeeAmount: number

  @column()
  declare perKmFeeAmount: number

  @column()
  declare minimumChargeAmount: number | null

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime | null

  @belongsTo(() => PricingProfile)
  declare pricingProfile: BelongsTo<typeof PricingProfile>

  @hasMany(() => BookingPriceBreakdown, {
    foreignKey: 'tierId',
  })
  declare priceBreakdowns: HasMany<typeof BookingPriceBreakdown>
}
