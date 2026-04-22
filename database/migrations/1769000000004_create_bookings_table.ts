import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'bookings'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').notNullable()
      table.string('booking_code', 50).notNullable().unique()
      table
        .integer('user_id')
        .unsigned()
        .notNullable()
        .references('id')
        .inTable('users')
        .onDelete('CASCADE')
      table
        .integer('branch_id')
        .unsigned()
        .notNullable()
        .references('id')
        .inTable('branches')
        .onDelete('RESTRICT')
      table
        .integer('pricing_profile_id')
        .unsigned()
        .notNullable()
        .references('id')
        .inTable('pricing_profiles')
        .onDelete('RESTRICT')

      table.string('google_place_id', 255).notNullable()
      table.text('destination_address').notNullable()
      table.decimal('destination_latitude', 10, 7).notNullable()
      table.decimal('destination_longitude', 10, 7).notNullable()
      table.integer('distance_meters').notNullable()
      table.integer('subtotal_amount').notNullable()
      table.integer('total_amount').notNullable()
      table.string('currency', 3).notNullable().defaultTo('IDR')
      table.string('status', 50).notNullable()
      table.string('payment_status', 50).notNullable()
      table.string('stripe_payment_intent_id', 255).nullable().unique()
      table.string('idempotency_key', 255).notNullable().unique()

      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()

      table.index(['user_id'])
      table.index(['branch_id'])
      table.index(['pricing_profile_id'])
      table.index(['status'])
      table.index(['payment_status'])
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}