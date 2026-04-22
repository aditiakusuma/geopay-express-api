import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'booking_price_breakdowns'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').notNullable()
      table
        .integer('booking_id')
        .unsigned()
        .notNullable()
        .references('id')
        .inTable('bookings')
        .onDelete('CASCADE')
      table
        .integer('tier_id')
        .unsigned()
        .nullable()
        .references('id')
        .inTable('pricing_tiers')
        .onDelete('SET NULL')

      table.integer('distance_meters_in_tier').notNullable()
      table.integer('flat_fee_amount').notNullable().defaultTo(0)
      table.integer('per_km_fee_amount').notNullable().defaultTo(0)
      table.integer('line_total_amount').notNullable()

      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()

      table.index(['booking_id'])
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}