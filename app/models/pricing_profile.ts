import Branch from '#models/branch'
import Booking from '#models/booking'
import PricingTier from '#models/pricing_tier'
import { DateTime } from 'luxon'
import { BaseModel, column, hasMany } from '@adonisjs/lucid/orm'
import type { HasMany } from '@adonisjs/lucid/types/relations'

export default class PricingProfile extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare name: string

  @column()
  declare currency: string

  @column()
  declare isActive: boolean

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime | null

  @hasMany(() => Branch)
  declare branches: HasMany<typeof Branch>

  @hasMany(() => PricingTier)
  declare tiers: HasMany<typeof PricingTier>

  @hasMany(() => Booking)
  declare bookings: HasMany<typeof Booking>
}