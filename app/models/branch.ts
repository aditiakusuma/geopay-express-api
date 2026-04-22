import Booking from '#models/booking'
import PricingProfile from '#models/pricing_profile'
import { DateTime } from 'luxon'
import { BaseModel, belongsTo, column, hasMany } from '@adonisjs/lucid/orm'
import type { BelongsTo, HasMany } from '@adonisjs/lucid/types/relations'

export default class Branch extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare pricingProfileId: number

  @column()
  declare name: string

  @column()
  declare code: string

  @column()
  declare latitude: number

  @column()
  declare longitude: number

  @column()
  declare serviceRadiusMeters: number

  @column()
  declare isActive: boolean

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime | null

  @belongsTo(() => PricingProfile)
  declare pricingProfile: BelongsTo<typeof PricingProfile>

  @hasMany(() => Booking)
  declare bookings: HasMany<typeof Booking>
}