import Branch from '#models/branch'
import BookingPriceBreakdown from '#models/booking_price_breakdown'
import PaymentTransaction from '#models/payment_transaction'
import PricingProfile from '#models/pricing_profile'
import User from '#models/user'
import { DateTime } from 'luxon'
import { BaseModel, belongsTo, column, hasMany } from '@adonisjs/lucid/orm'
import type { BelongsTo, HasMany } from '@adonisjs/lucid/types/relations'

export default class Booking extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare bookingCode: string

  @column()
  declare userId: number

  @column()
  declare branchId: number

  @column()
  declare pricingProfileId: number

  @column()
  declare googlePlaceId: string

  @column()
  declare destinationAddress: string

  @column()
  declare destinationLatitude: number

  @column()
  declare destinationLongitude: number

  @column()
  declare distanceMeters: number

  @column()
  declare subtotalAmount: number

  @column()
  declare totalAmount: number

  @column()
  declare currency: string

  @column()
  declare status: string

  @column()
  declare paymentStatus: string

  @column()
  declare stripePaymentIntentId: string | null

  @column()
  declare idempotencyKey: string

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime | null

  @belongsTo(() => User)
  declare user: BelongsTo<typeof User>

  @belongsTo(() => Branch)
  declare branch: BelongsTo<typeof Branch>

  @belongsTo(() => PricingProfile)
  declare pricingProfile: BelongsTo<typeof PricingProfile>

  @hasMany(() => BookingPriceBreakdown)
  declare priceBreakdowns: HasMany<typeof BookingPriceBreakdown>

  @hasMany(() => PaymentTransaction)
  declare paymentTransactions: HasMany<typeof PaymentTransaction>
}