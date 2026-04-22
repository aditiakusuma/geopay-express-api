import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'payment_transactions'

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

      table.string('provider', 50).notNullable().defaultTo('stripe')
      table.string('provider_payment_intent_id', 255).nullable().unique()
      table.string('provider_charge_id', 255).nullable()
      table.string('status', 50).notNullable()
      table.integer('amount').notNullable()
      table.string('currency', 3).notNullable().defaultTo('IDR')
      table.string('idempotency_key', 255).notNullable().unique()
      table.string('last_provider_event_id', 255).nullable()
      table.text('failure_reason').nullable()

      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()

      table.index(['booking_id'])
      table.index(['status'])
      table.index(['last_provider_event_id'])
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}